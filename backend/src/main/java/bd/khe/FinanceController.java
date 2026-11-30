package bd.khe;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.security.Principal;
import java.io.IOException;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.ArrayList;
import org.springframework.context.annotation.Profile;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.http.CacheControl;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/** Local portfolio sandbox. Every invoice, provider result and receipt belongs to the test ledger. */
@Profile("local")
@RestController
@RequestMapping("/api")
class FinanceController {
    private final JdbcClient db;
    private final PaymentProvider provider;
    FinanceController(JdbcClient db, PaymentProvider provider) { this.db = db; this.provider = provider; }

    record Line(@NotBlank @Size(max=100) String description,
                @NotNull @Positive @Digits(integer=10,fraction=2) BigDecimal amount) {}
    record Issue(@NotBlank String building,@NotBlank String flat,@NotNull YearMonth period,
                 @NotNull LocalDate dueDate,@NotEmpty @Size(max=20) List<@NotNull @Valid Line> items) {}
    record PaymentInput(@NotNull UUID reference,@NotNull PaymentProvider.Scenario scenario) {}
    record Result(UUID reference,String outcome,BigDecimal amount) {}
    private static final String INVOICES = """
        SELECT i.id,i.building,i.flat,i.period,i.due_date AS "dueDate",s.total::text AS total,
          p.reference AS receipt, p.recorded_at AS "paidAt"
        FROM sandbox_invoice i JOIN account a ON a.id=i.resident_id
        JOIN LATERAL (SELECT sum(amount) AS total FROM sandbox_invoice_item WHERE invoice_id=i.id) s ON true
        LEFT JOIN sandbox_payment p ON p.invoice_id=i.id AND p.outcome='SETTLED'
        """;

    @GetMapping("/admin/finance/invoices")
    List<Map<String,Object>> invoices() { return db.sql(INVOICES+" ORDER BY i.id DESC").query().listOfRows(); }

    @GetMapping("/resident/finance/invoices")
    List<Map<String,Object>> mine(Principal actor) {
        return db.sql(INVOICES+" WHERE a.phone=? AND a.status='ACTIVE' ORDER BY i.id DESC")
            .param(actor.getName()).query().listOfRows();
    }

    @PostMapping("/admin/finance/invoices") @Transactional @ResponseStatus(HttpStatus.CREATED)
    Map<String,Long> issue(@Valid @RequestBody Issue issue, Principal actor) {
        var period = issue.period().atDay(1);
        if (issue.dueDate().isBefore(period)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Due date precedes billing period.");
        try {
            long invoice=db.sql("""
                INSERT INTO sandbox_invoice(resident_id,building,flat,period,due_date)
                SELECT id,building,flat,?,? FROM account WHERE building=? AND flat=? AND role='RESIDENT' AND status='ACTIVE'
                RETURNING id
                """).params(period,issue.dueDate(),issue.building(),issue.flat()).query(Long.class).optional()
                .orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"This flat needs an active primary resident."));
            int number=0;
            for (Line item:issue.items()) {
                db.sql("INSERT INTO sandbox_invoice_item(invoice_id,line,description,amount) VALUES(?,?,?,?)")
                    .params(invoice,++number,item.description().strip(),item.amount()).update();
            }
            EstateController.audit(db,actor,"SANDBOX_INVOICE_ISSUED",Long.toString(invoice));
            return Map.of("id",invoice);
        } catch (DuplicateKeyException duplicate) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,"An invoice already exists for this flat and month.");
        }
    }

    @GetMapping("/resident/finance/invoices/{id}/items")
    List<Map<String,Object>> items(@PathVariable long id, Principal actor) {
        return db.sql("""
            SELECT l.description,l.amount::text AS amount FROM sandbox_invoice_item l
            JOIN sandbox_invoice i ON l.invoice_id=i.id JOIN account a ON a.id=i.resident_id
            WHERE i.id=? AND a.phone=? AND a.status='ACTIVE' ORDER BY l.line
            """).params(id,actor.getName()).query().listOfRows();
    }

    @PostMapping("/resident/finance/invoices/{id}/payment") @Transactional
    Result pay(@PathVariable long id,@RequestBody @Valid PaymentInput input,Principal actor) {
        // Serialize retries for the invoice. The browser supplies a scenario, never a payable amount.
        db.sql("""
            SELECT i.id FROM sandbox_invoice i JOIN account a ON a.id=i.resident_id
            WHERE i.id=? AND a.phone=? AND a.status='ACTIVE' FOR UPDATE OF i
            """).params(id,actor.getName()).query(Long.class).optional()
            .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
        var existing=db.sql("SELECT reference,outcome,amount FROM sandbox_payment WHERE reference=? AND invoice_id=?")
            .params(input.reference(),id).query(Result.class).optional();
        if(existing.isPresent()) return existing.get();
        if (db.sql("SELECT EXISTS(SELECT 1 FROM sandbox_payment WHERE invoice_id=? AND outcome='SETTLED')")
            .param(id).query(Boolean.class).single()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Invoice already settled.");
        BigDecimal amount=db.sql("SELECT sum(amount) FROM sandbox_invoice_item WHERE invoice_id=?").param(id).query(BigDecimal.class).single();
        PaymentProvider.Verification verified=provider.verifySandbox(input.reference(),amount,input.scenario());
        if (!verified.reference().equals(input.reference()) || verified.amount().compareTo(amount)!=0)
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Provider verification did not match the invoice.");
        String outcome=verified.outcome();
        try {
            db.sql("INSERT INTO sandbox_payment(reference,invoice_id,amount,outcome) VALUES(?,?,?,?)")
                .params(input.reference(),id,amount,outcome).update();
        } catch (DuplicateKeyException duplicate) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Payment reference already used.");
        }
        EstateController.audit(db,actor,"SANDBOX_PAYMENT_"+outcome,input.reference().toString());
        return new Result(input.reference(),outcome,amount);
    }

    @GetMapping("/resident/finance/invoices/{id}/document")
    ResponseEntity<byte[]> document(@PathVariable long id, Principal actor) throws IOException {
        Map<String,Object> invoice = db.sql(INVOICES + " WHERE i.id=? AND a.phone=? AND a.status='ACTIVE'")
            .params(id, actor.getName()).query().listOfRows().stream().findFirst()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        List<String> lines = new ArrayList<>(List.of(
            "KHE - Kallyanpur Housing Estate",
            "SANDBOX " + (invoice.get("receipt") == null ? "INVOICE" : "RECEIPT") + " #" + id,
            "Development ledger. No money was transferred.",
            "",
            invoice.get("building") + " / Flat " + invoice.get("flat"),
            "Billing period " + invoice.get("period"),
            "Due date " + invoice.get("dueDate"),
            ""));
        for (var item : items(id, actor)) lines.add(item.get("description") + "  |  BDT " + item.get("amount"));
        lines.add("");
        lines.add("Total BDT " + invoice.get("total"));
        if (invoice.get("receipt") != null) {
            lines.add("Sandbox settlement reference " + invoice.get("receipt"));
            lines.add("Recorded at " + ((java.sql.Timestamp) invoice.get("paidAt")).toInstant().atZone(java.time.ZoneId.of("Asia/Dhaka")));
        }
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).cacheControl(CacheControl.noStore())
            .header("Content-Disposition", "attachment; filename=\"khe-sandbox-" + id + ".pdf\"")
            .body(FinanceDocument.create(lines));
    }
}
