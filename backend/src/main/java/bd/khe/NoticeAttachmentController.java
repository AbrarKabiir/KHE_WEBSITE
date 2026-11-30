package bd.khe;

import java.io.IOException;
import java.security.Principal;
import org.apache.pdfbox.Loader;
import org.springframework.http.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
class NoticeAttachmentController {
    private final JdbcClient db;
    NoticeAttachmentController(JdbcClient db) { this.db = db; }

    @GetMapping("/notices/{id}/pdf")
    ResponseEntity<byte[]> publicPdf(@PathVariable long id) {
        return download(id, " AND public_visible AND " + CommunityController.VISIBLE);
    }

    @GetMapping("/resident/notices/{id}/pdf")
    ResponseEntity<byte[]> residentPdf(@PathVariable long id) {
        return download(id, " AND " + CommunityController.VISIBLE);
    }

    @GetMapping("/admin/notices/{id}/pdf")
    ResponseEntity<byte[]> officePdf(@PathVariable long id) { return download(id, ""); }

    private ResponseEntity<byte[]> download(long id, String visibility) {
        byte[] pdf = db.sql("SELECT notice_pdf FROM community_post WHERE type='NOTICE' AND id=? AND notice_pdf IS NOT NULL" + visibility)
            .param(id).query(byte[].class).optional().orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"khe-notice-" + id + ".pdf\"").body(pdf);
    }

    @PostMapping(value="/admin/notices/{id}/pdf", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void upload(@PathVariable long id, @RequestParam MultipartFile file, Principal actor) throws IOException {
        if (file.isEmpty() || file.getSize() > 4194304)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose a PDF of up to 4 MB.");
        byte[] bytes = file.getBytes();
        try (var pdf = Loader.loadPDF(bytes)) {
            if (pdf.isEncrypted() || pdf.getNumberOfPages() == 0)
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose a readable PDF with at least one page.");
        } catch (IOException invalid) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose a readable PDF.");
        }
        save(id, bytes, actor);
    }

    @DeleteMapping("/admin/notices/{id}/pdf") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable long id, Principal actor) { save(id, null, actor); }

    private void save(long id, byte[] bytes, Principal actor) {
        if (db.sql("UPDATE community_post SET notice_pdf=? WHERE id=? AND type='NOTICE'").params(bytes,id).update()==0)
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        EstateController.audit(db,actor,bytes==null ? "NOTICE_PDF_REMOVED" : "NOTICE_PDF_UPLOADED",Long.toString(id));
    }
}
