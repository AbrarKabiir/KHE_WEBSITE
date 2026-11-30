package bd.khe.gallery;

import bd.khe.EstateController;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
class GalleryController {
    private static final String PUBLIC = "a.published AND p.published AND p.consent";
    private final JdbcClient db;
    GalleryController(JdbcClient db) { this.db = db; }

    record Album(long id, String title, boolean published, List<Photo> photos) {}
    record Photo(long id, String caption, boolean consent, boolean published) {}
    record AlbumInput(@NotBlank @Size(max=120) String title) {}
    record Visibility(@NotNull Boolean published) {}
    record Review(@NotNull Boolean consent, @NotNull Boolean published) {}

    @GetMapping("/gallery/albums")
    List<Album> publicAlbums() { return albums(true); }

    @GetMapping("/admin/gallery/albums")
    List<Album> officeAlbums() { return albums(false); }

    private List<Album> albums(boolean publicOnly) {
        String query = """
            SELECT a.id AS album_id, a.title, a.published AS album_public, p.id AS photo_id,
                p.caption, p.consent, p.published AS photo_public
            FROM gallery_album a LEFT JOIN gallery_photo p ON p.album_id=a.id
            """ + (publicOnly ? " WHERE " + PUBLIC : "") + " ORDER BY a.id DESC,p.id";
        var albums = new LinkedHashMap<Long,Album>();
        db.sql(query).query((org.springframework.jdbc.core.RowCallbackHandler) row -> {
            long id = row.getLong("album_id");
            var album = albums.get(id);
            if (album == null) {
                album = new Album(id, row.getString("title"), row.getBoolean("album_public"), new ArrayList<>());
                albums.put(id, album);
            }
            if (row.getObject("photo_id") != null) album.photos().add(new Photo(row.getLong("photo_id"),
                row.getString("caption"), row.getBoolean("consent"), row.getBoolean("photo_public")));
        });
        return List.copyOf(albums.values());
    }

    @GetMapping(value="/gallery/photos/{id}", produces=MediaType.IMAGE_JPEG_VALUE)
    ResponseEntity<byte[]> publicPhoto(@PathVariable long id) { return image(id, true); }

    @GetMapping(value="/admin/gallery/photos/{id}", produces=MediaType.IMAGE_JPEG_VALUE)
    ResponseEntity<byte[]> officePhoto(@PathVariable long id) { return image(id, false); }

    private ResponseEntity<byte[]> image(long id, boolean publicOnly) {
        byte[] jpeg = db.sql("""
            SELECT p.jpeg FROM gallery_photo p JOIN gallery_album a ON a.id=p.album_id WHERE p.id=?
            """ + (publicOnly ? " AND " + PUBLIC : "")).param(id)
            .query((row, i) -> row.getBytes("jpeg")).optional().orElseThrow(GalleryController::missing);
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).cacheControl(CacheControl.noStore()).body(jpeg);
    }

    @PostMapping("/admin/gallery/albums") @ResponseStatus(HttpStatus.CREATED) @Transactional
    Map<String,Long> createAlbum(@Valid @RequestBody AlbumInput input, Principal actor) {
        long id = db.sql("INSERT INTO gallery_album(title) VALUES (?) RETURNING id")
            .param(input.title().strip()).query(Long.class).single();
        EstateController.audit(db, actor, "GALLERY_ALBUM_CREATED", "album/" + id);
        return Map.of("id", id);
    }

    @PutMapping("/admin/gallery/albums/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    void setAlbumVisibility(@PathVariable long id, @Valid @RequestBody Visibility input, Principal actor) {
        if (db.sql("UPDATE gallery_album SET published=? WHERE id=?").params(input.published(), id).update() == 0)
            throw missing();
        EstateController.audit(db, actor, input.published() ? "GALLERY_ALBUM_PUBLISHED" : "GALLERY_ALBUM_PRIVATE", "album/" + id);
    }

    @PostMapping(value="/admin/gallery/albums/{id}/photos", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED) @Transactional
    Map<String,Long> upload(@PathVariable long id, @RequestParam String caption,
            @RequestParam MultipartFile file, Principal actor) {
        String label = caption.strip();
        if (label.isEmpty() || label.length() > 240)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Add a descriptive caption of up to 240 characters.");
        byte[] jpeg = GalleryImage.prepare(file);
        long photoId = db.sql("""
            INSERT INTO gallery_photo(album_id,caption,jpeg) SELECT id,?,? FROM gallery_album WHERE id=? RETURNING id
            """).params(label, jpeg, id).query(Long.class).optional().orElseThrow(GalleryController::missing);
        EstateController.audit(db, actor, "GALLERY_PHOTO_ADDED", "photo/" + photoId);
        return Map.of("id", photoId);
    }

    @PutMapping("/admin/gallery/photos/{id}/review") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    void review(@PathVariable long id, @Valid @RequestBody Review input, Principal actor) {
        if (input.published() && !input.consent())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Confirm publication consent before approving this photograph.");
        if (db.sql("UPDATE gallery_photo SET consent=?, published=? WHERE id=?")
                .params(input.consent(), input.published(), id).update() == 0) throw missing();
        EstateController.audit(db, actor, input.published() ? "GALLERY_PHOTO_APPROVED" :
            (input.consent() ? "GALLERY_PHOTO_PRIVATE" : "GALLERY_CONSENT_WITHDRAWN"), "photo/" + id);
    }

    private static ResponseStatusException missing() { return new ResponseStatusException(HttpStatus.NOT_FOUND); }
}
