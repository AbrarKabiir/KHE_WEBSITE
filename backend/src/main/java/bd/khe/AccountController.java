package bd.khe;

import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
class AccountController {
    private final JdbcClient db;
    private final PasswordEncoder encoder;
    AccountController(JdbcClient db, PasswordEncoder encoder) { this.db = db; this.encoder = encoder; }

    record Application(@NotBlank @Size(max=100) String fullName, @NotBlank @Size(max=28) String phone,
                       @Email @Size(max=254) String email, @NotNull @Pattern(regexp="B-(0[1-9]|1[0-2])") String building,
                       @NotNull @Pattern(regexp="(0[1-9]|1[0-9]|20)") String flat,
                       @NotBlank @Size(min=12,max=72) String password,
                       @NotBlank @Size(max=400) String verificationDetails, @NotNull @AssertTrue Boolean acceptedTerms) {
        @Override public String toString() { return "Resident registration"; }
    }

    @PostMapping("/register") @ResponseStatus(HttpStatus.ACCEPTED)
    void register(@Valid @RequestBody Application applicant) {
        String phone = SecurityConfiguration.normalizePhone(applicant.phone());
        if (!phone.matches("\\+8801[3-9]\\d{8}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a Bangladeshi mobile number.");
        if (applicant.password().getBytes(StandardCharsets.UTF_8).length > 72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use a password of up to 72 UTF-8 bytes.");
        if (!db.sql("SELECT EXISTS(SELECT 1 FROM estate_unit WHERE building=? AND flat=? AND kind='RESIDENTIAL')")
                .params(applicant.building(),applicant.flat()).query(Boolean.class).single())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select a residential flat.");
        db.sql("""
            INSERT INTO account(full_name,phone,email,password_hash,role,status,building,flat,verification_details,terms_accepted_at)
            VALUES (?,?,?,?,'RESIDENT','PENDING',?,?,?,current_timestamp)
            ON CONFLICT(phone) DO NOTHING
            """).params(applicant.fullName().strip(),phone,applicant.email(),encoder.encode(applicant.password()),
                applicant.building(),applicant.flat(),applicant.verificationDetails().strip()).update();
    }

    @GetMapping("/me") Map<String,Object> profile(Principal user) {
        return db.sql("""
            SELECT a.full_name AS "fullName",a.phone,a.email,a.role,a.status,a.building,a.flat,u.floor,u.portion,u.side
                ,CASE WHEN a.role='OFFICE_STAFF' THEN array_to_string(a.staff_permissions,',') END AS permissions
            FROM account a LEFT JOIN estate_unit u USING(building,flat) WHERE a.phone=? AND a.status='ACTIVE'
            """).param(user.getName()).query().listOfRows().stream().findFirst()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    @GetMapping("/admin/applications") List<Map<String,Object>> pendingApplications() {
        return db.sql("""
            SELECT a.id,a.full_name AS "fullName",a.phone,a.email,a.building,a.flat,
                u.floor,u.portion,u.side,a.verification_details AS "verificationDetails",a.submitted_at AS "submittedAt"
            FROM account a JOIN estate_unit u USING(building,flat)
            WHERE a.role='RESIDENT' AND a.status='PENDING' ORDER BY a.submitted_at,a.id
            """).query().listOfRows();
    }

    enum Decision { APPROVE, REJECT }
    record Review(@NotNull Decision decision) {}

    @PostMapping("/admin/applications/{id}/review") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void review(@PathVariable long id, @Valid @RequestBody Review review, Principal actor) {
        String status = review.decision() == Decision.APPROVE ? "ACTIVE" : "REJECTED";
        try {
            int updated = db.sql("UPDATE account SET status=? WHERE id=? AND status='PENDING' AND role='RESIDENT'")
                .params(status,id).update();
            if (updated == 0) throw new ResponseStatusException(HttpStatus.CONFLICT, "Application is no longer pending.");
        } catch (DuplicateKeyException conflict) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This flat already has an active primary account.");
        }
        EstateController.audit(db,actor,"APPLICATION_" + review.decision(),Long.toString(id));
    }

    record PasswordChange(@NotBlank @Size(max=72) String currentPassword,
                          @NotBlank @Size(min=12,max=72) String newPassword) {
        @Override public String toString() { return "Password change"; }
    }

    @PostMapping("/me/password") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void password(@Valid @RequestBody PasswordChange change, Principal user) {
        if (change.newPassword().getBytes(StandardCharsets.UTF_8).length > 72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Use a password of up to 72 UTF-8 bytes.");
        String currentHash = db.sql("SELECT password_hash FROM account WHERE phone=? AND status='ACTIVE' FOR UPDATE")
            .param(user.getName()).query(String.class).optional().orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        if (!encoder.matches(change.currentPassword(), currentHash))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Current password could not be verified.");
        if (encoder.matches(change.newPassword(), currentHash))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose a different new password.");
        db.sql("UPDATE account SET password_hash=?,auth_version=auth_version+1 WHERE phone=?")
            .params(encoder.encode(change.newPassword()),user.getName()).update();
        EstateController.audit(db,user,"PASSWORD_CHANGED","self");
    }

    @GetMapping("/admin/residents") List<Map<String,Object>> residentRecords() {
        return db.sql("""
            SELECT a.id,a.full_name AS "fullName",a.phone,a.email,a.status,a.building,a.flat,u.floor,u.portion,u.side
            FROM account a JOIN estate_unit u USING(building,flat) WHERE a.role='RESIDENT' AND a.status <> 'PENDING'
            ORDER BY a.building,a.flat,a.id
            """).query().listOfRows();
    }

    enum AccountAction { SUSPEND, REINSTATE, DEACTIVATE }
    record Lifecycle(@NotNull AccountAction action, @NotBlank @Size(max=400) String reason) {}
    @PostMapping("/admin/residents/{id}/status") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void lifecycle(@PathVariable long id, @Valid @RequestBody Lifecycle change, Principal actor) {
        String current = db.sql("SELECT status FROM account WHERE id=? AND role='RESIDENT' FOR UPDATE")
            .param(id).query(String.class).optional().orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        String next = switch(change.action()) {
            case SUSPEND -> current.equals("ACTIVE") ? "SUSPENDED" : null;
            case REINSTATE -> current.equals("SUSPENDED") ? "ACTIVE" : null;
            case DEACTIVATE -> current.equals("ACTIVE") || current.equals("SUSPENDED") ? "DEACTIVATED" : null;
        };
        if (next == null) throw new ResponseStatusException(HttpStatus.CONFLICT,"This action is unavailable for the current status.");
        try {
            db.sql("UPDATE account SET status=?,status_reason=?,auth_version=auth_version+1 WHERE id=?")
                .params(next,change.reason().strip(),id).update();
        } catch (DuplicateKeyException conflict) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,"This flat already has an active primary resident.");
        }
        EstateController.audit(db,actor,"ACCOUNT_" + next,Long.toString(id));
    }

    @GetMapping("/admin/audit") List<Map<String,Object>> audit() {
        return db.sql("""
            SELECT l.id,l.action,l.subject,l.occurred_at AS "occurredAt",a.full_name AS "actorName"
            FROM audit_log l JOIN account a ON a.id=l.actor_id ORDER BY l.occurred_at DESC,l.id DESC LIMIT 200
            """).query().listOfRows();
    }
}
