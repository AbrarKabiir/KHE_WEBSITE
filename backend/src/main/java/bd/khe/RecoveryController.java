package bd.khe;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.Base64;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
class RecoveryController {
    private final JdbcClient db;
    private final PasswordEncoder passwords;
    private final SecureRandom random = new SecureRandom();
    RecoveryController(JdbcClient db, PasswordEncoder passwords) { this.db=db; this.passwords=passwords; }

    record Verification(@NotNull @AssertTrue Boolean identityVerified) {}
    record IssuedCode(String code) {
        @Override public String toString() { return "Resident recovery code"; }
    }
    record Reset(@NotBlank @Size(max=28) String phone, @Pattern(regexp="[A-Za-z0-9_-]{22}") @NotNull String code,
            @NotBlank @Size(min=12,max=72) String newPassword) {
        @Override public String toString() { return "Resident password recovery"; }
    }
    private byte[] hash(String code) {
        try { return MessageDigest.getInstance("SHA-256").digest(code.getBytes(StandardCharsets.US_ASCII)); }
        catch (NoSuchAlgorithmException impossible) { throw new IllegalStateException(impossible); }
    }

    @PostMapping("/admin/recovery/{id}") @Transactional
    ResponseEntity<IssuedCode> issue(@PathVariable long id, @Valid @RequestBody Verification verification, Principal actor) {
        return issueCode(id,actor,false);
    }

    @PostMapping("/admin/staff/{id}/activation") @Transactional
    ResponseEntity<IssuedCode> activation(@PathVariable long id, @Valid @RequestBody Verification verification, Principal actor) {
        return issueCode(id,actor,true);
    }

    private ResponseEntity<IssuedCode> issueCode(long id, Principal actor, boolean activation) {
        byte[] bytes = new byte[16];
        random.nextBytes(bytes);
        String code = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        if (db.sql("""
            UPDATE account SET recovery_hash=?,recovery_expires_at=now()+interval '15 minutes',recovery_version=auth_version
            WHERE id=? AND role=? AND status=?
            """).params(hash(code),id,activation ? "OFFICE_STAFF" : "RESIDENT",activation ? "PENDING" : "ACTIVE").update()==0)
            throw new ResponseStatusException(HttpStatus.CONFLICT,"This account is ineligible for the selected code.");
        EstateController.audit(db,actor,activation ? "STAFF_ACTIVATION_ISSUED" : "RESIDENT_RECOVERY_ISSUED",Long.toString(id));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new IssuedCode(code));
    }

    @PostMapping("/recovery") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void redeem(@Valid @RequestBody Reset input) {
        if (input.newPassword().getBytes(StandardCharsets.UTF_8).length>72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Use a password of up to 72 UTF-8 bytes.");
        String phone = SecurityConfiguration.normalizePhone(input.phone());
        String role = db.sql("""
            SELECT role FROM account WHERE phone=? AND ((status='ACTIVE' AND role='RESIDENT') OR
                (status='PENDING' AND role='OFFICE_STAFF')) AND recovery_hash=?
            AND recovery_expires_at>clock_timestamp() AND auth_version=recovery_version FOR UPDATE
            """).params(phone,hash(input.code())).query(String.class).optional()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"The recovery details are invalid or expired."));
        db.sql("""
            UPDATE account SET password_hash=?,status='ACTIVE',auth_version=auth_version+1,recovery_hash=NULL,
                recovery_version=NULL,recovery_expires_at=NULL WHERE phone=?
            """).params(passwords.encode(input.newPassword()),phone).update();
        EstateController.audit(db,() -> phone,role.equals("OFFICE_STAFF") ? "STAFF_ACTIVATED" : "RESIDENT_PASSWORD_RECOVERED","self");
    }
}
