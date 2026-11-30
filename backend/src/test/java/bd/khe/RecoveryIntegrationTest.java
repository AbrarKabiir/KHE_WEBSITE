package bd.khe;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc @Transactional
class RecoveryIntegrationTest extends TestDatabase {
    @Autowired MockMvc http;
    @Autowired ObjectMapper json;
    @Autowired JdbcClient db;
    @Autowired PasswordEncoder passwords;
    String resident = "+8801700000323", office = "+8801700000324";
    String issue(long id) throws Exception {
        var res = http.perform(post("/api/admin/recovery/"+id).with(user(office).roles("SUPER_ADMIN")).with(csrf())
            .contentType("application/json").content("{\"identityVerified\":true}"))
            .andExpect(status().isOk()).andExpect(header().string("Cache-Control","no-store")).andReturn();
        return json.readTree(res.getResponse().getContentAsByteArray()).get("code").asText();
    }
    void redeem(String code, int status) throws Exception {
        http.perform(post("/api/recovery").with(csrf()).contentType("application/json").content(json.writeValueAsBytes(
            Map.of("phone",resident,"code",code,"newPassword","Disposable-test-secret-42")))).andExpect(status().is(status));
    }
    @Test void codesRequireVerifiedActiveResidentsAndExpireOnReissueOrAccountChanges() throws Exception {
        long id = db.sql("""
            INSERT INTO account(full_name,phone,password_hash,role,status,building,flat,terms_accepted_at)
            VALUES ('Member',?,'test','RESIDENT','ACTIVE','B-11','19',now()) RETURNING id
            """).param(resident).query(Long.class).single();
        db.sql("INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Office',?,'test','SUPER_ADMIN','ACTIVE')").param(office).update();
        http.perform(post("/api/admin/recovery/"+id).with(user("staff").roles("OFFICE_STAFF")).with(csrf())
            .contentType("application/json").content("{\"identityVerified\":true}")).andExpect(status().isForbidden());
        http.perform(post("/api/admin/recovery/"+id).with(user(office).roles("SUPER_ADMIN")).with(csrf())
            .contentType("application/json").content("{\"identityVerified\":false}")).andExpect(status().isBadRequest());
        String old=issue(id), current=issue(id);
        redeem(old,400);
        db.sql("UPDATE account SET recovery_expires_at=now() WHERE id=?").param(id).update();
        redeem(current,400);
        String stale=issue(id);
        db.sql("UPDATE account SET auth_version=auth_version+1 WHERE id=?").param(id).update();
        redeem(stale,400);
        String valid=issue(id);
        redeem(valid,204);
        redeem(valid,400);
        assertThat(db.sql("SELECT auth_version FROM account WHERE id=?").param(id).query(Integer.class).single()).isEqualTo(2);
        assertThat(passwords.matches("Disposable-test-secret-42",db.sql("SELECT password_hash FROM account WHERE id=?").param(id).query(String.class).single())).isTrue();
    }
}
