package bd.khe;

import java.security.Principal;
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
class HeritageController {
    private final JdbcClient db;
    HeritageController(JdbcClient db) { this.db = db; }

    record Entry(@Min(1) @Max(9999) int year, @NotBlank @Size(max=140) String title,
        @NotBlank @Size(max=2000) String story, @NotBlank @Size(max=600) String sourceNote) {}
    enum Decision { PENDING, PUBLISHED, WITHDRAWN }
    record Review(@Valid @NotNull Entry entry, @NotNull Decision status, @Min(1) int revision) {}

    @GetMapping("/heritage") List<Map<String,Object>> timeline() {
        return db.sql("SELECT id,year,title,story FROM heritage_entry WHERE status='PUBLISHED' ORDER BY year,id").query().listOfRows();
    }
    @GetMapping("/resident/heritage") List<Map<String,Object>> own(Principal actor) {
        return db.sql("""
            SELECT h.id,year,title,story,source_note AS "sourceNote",h.status FROM heritage_entry h
            JOIN account a ON a.id=h.submitted_by WHERE a.phone=? ORDER BY h.id DESC
            """).param(actor.getName()).query().listOfRows();
    }
    @GetMapping("/admin/heritage") List<Map<String,Object>> queue() {
        return db.sql("""
            SELECT id,year,title,story,source_note AS "sourceNote",status,revision FROM heritage_entry
            ORDER BY (status='PENDING') DESC,id DESC
            """).query().listOfRows();
    }
    @PostMapping({"/admin/heritage","/resident/heritage"}) @ResponseStatus(HttpStatus.CREATED) @Transactional
    Map<String,Long> submit(@Valid @RequestBody Entry entry, Principal actor) {
        long id = db.sql("""
            INSERT INTO heritage_entry(year,title,story,source_note,submitted_by)
            SELECT ?,?,?,?,id FROM account WHERE phone=? AND status='ACTIVE' RETURNING id
            """).params(entry.year(),entry.title().strip(),entry.story().strip(),entry.sourceNote().strip(),actor.getName())
            .query(Long.class).optional().orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN));
        EstateController.audit(db,actor,"HERITAGE_SUBMITTED",Long.toString(id));
        return Map.of("id",id);
    }
    @PutMapping("/admin/heritage/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    void review(@PathVariable long id, @Valid @RequestBody Review input, Principal actor) {
        var entry = input.entry();
        if (db.sql("""
            UPDATE heritage_entry SET year=?,title=?,story=?,source_note=?,status=?,revision=revision+1
            WHERE id=? AND revision=?
            """).params(entry.year(),entry.title().strip(),entry.story().strip(),entry.sourceNote().strip(),
                input.status().name(),id,input.revision()).update()==0)
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Reload the latest version before saving.");
        EstateController.audit(db,actor,"HERITAGE_"+input.status().name(),Long.toString(id));
    }
}
