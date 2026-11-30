package bd.khe;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.Set;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/staff")
class StaffController {
    enum Permission { RESIDENTS, VACANCIES, CONTENT, MAINTENANCE, SERVICES }
    private final JdbcClient db;
    StaffController(JdbcClient db) { this.db=db; }
    record NewStaff(@NotBlank @Size(max=100) String fullName, @NotBlank @Size(max=28) String phone,
            @NotNull Set<@NotNull Permission> permissions) {}
    record Access(@NotNull Set<@NotNull Permission> permissions, @NotNull Boolean suspended, @Min(0) long version) {}
    private static String permissions(Set<Permission> values) {
        return String.join(",",values.stream().map(Enum::name).sorted().toList());
    }
    @GetMapping List<Map<String,Object>> list() {
        return db.sql("""
            SELECT id,full_name AS "fullName",phone,status,auth_version AS version,
              array_to_string(staff_permissions,',') AS permissions FROM account WHERE role='OFFICE_STAFF' ORDER BY full_name,id
            """).query().listOfRows();
    }
    @PostMapping @Transactional @ResponseStatus(HttpStatus.CREATED)
    Map<String,Long> create(@Valid @RequestBody NewStaff input, Principal actor) {
        String phone=SecurityConfiguration.normalizePhone(input.phone());
        if (!phone.matches("\\+8801[3-9]\\d{8}")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Enter a Bangladeshi mobile number.");
        try {
            long id=db.sql("""
                INSERT INTO account(full_name,phone,password_hash,role,status,staff_permissions)
                VALUES (?,?,'disabled','OFFICE_STAFF','PENDING',string_to_array(?,',')) RETURNING id
                """).params(input.fullName().strip(),phone,permissions(input.permissions())).query(Long.class).single();
            EstateController.audit(db,actor,"STAFF_CREATED",Long.toString(id));
            return Map.of("id",id);
        } catch (DuplicateKeyException conflict) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,"This phone number already has an account.");
        }
    }
    @PutMapping("/{id}") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void access(@PathVariable long id,@Valid @RequestBody Access input,Principal actor) {
        if (db.sql("""
            UPDATE account SET staff_permissions=string_to_array(?,','),
              status=CASE WHEN ? THEN 'SUSPENDED' WHEN password_hash='disabled' THEN 'PENDING' ELSE 'ACTIVE' END,
              auth_version=auth_version+1 WHERE id=? AND role='OFFICE_STAFF' AND auth_version=?
            """).params(permissions(input.permissions()),input.suspended(),id,input.version()).update()==0)
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Reload the current staff account before saving.");
        EstateController.audit(db,actor,"STAFF_ACCESS_UPDATED",Long.toString(id));
    }
}
