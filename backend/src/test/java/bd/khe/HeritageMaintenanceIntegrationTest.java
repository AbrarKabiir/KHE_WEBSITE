package bd.khe;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc @Transactional
class HeritageMaintenanceIntegrationTest extends TestDatabase {
    @Autowired MockMvc http;
    @Autowired JdbcClient db;
    @Autowired ObjectMapper json;
    String resident="+8801700000311", other="+8801700000312", office="+8801700000313";
    @BeforeEach void accounts() {
        db.sql("""
            INSERT INTO account(full_name,phone,password_hash,role,status,building,flat,terms_accepted_at)
            VALUES ('Member',?,'test','RESIDENT','ACTIVE','B-10','14',now()),('Neighbour',?,'test','RESIDENT','ACTIVE','B-10','15',now()) ON CONFLICT(phone) DO NOTHING
            """).params(resident,other).update();
        db.sql("INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Office',?,'test','OFFICE_STAFF','ACTIVE') ON CONFLICT(phone) DO NOTHING").param(office).update();
    }
    @Test void heritageRequiresOfficeReviewAndKeepsSourcesPrivate() throws Exception {
        var entry=Map.of("title","An estate gathering","year",2001,"story","Neighbours planted a tree.","sourceNote","Private family record");
        var response=http.perform(post("/api/resident/heritage").with(user(resident).roles("RESIDENT")).with(csrf())
            .contentType("application/json").content(json.writeValueAsBytes(entry))).andExpect(status().isCreated()).andReturn();
        long id=json.readTree(response.getResponse().getContentAsByteArray()).get("id").asLong();
        http.perform(get("/api/heritage")).andExpect(jsonPath("$").isEmpty());
        http.perform(get("/api/resident/heritage").with(user(other).roles("RESIDENT"))).andExpect(jsonPath("$").isEmpty());
        String url="/api/admin/heritage/"+id;
        byte[] publish=json.writeValueAsBytes(Map.of("entry",entry,"status","PUBLISHED","revision",1));
        http.perform(put(url).with(user(resident).roles("RESIDENT")).with(csrf()).contentType("application/json").content(publish))
            .andExpect(status().isForbidden());
        http.perform(put(url).with(user(office).roles("OFFICE_STAFF")).with(csrf()).contentType("application/json").content(publish))
            .andExpect(status().isNoContent());
        http.perform(get("/api/heritage")).andExpect(jsonPath("$[0].year").value(2001)).andExpect(jsonPath("$[0].sourceNote").doesNotExist());
        http.perform(put(url).with(user(office).roles("OFFICE_STAFF")).with(csrf()).contentType("application/json").content(publish))
            .andExpect(status().isConflict());
        http.perform(put(url).with(user(office).roles("OFFICE_STAFF")).with(csrf()).contentType("application/json")
            .content(json.writeValueAsBytes(Map.of("entry",entry,"status","WITHDRAWN","revision",2)))).andExpect(status().isNoContent());
        http.perform(get("/api/heritage")).andExpect(jsonPath("$").isEmpty());
    }
    @Test @Transactional(propagation=org.springframework.transaction.annotation.Propagation.NOT_SUPPORTED)
    void photographAccessFollowsOwnershipAndInvalidUploadsLeaveNoRequest() throws Exception {
        long id=db.sql("""
            INSERT INTO maintenance_request(resident_id,title,description,category) SELECT id,'Drain','Cleaning','Water' FROM account WHERE phone=? RETURNING id
            """).param(resident).query(Long.class).single();
        long photo=db.sql("INSERT INTO maintenance_photo(request_id,jpeg) VALUES (?,?) RETURNING id")
            .params(id,new byte[]{1}).query(Long.class).single();
        String url="/api/resident/requests/photos/"+photo;
        http.perform(get(url).with(user(resident).roles("RESIDENT"))).andExpect(status().isOk());
        http.perform(get(url).with(user(other).roles("RESIDENT"))).andExpect(status().isNotFound());
        http.perform(get(url)).andExpect(status().isUnauthorized());
        var body=json.writeValueAsBytes(Map.of("title","Must roll back","category","Water","description","Test image"));
        http.perform(multipart("/api/resident/requests").file(new MockMultipartFile("request","request.json","application/json",body))
            .file(new MockMultipartFile("photos","invalid.jpg","image/jpeg",new byte[]{1})).with(user(resident).roles("RESIDENT")).with(csrf()))
            .andExpect(status().isBadRequest());
        assertThat(db.sql("SELECT count(*) FROM maintenance_request WHERE title='Must roll back'").query(Integer.class).single()).isZero();
    }
}
