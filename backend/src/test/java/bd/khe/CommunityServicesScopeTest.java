package bd.khe;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest @AutoConfigureMockMvc
class CommunityServicesScopeTest extends TestDatabase {
    @Autowired MockMvc http;
    @Autowired org.springframework.jdbc.core.simple.JdbcClient db;
    @Test @org.springframework.transaction.annotation.Transactional
    void visitorPreviewIsDisabledOutsideTheLocalProfile() throws Exception {
        db.sql("INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Office','office','test','OFFICE_STAFF','ACTIVE')").update();
        http.perform(post("/api/resident/services/passes").with(user("resident").roles("RESIDENT")).with(csrf())
            .contentType("application/json").content("{\"minutes\":60}")).andExpect(status().isNotFound());
        http.perform(post("/api/admin/services/passes/verify").with(user("office").roles("OFFICE_STAFF")).with(csrf())
            .contentType("application/json").content("{\"token\":\"00000000-0000-0000-0000-000000000000\"}")).andExpect(status().isNotFound());
    }
}
