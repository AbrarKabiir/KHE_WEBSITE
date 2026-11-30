package bd.khe;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class EstateIntegrationTest extends TestDatabase {
    @Autowired MockMvc http;
    @Autowired JdbcClient db;
    @Autowired ObjectMapper json;

    private RequestPostProcessor office() {
        String phone = "+8801700000000";
        db.sql("""
            INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Test office',?,'{noop}test','OFFICE_STAFF','ACTIVE')
            ON CONFLICT(phone) DO NOTHING
            """).param(phone).update();
        return user(phone).roles("OFFICE_STAFF");
    }

    @Test void everyFrontViewMatchesTheConfirmedPlan() throws Exception {
        String body = http.perform(get("/api/units")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        JsonNode units = json.readTree(body);
        assertThat(units.size()).isEqualTo(240);
        Set<String> positions = new HashSet<>();
        for (JsonNode unit : units) {
            String building = unit.get("building").asText();
            int flat = unit.get("flat").asInt();
            int floor = unit.get("floor").asInt();
            assertThat(building).matches("B-(0[1-9]|1[0-2])");
            assertThat(floor).isEqualTo(((flat - 1) % 10) / 2 + 1);
            assertThat(unit.get("portion").asText()).isEqualTo(flat <= 10 ? "RIGHT" : "LEFT");
            assertThat(unit.get("side").asText()).isEqualTo(flat % 2 == 1 ? "RIGHT" : "LEFT");
            assertThat(unit.get("kind").asText()).isEqualTo(building.equals("B-06") && flat == 1 ? "OFFICE" : "RESIDENTIAL");
            positions.add(building + floor + unit.get("portion").asText() + unit.get("side").asText());
            assertThat(unit.size()).isEqualTo(6);
        }
        assertThat(positions).hasSize(240);
    }

    private String application(String phone, String building, String flat) throws Exception {
        return json.writeValueAsString(Map.of("fullName","Test Resident","phone",phone,"building",building,
            "flat",flat,"password","Only-for-tests-123","verificationDetails","Office paper record", "acceptedTerms",true));
    }
    private void register(String phone, String building, String flat, int expected) throws Exception {
        http.perform(post("/api/register").with(csrf()).contentType("application/json").content(application(phone,building,flat)))
            .andExpect(status().is(expected));
    }
    private void review(String phone, int expected) throws Exception {
        long id = db.sql("SELECT id FROM account WHERE phone=?").param(SecurityConfiguration.normalizePhone(phone)).query(Long.class).single();
        http.perform(post("/api/admin/applications/"+id+"/review").with(office()).with(csrf()).contentType("application/json")
            .content("{\"decision\":\"APPROVE\"}")).andExpect(status().is(expected));
    }

    @Test void onlyVerifiedPrimaryResidentCanSignInAndOpenTheirOwnRequests() throws Exception {
        String phone = "01700000001";
        register(phone,"B-06","01",400);
        register(phone,"B-02","13",202);
        http.perform(post("/api/login").with(csrf()).param("username",phone).param("password","Only-for-tests-123"))
            .andExpect(status().isUnauthorized());
        review(phone,204);
        register("01700000002","B-02","13",202);
        review("01700000002",409);
        MockHttpSession session = (MockHttpSession) http.perform(post("/api/login").with(csrf())
            .param("username",phone).param("password","Only-for-tests-123")).andExpect(status().isNoContent())
            .andReturn().getRequest().getSession(false);
        http.perform(get("/api/me").session(session)).andExpect(jsonPath("$.floor").value(2))
            .andExpect(jsonPath("$.side").value("RIGHT")).andExpect(jsonPath("$.portion").value("LEFT"));
        http.perform(get("/api/admin/applications").session(session)).andExpect(status().isForbidden());
        http.perform(post("/api/resident/requests").session(session).with(csrf()).contentType("application/json")
            .content("{\"title\":\"Leak\",\"description\":\"Kitchen tap\",\"category\":\"Water\"}")).andExpect(status().isCreated());
        http.perform(get("/api/resident/requests").session(session)).andExpect(jsonPath("$[0].title").value("Leak"));
        http.perform(get("/api/resident/requests").with(user("another").roles("RESIDENT"))).andExpect(jsonPath("$").isEmpty());
        http.perform(post("/api/logout").session(session).with(csrf())).andExpect(status().isNoContent());
    }

    @Test void unpublishedExpiredAndUndisclosedFlatDetailsStayPrivate() throws Exception {
        String body = "{\"published\":true,\"showFlat\":false,\"expiresOn\":\"" + LocalDate.now().plusDays(3) + "\"}";
        http.perform(put("/api/admin/vacancies/B-06/01").with(office()).with(csrf()).contentType("application/json")
            .content(body)).andExpect(status().isBadRequest());
        http.perform(put("/api/admin/vacancies/B-06/03").with(office()).with(csrf()).contentType("application/json")
            .content(body)).andExpect(status().isNoContent());
        http.perform(get("/api/vacancies")).andExpect(jsonPath("$[0].building").value("B-06"))
            .andExpect(jsonPath("$[0].flat").isEmpty()).andExpect(jsonPath("$[0].side").isEmpty())
            .andExpect(jsonPath("$[0].expiresOn").value(LocalDate.now().plusDays(3).toString()));
        db.sql("UPDATE vacancy SET verified_on=current_date-5,expires_on=current_date-2 WHERE building='B-06' AND flat='03'").update();
        http.perform(get("/api/vacancies")).andExpect(jsonPath("$").isEmpty());
        assertThatThrownBy(() -> db.sql("""
            INSERT INTO vacancy(building,flat,availability,verified_on) VALUES ('B-06','01','VACANT',current_date)
            """).update()).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test void staffPublicationControlsAndCsrfAreEnforced() throws Exception {
        http.perform(get("/api/admin/applications")).andExpect(status().isUnauthorized());
        http.perform(get("/api/admin/finance/invoices").with(office())).andExpect(status().isForbidden());
        http.perform(get("/unrelated-private-resource").with(office())).andExpect(status().isForbidden());
        http.perform(get("/api/admin/audit").with(office())).andExpect(status().isForbidden());
        http.perform(get("/v3/api-docs").with(user("sysadmin").roles("SUPER_ADMIN")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.paths['/api/units'].get").exists());
        http.perform(post("/api/register").contentType("application/json").content("{}")).andExpect(status().isForbidden());
        String draft = """
            {"type":"NOTICE","title":"Members only","description":"Test notice","category":"General",
            "publicVisible":false,"published":true,"publishAt":"2020-01-01T00:00:00Z"}
            """;
        http.perform(post("/api/admin/posts").with(office()).with(csrf()).contentType("application/json")
            .content(draft)).andExpect(status().isCreated());
        http.perform(get("/api/notices")).andExpect(jsonPath("$").isEmpty());
        http.perform(get("/api/resident/notices").with(user("resident").roles("RESIDENT")))
            .andExpect(jsonPath("$[0].title").value("Members only"));
    }

    private MockHttpSession signIn(String phone, String password) throws Exception {
        return (MockHttpSession) http.perform(post("/api/login").with(csrf()).param("username",phone).param("password",password))
            .andExpect(status().isNoContent()).andReturn().getRequest().getSession(false);
    }

    @Test void passwordChangeAndDeactivationInvalidateExistingSessions() throws Exception {
        String phone="01700000009";
        register(phone,"B-12","20",202);
        review(phone,204);
        MockHttpSession initial = signIn(phone,"Only-for-tests-123");
        MockHttpSession secondDevice = signIn(phone,"Only-for-tests-123");
        http.perform(post("/api/me/password").session(initial).with(csrf()).contentType("application/json")
            .content("{\"currentPassword\":\"Only-for-tests-123\",\"newPassword\":\"Another-test-password\"}"))
            .andExpect(status().isNoContent());
        http.perform(get("/api/me").session(secondDevice)).andExpect(status().isUnauthorized());
        MockHttpSession afterChange = signIn(phone,"Another-test-password");
        long id = db.sql("SELECT id FROM account WHERE phone=?").param(SecurityConfiguration.normalizePhone(phone))
            .query(Long.class).single();
        http.perform(post("/api/admin/residents/"+id+"/status").with(office()).with(csrf()).contentType("application/json")
            .content("{\"action\":\"DEACTIVATE\",\"reason\":\"Test transfer\"}")).andExpect(status().isNoContent());
        http.perform(get("/api/resident/requests").session(afterChange)).andExpect(status().isUnauthorized());
        assertThat(db.sql("SELECT count(*) FROM audit_log WHERE action='ACCOUNT_DEACTIVATED' AND subject=?")
            .param(Long.toString(id)).query(Integer.class).single()).isEqualTo(1);
    }

    @Test @org.springframework.transaction.annotation.Transactional
    void allResidentialPositionsCanBeUsedForApplicationsAndVacancies() {
        int applicants = db.sql("""
            INSERT INTO account(full_name,phone,password_hash,role,status,building,flat,terms_accepted_at)
            SELECT 'Eligibility test','test-'||building||flat,'test','RESIDENT','PENDING',building,flat,current_timestamp
            FROM estate_unit WHERE kind='RESIDENTIAL'
            """).update();
        int listings = db.sql("""
            INSERT INTO vacancy(building,flat,availability,verified_on)
                SELECT building,flat,'UNAVAILABLE',current_date FROM estate_unit WHERE kind='RESIDENTIAL'
            ON CONFLICT(building,flat) DO UPDATE SET verified_on=current_date, published=false
            """).update();
        assertThat(applicants).isEqualTo(239);
        assertThat(listings).isEqualTo(239);
    }
}
