package bd.khe;

import java.math.BigDecimal;
import java.security.Principal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.context.annotation.Profile;
import org.springframework.http.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Profile("local")
@RestController
@RequestMapping("/api/admin/finance")
class FinanceOfficeController {
    private final JdbcClient db;
    FinanceOfficeController(JdbcClient db) { this.db = db; }

    record Rate(@NotBlank @Size(max=100) String label, @NotNull @Positive @Digits(integer=10,fraction=2) BigDecimal amount,
                @NotNull Boolean enabled) {}
    record Batch(@NotNull YearMonth period, @NotNull LocalDate dueDate) {}

    @GetMapping("/rates")
    List<Map<String,Object>> rates() {
        return db.sql("SELECT id,label,amount::text,enabled FROM sandbox_charge ORDER BY label").query().listOfRows();
    }

    @PostMapping("/rates") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void setRate(@Valid @RequestBody Rate rate, Principal actor) {
        long id=db.sql("""
            INSERT INTO sandbox_charge(label,amount,enabled) VALUES(?,?,?)
            ON CONFLICT(label) DO UPDATE SET amount=excluded.amount,enabled=excluded.enabled
            RETURNING id
            """).params(rate.label().strip(),rate.amount(),rate.enabled()).query(Long.class).single();
        EstateController.audit(db,actor,"SANDBOX_CHARGE_CONFIGURED",Long.toString(id));
    }

    @PostMapping("/batch") @Transactional
    Map<String,Integer> issueBatch(@Valid @RequestBody Batch batch, Principal actor) {
        if (batch.dueDate().isBefore(batch.period().atDay(1))) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Check the billing month and due date.");
        // One SQL snapshot supplies both the invoice recipients and their fixed charge amounts.
        int count=db.sql("""
            WITH rates AS MATERIALIZED (
                SELECT label,amount,row_number() OVER (ORDER BY id)::integer AS line FROM sandbox_charge WHERE enabled
            ), issued AS (
                INSERT INTO sandbox_invoice(resident_id,building,flat,period,due_date)
                SELECT id,building,flat,?,? FROM account WHERE role='RESIDENT' AND status='ACTIVE'
                AND EXISTS (SELECT 1 FROM rates) ORDER BY building,flat
                ON CONFLICT(building,flat,period) DO NOTHING RETURNING id
            ), lines AS (
                INSERT INTO sandbox_invoice_item(invoice_id,line,description,amount)
                SELECT issued.id,rates.line,rates.label,rates.amount FROM issued CROSS JOIN rates
            ) SELECT count(*) FROM issued
            """).params(batch.period().atDay(1),batch.dueDate()).query(Integer.class).single();
        EstateController.audit(db,actor,"SANDBOX_BATCH_ISSUED",batch.period()+" / "+count);
        return Map.of("issued",count);
    }

    @GetMapping(value="/report.csv",produces="text/csv") @Transactional
    ResponseEntity<String> report(Principal actor) {
        var records=db.sql("""
            SELECT i.id,i.building,i.flat,i.period,i.due_date,t.total,p.amount AS settled
            FROM sandbox_invoice i
            JOIN LATERAL (SELECT sum(amount) AS total FROM sandbox_invoice_item WHERE invoice_id=i.id) t ON true
            LEFT JOIN sandbox_payment p ON p.invoice_id=i.id AND p.outcome='SETTLED' ORDER BY i.period,i.id
            """).query().listOfRows();
        StringBuilder csv=new StringBuilder("Sandbox invoice,Building,Flat,Billing month,Due date,Total BDT,Settled BDT\r\n");
        for(var row:records) {
            csv.append(row.get("id")).append(',').append(row.get("building")).append(',').append(row.get("flat"))
               .append(',').append(row.get("period")).append(',').append(row.get("due_date")).append(',')
               .append(row.get("total")).append(',').append(row.get("settled")==null?"0.00":row.get("settled")).append("\r\n");
        }
        EstateController.audit(db,actor,"SANDBOX_REPORT_EXPORTED",Integer.toString(records.size()));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
            .header("Content-Disposition","attachment; filename=khe-sandbox-ledger.csv").body(csv.toString());
    }
}
