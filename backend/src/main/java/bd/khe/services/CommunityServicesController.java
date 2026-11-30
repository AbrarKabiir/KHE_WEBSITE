package bd.khe.services;

import bd.khe.EstateController;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.Principal;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
class CommunityServicesController {
    private final JdbcClient db;
    private final boolean local;

    CommunityServicesController(JdbcClient db, Environment env) {
        this.db=db;
        local=env.acceptsProfiles(Profiles.of("local"));
    }

    private static final String CONTACTS="SELECT id,label,phone,published,verified_on AS \"verifiedOn\" FROM directory_contact";
    private static final String REPORTS="SELECT id,kind,title,details,status,created_at AS \"createdAt\"";
    private long resident(Principal actor) {
        return db.sql("SELECT id FROM account WHERE phone=? AND role='RESIDENT' AND status='ACTIVE'")
            .param(actor.getName()).query(Long.class).optional().orElseThrow(()->new ResponseStatusException(HttpStatus.FORBIDDEN));
    }
    private static void requireChange(int count){
        if(count==0)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Record unavailable or already updated.");
    }
    private void audit(Principal actor,String action,long id){EstateController.audit(db,actor,action,Long.toString(id));}
    private void localOnly(){if(!local)throw new ResponseStatusException(HttpStatus.NOT_FOUND);}

    @GetMapping("/resident/services")
    Map<String,Object> residentServices(Principal actor) {
        long id=resident(actor);
        var reports=db.sql(REPORTS+",resident_id=? AS own FROM community_report WHERE status='PUBLISHED' OR resident_id=? ORDER BY id DESC LIMIT 200")
            .params(id,id).query().listOfRows();
        var notifications=db.sql("""
            SELECT n.source_key AS key,n.title,n.occurred_at AS "occurredAt", r.source_key IS NOT NULL AS read
            FROM resident_notification n LEFT JOIN notification_read r USING(resident_id,source_key)
            WHERE n.resident_id=? ORDER BY n.occurred_at DESC,n.source_key DESC LIMIT 100
            """).param(id).query().listOfRows();
        var passes=local ? db.sql("""
            SELECT id,expires_at AS "expiresAt", CASE WHEN revoked_at IS NOT NULL THEN 'REVOKED'
            WHEN now()>=expires_at THEN 'EXPIRED' ELSE 'VALID' END AS status
            FROM local_visitor_pass WHERE resident_id=? ORDER BY id DESC LIMIT 100
            """).param(id).query().listOfRows() : List.of();
        return Map.of("reports",reports,"contacts",db.sql(CONTACTS+" WHERE published ORDER BY label,id").query().listOfRows(),
            "notifications",notifications,"passes",passes,"visitorPreview",local);
    }

    @GetMapping("/admin/services")
    Map<String,Object> officeServices() {
        return Map.of("reports",db.sql(REPORTS+" FROM community_report ORDER BY (status='PENDING') DESC,id DESC LIMIT 200").query().listOfRows(),
            "contacts",db.sql(CONTACTS+" ORDER BY label,id").query().listOfRows(),"visitorPreview",local);
    }

    enum Kind { LOST,FOUND }
    record Report(@NotNull Kind kind,@NotBlank @Size(max=120) String title,@NotBlank @Size(max=600) String details){}
    @PostMapping("/resident/services/reports") @ResponseStatus(HttpStatus.CREATED) @Transactional
    Map<String,Long> submitReport(Principal actor,@Valid @RequestBody Report report){
        long id=db.sql("INSERT INTO community_report(resident_id,kind,title,details) VALUES(?,?,?,?) RETURNING id")
            .params(resident(actor),report.kind().name(),report.title().strip(),report.details().strip()).query(Long.class).single();
        audit(actor,"COMMUNITY_REPORT_SUBMITTED",id);
        return Map.of("id",id);
    }

    enum Decision { PUBLISHED,DECLINED }
    record Review(@NotNull Decision decision){}
    @PostMapping("/admin/services/reports/{id}/review") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    void moderate(@PathVariable long id,@Valid @RequestBody Review review,Principal actor){
        requireChange(db.sql("UPDATE community_report SET status=? WHERE id=? AND (status='PENDING' OR (status='PUBLISHED' AND ?='DECLINED'))")
            .params(review.decision().name(),id,review.decision().name()).update());
        audit(actor,"COMMUNITY_REPORT_"+review.decision(),id);
    }

    @PostMapping("/resident/services/reports/{id}/resolve") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    void resolve(@PathVariable long id,Principal actor){
        requireChange(db.sql("UPDATE community_report SET status='RESOLVED' WHERE id=? AND resident_id=? AND status IN ('PENDING','PUBLISHED')")
            .params(id,resident(actor)).update());
        audit(actor,"COMMUNITY_REPORT_RESOLVED",id);
    }

    record Contact(@NotBlank @Size(max=100) String label,@NotBlank @Pattern(regexp="[+0-9][0-9 ()-]{1,24}") String phone,
                   @NotNull Boolean published,@NotNull @AssertTrue Boolean verified){}
    @PostMapping("/admin/services/contacts") @ResponseStatus(HttpStatus.CREATED) @Transactional
    Map<String,Long> add(@Valid @RequestBody Contact contact,Principal actor){
        long id=db.sql("INSERT INTO directory_contact(label,phone,published,verified_on) VALUES(?,?,?,(now() AT TIME ZONE 'Asia/Dhaka')::date) RETURNING id")
            .params(contact.label().strip(),contact.phone().strip(),contact.published()).query(Long.class).single();
        audit(actor,"DIRECTORY_CONTACT_ADDED",id);
        return Map.of("id",id);
    }
    @PutMapping("/admin/services/contacts/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    void edit(@PathVariable long id,@Valid @RequestBody Contact contact,Principal actor){
        requireChange(db.sql("UPDATE directory_contact SET label=?,phone=?,published=?,verified_on=(now() AT TIME ZONE 'Asia/Dhaka')::date WHERE id=?")
            .params(contact.label().strip(),contact.phone().strip(),contact.published(),id).update());
        audit(actor,"DIRECTORY_CONTACT_UPDATED",id);
    }

    @PostMapping("/resident/services/notifications/{key}/read") @ResponseStatus(HttpStatus.NO_CONTENT)
    void markRead(@PathVariable String key,Principal actor){
        int count=db.sql("""
            INSERT INTO notification_read(resident_id,source_key) SELECT resident_id,source_key FROM resident_notification
            WHERE resident_id=? AND source_key=? ON CONFLICT(resident_id,source_key) DO UPDATE SET read_at=notification_read.read_at
            """).params(resident(actor),key).update();
        requireChange(count);
    }

    record Duration(@Min(1) @Max(1440) int minutes){}
    record Token(@NotBlank @Pattern(regexp="[0-9a-f-]{36}") String token){@Override public String toString(){return "Visitor token";}}
    private static String digest(String token){
        try{return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.US_ASCII)));}
        catch(NoSuchAlgorithmException impossible){throw new IllegalStateException(impossible);}
    }
    @PostMapping("/resident/services/passes") @ResponseStatus(HttpStatus.CREATED) @Transactional
    Map<String,Object> issue(@Valid @RequestBody Duration duration,Principal actor){
        localOnly();
        String token=UUID.randomUUID().toString();
        long id=db.sql("INSERT INTO local_visitor_pass(resident_id,token_hash,expires_at) VALUES(?,?,now()+(? * interval '1 minute')) RETURNING id")
            .params(resident(actor),digest(token),duration.minutes()).query(Long.class).single();
        audit(actor,"LOCAL_VISITOR_PASS_CREATED",id);
        return Map.of("id",id,"token",token);
    }
    @PostMapping("/resident/services/passes/{id}/revoke") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    void revoke(@PathVariable long id,Principal actor){
        localOnly();
        requireChange(db.sql("UPDATE local_visitor_pass SET revoked_at=now() WHERE id=? AND resident_id=? AND revoked_at IS NULL")
            .params(id,resident(actor)).update());
        audit(actor,"LOCAL_VISITOR_PASS_REVOKED",id);
    }
    @PostMapping("/admin/services/passes/verify") @Transactional
    Map<String,Boolean> verify(@Valid @RequestBody Token input,Principal actor){
        localOnly();
        var found=db.sql("""
            SELECT p.id FROM local_visitor_pass p JOIN account a ON a.id=p.resident_id
            WHERE p.token_hash=? AND p.revoked_at IS NULL AND p.expires_at>now() AND a.status='ACTIVE'
            """).param(digest(input.token())).query(Long.class).optional();
        EstateController.audit(db,actor,"LOCAL_VISITOR_PASS_CHECK",found.map(String::valueOf).orElse("INVALID"));
        return Map.of("valid",found.isPresent());
    }
}
