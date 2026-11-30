package bd.khe;

import java.security.Principal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
class CommunityController {
    private final JdbcClient db;
    CommunityController(JdbcClient db) { this.db = db; }

    private static final String POSTS = """
        SELECT id,type,title,description,category,public_visible AS "publicVisible",published,
            publish_at AS "publishAt",expires_at AS "expiresAt",starts_at AS "startsAt",ends_at AS "endsAt",location,
            pinned, priority, notice_pdf IS NOT NULL AS "hasPdf", rsvp_enabled AS "rsvpEnabled"
        """;

    static final String VISIBLE = "published AND publish_at <= current_timestamp AND (expires_at IS NULL OR expires_at > current_timestamp)";
    @GetMapping("/notices") List<Map<String,Object>> notices() { return visiblePosts("NOTICE", null); }
    @GetMapping("/events") List<Map<String,Object>> events() { return visiblePosts("EVENT", null); }
    @GetMapping("/resident/notices") List<Map<String,Object>> residentNotices(Principal actor) { return visiblePosts("NOTICE", actor); }
    @GetMapping("/resident/events") List<Map<String,Object>> residentEvents(Principal actor) { return visiblePosts("EVENT", actor); }

    private List<Map<String,Object>> visiblePosts(String type, Principal actor) {
        return db.sql(POSTS + """
            , CASE WHEN ends_at <= current_timestamp AND EXISTS (
                SELECT 1 FROM gallery_album a JOIN gallery_photo p ON p.album_id=a.id
                WHERE a.id=c.album_id AND a.published AND p.published AND p.consent
              ) THEN album_id END AS "albumId",
              EXISTS (SELECT 1 FROM event_rsvp r JOIN account a ON a.id=r.resident_id
                WHERE r.post_id=c.id AND a.phone=:phone) AS attending
            FROM community_post c WHERE type=:type AND (public_visible OR :resident) AND
            """ + VISIBLE + """

            ORDER BY (priority='EMERGENCY') DESC, pinned DESC, (priority='IMPORTANT') DESC,
                COALESCE(starts_at,publish_at) DESC,id DESC
            """).param("type",type).param("resident",actor!=null)
            .param("phone",actor==null ? "" : actor.getName()).query().listOfRows();
    }

    @GetMapping("/admin/posts") List<Map<String,Object>> allPosts() {
        return db.sql(POSTS + """
            , album_id AS "albumId", (SELECT count(*) FROM event_rsvp WHERE post_id=c.id) AS "rsvpCount"
            FROM community_post c ORDER BY publish_at DESC,id DESC
            """).query().listOfRows();
    }

    enum PostType { NOTICE, EVENT }
    enum Priority { NORMAL, IMPORTANT, EMERGENCY }
    record Post(@NotNull PostType type, @NotBlank @Size(max=160) String title,
                @NotBlank @Size(max=4000) String description, @NotBlank @Size(max=80) String category,
                @NotNull Boolean publicVisible, @NotNull Boolean published, @NotNull Instant publishAt,
                Instant expiresAt, Instant startsAt, Instant endsAt, @Size(max=160) String location,
                Priority priority, boolean pinned, boolean rsvpEnabled, Long albumId) {}

    private JdbcClient.StatementSpec postQuery(String sql, Post post) {
        if (post.expiresAt() != null && !post.expiresAt().isAfter(post.publishAt()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Expiry must follow publication.");
        if (post.type() == PostType.EVENT && (post.startsAt() == null || post.endsAt() == null
                || post.endsAt().isBefore(post.startsAt())))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter the event start and end times.");
        if (post.albumId()!=null && !db.sql("SELECT EXISTS(SELECT 1 FROM gallery_album WHERE id=?)")
                .param(post.albumId()).query(Boolean.class).single())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an existing album.");
        boolean event = post.type()==PostType.EVENT;
        return db.sql(sql).param("type",post.type().name()).param("title",post.title().strip())
            .param("description",post.description().strip()).param("category",post.category().strip())
            .param("publicVisible",post.publicVisible()).param("published",post.published())
            .param("publishAt", Timestamp.from(post.publishAt())).param("expiresAt",timestamp(post.expiresAt()))
            .param("startsAt",event ? timestamp(post.startsAt()) : null).param("endsAt",event ? timestamp(post.endsAt()) : null)
            .param("location",event ? post.location() : null).param("pinned",!event && post.pinned())
            .param("priority",event || post.priority()==null ? "NORMAL" : post.priority().name())
            .param("rsvp",event && post.rsvpEnabled()).param("album",event ? post.albumId() : null);
    }

    private static Timestamp timestamp(Instant time) { return time == null ? null : Timestamp.from(time); }

    @PostMapping("/admin/posts") @Transactional @ResponseStatus(HttpStatus.CREATED)
    Map<String,Long> create(@Valid @RequestBody Post post, Principal actor) {
        long id = postQuery("""
            INSERT INTO community_post(type,title,description,category,public_visible,published,publish_at,expires_at,starts_at,ends_at,location,pinned,priority,rsvp_enabled,album_id)
            VALUES (:type,:title,:description,:category,:publicVisible,:published,:publishAt,:expiresAt,:startsAt,:endsAt,:location,:pinned,:priority,:rsvp,:album)
            RETURNING id
            """,post).query(Long.class).single();
        EstateController.audit(db,actor,"POST_CREATED",Long.toString(id));
        return Map.of("id",id);
    }

    @PutMapping("/admin/posts/{id}") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void edit(@PathVariable long id, @Valid @RequestBody Post post, Principal actor) {
        int count = postQuery("""
            UPDATE community_post SET type=:type,title=:title,description=:description,category=:category,
                public_visible=:publicVisible,published=:published,publish_at=:publishAt,expires_at=:expiresAt,
                starts_at=:startsAt,ends_at=:endsAt,location=:location,pinned=:pinned,priority=:priority,
                rsvp_enabled=:rsvp,album_id=:album,notice_pdf=CASE WHEN :type='NOTICE' THEN notice_pdf END WHERE id=:id
            """,post).param("id",id).update();
        if (count == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        if (post.type()==PostType.NOTICE)
            db.sql("DELETE FROM event_rsvp WHERE post_id=?").param(id).update();
        EstateController.audit(db,actor,"POST_UPDATED",Long.toString(id));
    }

    record Attendance(@NotNull Boolean attending) {}

    @PutMapping("/resident/events/{id}/rsvp") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void respond(@PathVariable long id, @Valid @RequestBody Attendance input, Principal actor) {
        db.sql("SELECT id FROM community_post WHERE id=? AND type='EVENT' AND rsvp_enabled AND starts_at>current_timestamp AND "
                + VISIBLE + " FOR UPDATE").param(id).query(Long.class).optional()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Registration is closed."));
        long resident = db.sql("SELECT id FROM account WHERE phone=? AND role='RESIDENT' AND status='ACTIVE'")
            .param(actor.getName()).query(Long.class).optional().orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN));
        if (input.attending())
            db.sql("INSERT INTO event_rsvp(post_id,resident_id) VALUES (?,?) ON CONFLICT DO NOTHING").params(id,resident).update();
        else
            db.sql("DELETE FROM event_rsvp WHERE post_id=? AND resident_id=?").params(id,resident).update();
    }
}
