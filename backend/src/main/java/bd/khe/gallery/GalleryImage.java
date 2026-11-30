package bd.khe.gallery;

import java.awt.Color;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Arrays;
import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

public final class GalleryImage {
    private static final int MAX_BYTES = 4 * 1024 * 1024;
    private static final int DISPLAY_EDGE = 1600;
    private static final byte[] PNG = {(byte)137, 80, 78, 71, 13, 10, 26, 10};
    private static final byte[] JPEG = {(byte)255, (byte)216, (byte)255};

    public static byte[] prepare(MultipartFile upload) {
        if (upload.isEmpty()) throw invalid("Select a photograph.");
        if (upload.getSize() > MAX_BYTES)
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Photographs must be 4 MiB or smaller.");
        try {
            byte[] bytes = upload.getBytes();
            String format;
            if (Arrays.equals(PNG, Arrays.copyOf(bytes, PNG.length))) format = "png";
            else if (Arrays.equals(JPEG, Arrays.copyOf(bytes, JPEG.length))) format = "jpeg";
            else throw invalid("Choose a JPEG or PNG photograph.");
            String type = upload.getContentType();
            if (type != null && !type.equalsIgnoreCase("image/" + format))
                throw invalid("The image contents and file type must match.");

            try (var stream = new MemoryCacheImageInputStream(new ByteArrayInputStream(bytes))) {
                var readers = ImageIO.getImageReadersByFormatName(format);
                var reader = readers.next();
                try {
                    reader.setInput(stream, true, true);
                    int width = reader.getWidth(0);
                    int height = reader.getHeight(0);
                    if (width < 1 || height < 1 || width > 16000 || height > 16000 || (long) width * height > 24_000_000L)
                        throw invalid("The image must fit within 24 megapixels and 16,000 pixels per edge.");
                    var parameters = reader.getDefaultReadParam();
                    int sampling = Math.max(1, Math.max(width, height) / DISPLAY_EDGE);
                    parameters.setSourceSubsampling(sampling, sampling, 0, 0);
                    var decoded = reader.read(0, parameters);
                    double scale = Math.min(1.0, (double) DISPLAY_EDGE / Math.max(decoded.getWidth(), decoded.getHeight()));
                    var clean = new BufferedImage(Math.max(1, (int)Math.round(decoded.getWidth() * scale)),
                        Math.max(1, (int)Math.round(decoded.getHeight() * scale)), BufferedImage.TYPE_INT_RGB);
                    var graphics = clean.createGraphics();
                    try {
                        graphics.setColor(Color.WHITE);
                        graphics.fillRect(0, 0, clean.getWidth(), clean.getHeight());
                        graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
                        graphics.drawImage(decoded, 0, 0, clean.getWidth(), clean.getHeight(), null);
                    } finally {
                        graphics.dispose();
                        decoded.flush();
                    }
                    var output = new ByteArrayOutputStream();
                    ImageIO.write(clean, "jpeg", output);
                    clean.flush();
                    return output.toByteArray();
                } finally {
                    reader.dispose();
                }
            }
        } catch (IOException | IllegalArgumentException unreadable) {
            throw invalid("This photograph could not be decoded.");
        }
    }

    private static ResponseStatusException invalid(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
