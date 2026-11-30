package bd.khe;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc @Transactional @org.springframework.test.context.ActiveProfiles("local")
class StaffAccessIntegrationTest extends TestDatabase {
    @Autowired MockMvc http;
    @Autowired JdbcClient db;
    @Autowired ObjectMapper json;
    @Test void activationGrantsOnlySelectedAreasAndChangesRevokeTheSession() throws Exception {
        String owner="+8801700000453", phone="+8801700000454", password="Just-for-the-staff-test";
        db.sql("INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Office',?,'test','SUPER_ADMIN','ACTIVE')").param(owner).update();
        var admin=user(owner).roles("SUPER_ADMIN");
        String base="/api/admin/staff";
        var added=http.perform(post(base).with(admin).with(csrf()).contentType("application/json")
            .content(json.writeValueAsBytes(java.util.Map.of("phone",phone,"fullName","Office editor","permissions",java.util.List.of("CONTENT")))))
            .andExpect(status().isCreated()).andReturn();
        long id=json.readTree(added.getResponse().getContentAsByteArray()).get("id").asLong();
        var issued=http.perform(post(base+"/"+id+"/activation").with(admin).with(csrf()).contentType("application/json")
            .content("{\"identityVerified\":true}")).andExpect(status().isOk()).andReturn();
        String code=json.readTree(issued.getResponse().getContentAsByteArray()).get("code").asText();
        http.perform(post("/api/recovery").with(csrf()).contentType("application/json")
            .content(json.writeValueAsBytes(java.util.Map.of("phone",phone,"code",code,"newPassword",password)))).andExpect(status().isNoContent());
        MockHttpSession session=(MockHttpSession)http.perform(post("/api/login").with(csrf()).param("username",phone).param("password",password))
            .andExpect(status().isNoContent()).andReturn().getRequest().getSession(false);
        http.perform(get("/api/me").session(session)).andExpect(jsonPath("$.permissions").value("CONTENT"));
        http.perform(get("/api/admin/posts").session(session)).andExpect(status().isOk());
        for(String path:java.util.List.of("/api/admin/requests","/api/admin/vacancies","/api/admin/residents","/api/admin/services",base,"/api/admin/finance/invoices"))
            http.perform(get(path).session(session)).andExpect(status().isForbidden());
        http.perform(put(base+"/"+id).with(admin).with(csrf()).contentType("application/json")
            .content("{\"permissions\":[\"MAINTENANCE\"],\"version\":1,\"suspended\":false}")).andExpect(status().isNoContent());
        http.perform(get("/api/admin/posts").session(session)).andExpect(status().isUnauthorized());
        http.perform(get("/api/admin/requests").with(user(phone).roles("OFFICE_STAFF"))).andExpect(status().isOk());
        http.perform(get("/api/admin/posts").with(user(phone).roles("OFFICE_STAFF"))).andExpect(status().isForbidden());
        http.perform(put(base+"/"+id).with(admin).with(csrf()).contentType("application/json")
            .content("{\"permissions\":[],\"version\":2,\"suspended\":true}")).andExpect(status().isNoContent());
        http.perform(post("/api/login").with(csrf()).param("username",phone).param("password",password)).andExpect(status().isUnauthorized());
    }
}
