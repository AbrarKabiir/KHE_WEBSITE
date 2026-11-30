package bd.khe;

import java.security.Principal;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/api")
public class EstateController {
    private final JdbcClient db;
    private final Clock clock;
    EstateController(JdbcClient db, Clock clock) { this.db = db; this.clock = clock; }

    @GetMapping("/csrf") Map<String,String> csrf(CsrfToken csrf) {
        return Map.of("headerName", csrf.getHeaderName(), "token", csrf.getToken());
    }

    @GetMapping("/units") List<Map<String,Object>> units() {
        return db.sql("SELECT building,flat,floor,portion,side,kind FROM estate_unit ORDER BY building,floor,flat")
            .query().listOfRows();
    }

    @GetMapping("/vacancies") List<Map<String,Object>> publicVacancies(
            @RequestParam(required=false) String building, @RequestParam(required=false) Integer floor,
            @RequestParam(required=false) String portion) {
        if ((building != null && !building.matches("B-(0[1-9]|1[0-2])")) ||
                (floor != null && (floor < 1 || floor > 5)) ||
                (portion != null && !portion.equals("LEFT") && !portion.equals("RIGHT")))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose an estate building, floor or portion.");
        return db.sql("""
            SELECT u.building, CASE WHEN v.show_flat THEN u.flat END AS flat, u.floor, u.portion,
              CASE WHEN v.show_flat THEN u.side END AS side,
              v.verified_on AS "verifiedOn", v.expires_on AS "expiresOn"
            FROM vacancy v JOIN estate_unit u USING(building,flat)
            WHERE v.published AND v.availability='AVAILABLE_FOR_RENT' AND u.kind='RESIDENTIAL' AND v.expires_on >= :today
                AND u.building=COALESCE(:building,u.building) AND u.floor=COALESCE(:floor,u.floor)
                AND u.portion=COALESCE(:portion,u.portion)
            ORDER BY u.building,u.floor,u.portion
            """).param("today",LocalDate.now(clock)).param("building",building).param("floor",floor)
            .param("portion",portion).query().listOfRows();
    }

    @GetMapping("/admin/vacancies") List<Map<String,Object>> adminVacancies() {
        return db.sql("""
            SELECT u.building,u.flat,u.floor,u.portion,u.side,v.availability,v.published,
              v.show_flat AS "showFlat",v.verified_on AS "verifiedOn",v.expires_on AS "expiresOn"
            FROM vacancy v JOIN estate_unit u USING(building,flat) ORDER BY u.building,u.flat
            """).query().listOfRows();
    }

    enum Availability { OCCUPIED, VACANT, AVAILABLE_FOR_RENT, UNDER_MAINTENANCE, UNAVAILABLE }
    record VacancyInput(@NotNull Boolean published, @NotNull Boolean showFlat,
                        LocalDate expiresOn, Availability availability) {}

    @PutMapping("/admin/vacancies/{building}/{flat}") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void updateVacancy(@PathVariable String building, @PathVariable String flat,
            @Valid @RequestBody VacancyInput edit, Principal actor) {
        LocalDate today = LocalDate.now(clock);
        Availability state = edit.availability() != null ? edit.availability()
            : (edit.published() ? Availability.AVAILABLE_FOR_RENT : Availability.UNAVAILABLE);
        if (edit.published() && (state != Availability.AVAILABLE_FOR_RENT || edit.expiresOn() == null
                || edit.expiresOn().isBefore(today)))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Publication requires a current rental offer and expiry.");
        int count = db.sql("""
            INSERT INTO vacancy (building,flat,availability,published,show_flat,verified_on,expires_on)
            SELECT building,flat,?,?,?,?,? FROM estate_unit WHERE building=? AND flat=? AND kind='RESIDENTIAL'
            ON CONFLICT (building,flat) DO UPDATE SET availability=excluded.availability,
              published=excluded.published,show_flat=excluded.show_flat,verified_on=excluded.verified_on,expires_on=excluded.expires_on
            """).params(state.name(), edit.published(), edit.showFlat(), today, edit.expiresOn(), building, flat).update();
        if (count == 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select a residential flat.");
        audit(db,actor,"VACANCY_UPDATED",building + "/" + flat);
    }

    public static void audit(JdbcClient db, Principal actor, String action, String subject) {
        db.sql("INSERT INTO audit_log(actor_id,action,subject) SELECT id,?,? FROM account WHERE phone=?")
            .params(action, subject, actor.getName()).update();
    }
}
