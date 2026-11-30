package bd.khe;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
class FinanceIntegrationTest extends TestDatabase {
    @Autowired MockMvc http;
    @Autowired JdbcClient db;

    @Test @org.springframework.transaction.annotation.Transactional
    void societySummariesRequireApprovalAndExposeOnlyAggregateFigures() throws Exception {
        String phone="+8801700000460";
        db.sql("INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Finance reviewer',?,'test','SUPER_ADMIN','ACTIVE')").param(phone).update();
        var admin=user(phone).roles("SUPER_ADMIN");
        var resident=user("resident").roles("RESIDENT");
        String edit="/api/admin/finance/summaries/2110-03", read="/api/resident/finance/summaries";
        String draft="{\"income\":\"1234.56\",\"expenses\":\"345.67\",\"published\":false,\"revision\":0}";
        http.perform(get(read)).andExpect(status().isUnauthorized());
        http.perform(put(edit).with(user("office").roles("OFFICE_STAFF")).with(csrf()).contentType("application/json").content(draft)).andExpect(status().isForbidden());
        http.perform(put(edit).with(admin).with(csrf()).contentType("application/json").content(draft)).andExpect(status().isNoContent());
        http.perform(get(read).with(resident)).andExpect(jsonPath("$").isEmpty());
        String publish=draft.replace("false","true").replace("\"revision\":0","\"revision\":1");
        http.perform(put(edit).with(admin).with(csrf()).contentType("application/json").content(publish)).andExpect(status().isNoContent());
        http.perform(put(edit).with(admin).with(csrf()).contentType("application/json").content(publish)).andExpect(status().isConflict());
        http.perform(get(read).with(resident)).andExpect(jsonPath("$[0].net").value("888.89"))
            .andExpect(jsonPath("$[0].length()").value(4));
        http.perform(put(edit).with(admin).with(csrf()).contentType("application/json").content(draft.replace("\"revision\":0","\"revision\":2")))
            .andExpect(status().isNoContent());
        http.perform(get(read).with(resident)).andExpect(jsonPath("$").isEmpty());
    }

    @Test void sandboxLedgerIsExactOwnedAndRetrySafe() throws Exception {
        String operator="+8801700000123",owner="+8801700000124";
        db.sql("INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Finance test',?,'unused','SUPER_ADMIN','ACTIVE')")
            .param(operator).update();
        db.sql("""
            INSERT INTO account(full_name,phone,password_hash,role,status,building,flat,terms_accepted_at)
            VALUES ('Resident test',?,'unused','RESIDENT','ACTIVE','B-12','20',now())
            """).param(owner).update();
        String path="/api/admin/finance/invoices";
        String invoice="""
            {"building":"B-12","flat":"20","period":"2026-11","dueDate":"2026-12-01",
             "items":[{"description":"Test line one","amount":"100.10"},{"description":"Test line two","amount":"0.20"}]}
            """;
        http.perform(post(path).with(user(operator).roles("SUPER_ADMIN")).with(csrf()).contentType("application/json")
            .content(invoice.replace("B-12","B-06").replace("\"20\"","\"01\""))).andExpect(status().isBadRequest());
        http.perform(post(path).with(user(operator).roles("SUPER_ADMIN")).with(csrf()).contentType("application/json")
            .content(invoice)).andExpect(status().isCreated());
        http.perform(post(path).with(user(operator).roles("SUPER_ADMIN")).with(csrf()).contentType("application/json")
            .content(invoice)).andExpect(status().isConflict());
        long id=db.sql("SELECT id FROM sandbox_invoice WHERE building='B-12'").query(Long.class).single();
        String residentPath="/api/resident/finance/invoices";
        http.perform(get(residentPath).with(user(owner).roles("RESIDENT"))).andExpect(jsonPath("$[0].total").value("100.30"));
        http.perform(get(residentPath).with(user("someone-else").roles("RESIDENT"))).andExpect(jsonPath("$").isEmpty());
        String payment=residentPath+"/"+id+"/payment";
        String reference=UUID.randomUUID().toString();
        String success="{\"reference\":\""+reference+"\",\"scenario\":\"SUCCESS\"}";
        http.perform(post(payment).with(user("someone-else").roles("RESIDENT")).with(csrf()).contentType("application/json").content(success))
            .andExpect(status().isNotFound());
        for(String scenario:new String[]{"CANCEL","FAILURE"}) {
            http.perform(post(payment).with(user(owner).roles("RESIDENT")).with(csrf()).contentType("application/json")
                .content(success.replace(reference,UUID.randomUUID().toString()).replace("SUCCESS",scenario)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.outcome").value(scenario.equals("CANCEL")?"CANCELLED":"FAILED"));
        }
        for(int retry=0;retry<2;retry++) {
            http.perform(post(payment).with(user(owner).roles("RESIDENT")).with(csrf()).contentType("application/json").content(success))
                .andExpect(status().isOk()).andExpect(jsonPath("$.reference").value(reference)).andExpect(jsonPath("$.outcome").value("SETTLED"));
        }
        http.perform(post(payment).with(user(owner).roles("RESIDENT")).with(csrf()).contentType("application/json")
            .content(success.replace(reference,UUID.randomUUID().toString()))).andExpect(status().isConflict());
        assertThat(db.sql("SELECT count(*) FROM sandbox_payment WHERE invoice_id=? AND outcome='SETTLED'").param(id).query(Integer.class).single()).isOne();
        byte[] pdf=http.perform(get(residentPath+"/"+id+"/document").with(user(owner).roles("RESIDENT")))
            .andExpect(status().isOk()).andExpect(content().contentType("application/pdf"))
            .andReturn().getResponse().getContentAsByteArray();
        try (var document=org.apache.pdfbox.Loader.loadPDF(pdf)) {
            String text=new org.apache.pdfbox.text.PDFTextStripper().getText(document);
            assertThat(text).contains("SANDBOX RECEIPT", "Total BDT 100.30", reference);
        }
        http.perform(get(residentPath+"/"+id+"/document").with(user("someone-else").roles("RESIDENT")))
            .andExpect(status().isNotFound());
    }

    @Test void concurrentSettlementsProduceOnlyOneReceipt() throws Exception {
        String owner="+8801700000125";
        long account=db.sql("""
            INSERT INTO account(full_name,phone,password_hash,role,status,building,flat,terms_accepted_at)
            VALUES ('Concurrency resident',?,'unused','RESIDENT','ACTIVE','B-11','20',now()) RETURNING id
            """).param(owner).query(Long.class).single();
        long invoice=db.sql("""
            INSERT INTO sandbox_invoice(resident_id,building,flat,period,due_date)
            VALUES (?,'B-11','20','2026-11-01','2026-12-01') RETURNING id
            """).param(account).query(Long.class).single();
        db.sql("INSERT INTO sandbox_invoice_item VALUES (?,1,'Concurrency test',12.34)").param(invoice).update();
        var start=new java.util.concurrent.CountDownLatch(1);
        try (var pool=java.util.concurrent.Executors.newFixedThreadPool(2)) {
            java.util.concurrent.Callable<Integer> settle=()->{
                start.await();
                return http.perform(post("/api/resident/finance/invoices/"+invoice+"/payment")
                    .with(user(owner).roles("RESIDENT")).with(csrf()).contentType("application/json")
                    .content("{\"reference\":\""+UUID.randomUUID()+"\",\"scenario\":\"SUCCESS\"}"))
                    .andReturn().getResponse().getStatus();
            };
            var first=pool.submit(settle);
            var second=pool.submit(settle);
            start.countDown();
            assertThat(java.util.List.of(first.get(15,java.util.concurrent.TimeUnit.SECONDS),
                second.get(15,java.util.concurrent.TimeUnit.SECONDS))).containsExactlyInAnyOrder(200,409);
        }
        assertThat(db.sql("SELECT count(*) FROM sandbox_payment WHERE invoice_id=?").param(invoice).query(Integer.class).single()).isOne();
    }

    @Test void monthlyBatchSkipsExistingInvoicesAndKeepsOriginalRates() throws Exception {
        String staff="+8801700000130", owner="+8801700000131";
        db.sql("INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Batch operator',?,'unused','SUPER_ADMIN','ACTIVE')")
            .param(staff).update();
        db.sql("""
            INSERT INTO account(full_name,phone,password_hash,role,status,building,flat,terms_accepted_at)
            VALUES ('Batch resident',?,'unused','RESIDENT','ACTIVE','B-09','18',now())
            """).param(owner).update();
        String path="/api/admin/finance";
        String batch="{\"period\":\"2027-01\",\"dueDate\":\"2027-01-15\"}";
        http.perform(post(path+"/rates").with(user(staff).roles("SUPER_ADMIN")).with(csrf()).contentType("application/json")
            .content("{\"label\":\"Test charge\",\"amount\":\"25.75\",\"enabled\":true}")).andExpect(status().isNoContent());
        http.perform(post(path+"/batch").with(user(staff).roles("SUPER_ADMIN")).with(csrf()).contentType("application/json")
            .content(batch)).andExpect(status().isOk());
        http.perform(post(path+"/batch").with(user(staff).roles("SUPER_ADMIN")).with(csrf()).contentType("application/json")
            .content(batch)).andExpect(jsonPath("$.issued").value(0));
        http.perform(get(path+"/report.csv").with(user(staff).roles("SUPER_ADMIN")))
            .andExpect(content().string(org.hamcrest.Matchers.containsString("B-09,18,2027-01-01,2027-01-15,25.75,0.00")));
    }
}
