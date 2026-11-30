package bd.khe;

import java.security.Principal;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class DashboardController {
    private final JdbcClient db;
    DashboardController(JdbcClient db) { this.db = db; }

    @GetMapping("/api/admin/overview")
    Map<String,Object> officeOverview() {
        return db.sql("""
            SELECT
              (SELECT count(*) FROM building) AS buildings,
              (SELECT count(*) FROM estate_unit WHERE kind='RESIDENTIAL') AS residences,
              (SELECT count(*) FROM estate_unit WHERE kind='OFFICE') AS offices,
              (SELECT count(*) FROM account WHERE status='ACTIVE' AND role='RESIDENT') AS residents,
              (SELECT count(*) FROM account WHERE status='PENDING' AND role='RESIDENT') AS applications,
              (SELECT count(*) FROM maintenance_request WHERE status NOT IN ('RESOLVED','CLOSED','REJECTED')) AS requests,
              (SELECT count(*) FROM vacancy WHERE published AND availability='AVAILABLE_FOR_RENT'
                AND expires_on >= (current_timestamp AT TIME ZONE 'Asia/Dhaka')::date) AS rentals,
              (SELECT count(*) FROM community_post WHERE type='EVENT' AND published AND
                publish_at<=now() AND (expires_at IS NULL OR expires_at>now()) AND ends_at>=now()) AS events
            """).query().listOfRows().getFirst();
    }

    @GetMapping("/api/resident/overview")
    Map<String,Object> residentOverview(Principal actor) {
        Map<String,Object> result = new LinkedHashMap<>(db.sql("""
            SELECT
              (SELECT count(*) FROM maintenance_request r JOIN account a ON a.id=r.resident_id
                WHERE a.phone=:phone AND r.status NOT IN ('RESOLVED','CLOSED','REJECTED')) AS requests,
              (SELECT count(*) FROM community_post WHERE type='EVENT' AND published AND
                publish_at<=now() AND (expires_at IS NULL OR expires_at>now()) AND ends_at>=now()) AS events,
              (SELECT count(*) FROM community_post WHERE type='NOTICE' AND published AND
                publish_at<=now() AND (expires_at IS NULL OR expires_at>now())) AS notices
            """).param("phone",actor.getName()).query().listOfRows().getFirst());
        return result;
    }
}
