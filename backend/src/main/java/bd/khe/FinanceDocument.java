package bd.khe;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType0Font;

/** Makes a self-contained, searchable PDF from the authoritative sandbox ledger. */
final class FinanceDocument {
    private FinanceDocument() {}

    static byte[] create(List<String> paragraphs) throws IOException {
        try (var document = new PDDocument();
             var fontFile = FinanceDocument.class.getResourceAsStream("/fonts/NotoSans-Regular.ttf");
             var bytes = new ByteArrayOutputStream()) {
            var font = PDType0Font.load(document, fontFile);
            List<String> lines = new ArrayList<>();
            for (String paragraph : paragraphs) lines.addAll(wrap(paragraph, font));
            for (int offset = 0; offset < lines.size(); offset += 38) {
                var page = new PDPage(PDRectangle.A4);
                document.addPage(page);
                try (var content = new PDPageContentStream(document, page)) {
                    content.beginText();
                    content.setFont(font, 11);
                    content.setLeading(19);
                    content.newLineAtOffset(48, 790);
                    for (String line : lines.subList(offset, Math.min(offset + 38, lines.size()))) {
                        content.showText(line);
                        content.newLine();
                    }
                    content.endText();
                }
            }
            document.getDocumentInformation().setTitle("KHE sandbox financial document");
            document.save(bytes);
            return bytes.toByteArray();
        }
    }

    private static List<String> wrap(String input, PDType0Font font) throws IOException {
        List<String> lines = new ArrayList<>();
        StringBuilder line = new StringBuilder();
        // Characters missing from the embedded face retain an explicit code-point representation.
        for (int codePoint : input.replaceAll("\\s+", " ").codePoints().toArray()) {
            String value = new String(Character.toChars(codePoint));
            try { font.encode(value); }
            catch (IllegalArgumentException unsupported) { value = "[U+" + Integer.toHexString(codePoint).toUpperCase() + "]"; }
            if (font.getStringWidth(line + value) * 11 / 1000 > 490) {
                lines.add(line.toString());
                line.setLength(0);
            }
            line.append(value);
        }
        lines.add(line.toString());
        return lines;
    }
}
