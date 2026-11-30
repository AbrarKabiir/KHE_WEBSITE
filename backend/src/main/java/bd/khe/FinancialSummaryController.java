package bd.khe;

import java.math.BigDecimal;
import java.security.Principal;
import java.time.LocalDate;
import java.time.YearMonth;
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
class FinancialSummaryController {
    private final JdbcClient db;
    FinancialSummaryController(JdbcClient db) { this.db=db; }
    private static final String TOTALS="SELECT period,income::text AS income,expenses::text AS expenses,(income-expenses)::text AS net";
    @GetMapping("/resident/finance/summaries") List<Map<String,Object>> published() {
        return db.sql(TOTALS+" FROM society_financial_summary WHERE published ORDER BY period DESC").query().listOfRows();
    }
    @GetMapping("/admin/finance/summaries") List<Map<String,Object>> all() {
        return db.sql(TOTALS+",published,revision FROM society_financial_summary ORDER BY period DESC").query().listOfRows();
    }
    record Totals(@NotNull @DecimalMin("0") @Digits(integer=12,fraction=2) BigDecimal income,
            @NotNull @DecimalMin("0") @Digits(integer=12,fraction=2) BigDecimal expenses,
            @NotNull Boolean published, @NotNull @Min(0) Integer revision) {}

    @PutMapping("/admin/finance/summaries/{month}") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    void save(@PathVariable YearMonth month, @RequestBody @Valid Totals input, Principal actor) {
        LocalDate period=month.atDay(1);
        int changed = input.revision()==0 ? db.sql("""
            INSERT INTO society_financial_summary(period,income,expenses,published) VALUES (?,?,?,?)
            ON CONFLICT(period) DO NOTHING
            """).params(period,input.income(),input.expenses(),input.published()).update() : db.sql("""
            UPDATE society_financial_summary SET income=?,expenses=?,published=?,revision=revision+1,updated_at=now()
            WHERE period=? AND revision=?
            """).params(input.income(),input.expenses(),input.published(),period,input.revision()).update();
        if(changed==0) throw new ResponseStatusException(HttpStatus.CONFLICT,"Reload the current summary before saving.");
        EstateController.audit(db,actor,input.published() ? "FINANCIAL_SUMMARY_PUBLISHED" : "FINANCIAL_SUMMARY_PRIVATE",month.toString());
    }
}
