package bd.khe;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import bd.khe.gallery.GalleryImage;
import org.springframework.http.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
class MaintenanceController {
    private final JdbcClient db;
    MaintenanceController(JdbcClient db) { this.db = db; }

    private static final String REQUESTS = """
        SELECT r.id,r.title,r.description,r.category,r.status,r.submitted_at AS "submittedAt",a.building,a.flat,
            r.priority,r.assignee_id AS "assigneeId",owner.full_name AS "assignedTo"
        FROM maintenance_request r JOIN account a ON a.id=r.resident_id
        LEFT JOIN account owner ON owner.id=r.assignee_id
        """;
    @GetMapping("/resident/requests") List<Map<String,Object>> requests(Principal actor) {
        return withHistory(db.sql(REQUESTS + " WHERE a.phone=? ORDER BY r.submitted_at DESC,r.id DESC")
            .param(actor.getName()).query().listOfRows());
    }
    @GetMapping("/admin/requests") List<Map<String,Object>> officeRequests() {
        return withHistory(db.sql(REQUESTS + " ORDER BY (r.priority='URGENT') DESC,(r.priority='HIGH') DESC,r.submitted_at DESC,r.id DESC").query().listOfRows());
    }
    @GetMapping("/admin/requests/assignees") List<Map<String,Object>> assignees() {
        return db.sql("SELECT id,full_name AS name FROM account WHERE status='ACTIVE' AND role IN ('OFFICE_STAFF','SUPER_ADMIN') ORDER BY full_name,id").query().listOfRows();
    }

    private List<Map<String,Object>> withHistory(List<Map<String,Object>> requests) {
        if (requests.isEmpty()) return requests;
        Map<Long,List<Map<String,Object>>> history = new java.util.HashMap<>();
        Map<Long,List<Long>> photos = new java.util.HashMap<>();
        for (var request : requests) {
            List<Map<String,Object>> updates = new java.util.ArrayList<>();
            history.put((Long)request.get("id"),updates);
            request.put("history",updates);
            List<Long> ids = new java.util.ArrayList<>();
            photos.put((Long)request.get("id"),ids);
            request.put("photoIds",ids);
        }
        var updates = db.sql("""
            SELECT request_id,status,response,occurred_at AS "occurredAt" FROM maintenance_update
            WHERE request_id IN (:ids) ORDER BY occurred_at,id
            """).param("ids",history.keySet()).query().listOfRows();
        for (var update : updates) history.get((Long)update.remove("request_id")).add(update);
        db.sql("SELECT request_id,id FROM maintenance_photo WHERE request_id IN (:ids) ORDER BY id")
            .param("ids",photos.keySet()).query((row,i) -> photos.get(row.getLong("request_id")).add(row.getLong("id"))).list();
        return requests;
    }

    enum Priority { LOW, NORMAL, HIGH, URGENT }
    record Request(@NotBlank @Size(max=140) String title,@NotBlank @Size(max=2000) String description,
                   @NotBlank @Size(max=60) String category, Priority priority) {}

    @PostMapping(value="/resident/requests",consumes=MediaType.APPLICATION_JSON_VALUE) @ResponseStatus(HttpStatus.CREATED)
    Map<String,Long> submit(@Valid @RequestBody Request request, Principal actor) {
        long id = db.sql("""
            INSERT INTO maintenance_request(resident_id,title,description,category,priority)
                SELECT id,?,?,?,? FROM account WHERE phone=? AND role='RESIDENT' AND status='ACTIVE' RETURNING id
            """).params(request.title().strip(),request.description().strip(),request.category().strip(),
                request.priority()==null ? "NORMAL" : request.priority().name(),actor.getName())
            .query(Long.class).optional().orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN));
        return Map.of("id",id);
    }

    @PostMapping(value="/resident/requests",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED) @Transactional
    Map<String,Long> submitWithPhotos(@Valid @RequestPart Request request,
            @RequestPart("photos") List<MultipartFile> photos, Principal actor) {
        var result = submit(request,actor);
        for (var file : photos)
            db.sql("INSERT INTO maintenance_photo(request_id,jpeg) VALUES (?,?)")
                .params(result.get("id"),GalleryImage.prepare(file)).update();
        return result;
    }

    @GetMapping("/resident/requests/photos/{id}") ResponseEntity<byte[]> ownPhoto(@PathVariable long id, Principal actor) {
        return photograph(db.sql("""
            SELECT p.jpeg FROM maintenance_photo p JOIN maintenance_request r ON r.id=p.request_id
                JOIN account a ON a.id=r.resident_id WHERE p.id=? AND a.phone=?
            """).params(id,actor.getName()));
    }
    @GetMapping("/admin/requests/photos/{id}") ResponseEntity<byte[]> officePhoto(@PathVariable long id) {
        return photograph(db.sql("SELECT jpeg FROM maintenance_photo WHERE id=?").param(id));
    }
    private ResponseEntity<byte[]> photograph(JdbcClient.StatementSpec query) {
        byte[] jpeg = query.query(byte[].class).optional().orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.IMAGE_JPEG).body(jpeg);
    }

    enum Status { UNDER_REVIEW, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED, REJECTED }
    record Update(@NotNull Status status,@NotBlank @Size(max=1000) String response, Priority priority, Long assigneeId, boolean clearAssignment) {}
    @PostMapping("/admin/requests/{id}/updates") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void update(@PathVariable long id, @Valid @RequestBody Update update, Principal actor) {
        if (update.assigneeId()!=null && !db.sql("""
            SELECT EXISTS(SELECT 1 FROM account WHERE id=? AND status='ACTIVE' AND role IN ('OFFICE_STAFF','SUPER_ADMIN'))
            """).param(update.assigneeId()).query(Boolean.class).single())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose an active staff member.");
        if (db.sql("""
            UPDATE maintenance_request SET status=?,priority=coalesce(?,priority),
                assignee_id=CASE WHEN ? THEN NULL ELSE coalesce(?,assignee_id) END WHERE id=?
            """).params(update.status().name(),update.priority()==null ? null : update.priority().name(),
                update.clearAssignment(),update.assigneeId(),id).update() == 0)
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        db.sql("""
            INSERT INTO maintenance_update(request_id,actor_id,status,response)
                SELECT ?,id,?,? FROM account WHERE phone=?
            """).params(id,update.status().name(),update.response().strip(),actor.getName()).update();
        EstateController.audit(db,actor,"MAINTENANCE_UPDATED",Long.toString(id));
    }

    @GetMapping("/resident/requests/{id}/updates") List<Map<String,Object>> history(@PathVariable long id, Principal actor) {
        return db.sql("""
            SELECT h.status,h.response,h.occurred_at AS "occurredAt" FROM maintenance_update h
                JOIN maintenance_request r ON h.request_id=r.id JOIN account a ON a.id=r.resident_id
            WHERE r.id=? AND a.phone=? ORDER BY h.occurred_at,h.id
            """).params(id,actor.getName()).query().listOfRows();
    }
}
