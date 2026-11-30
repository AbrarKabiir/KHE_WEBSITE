package bd.khe;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@Transactional
class CommunityServicesIntegrationTest extends TestDatabase {
    private static final String RESIDENT="/api/resident/services";
    private static final String ADMIN="/api/admin/services";
    private static final String OWNER="+8801799900081";
    private static final String OTHER="+8801799900082";
    private static final String STAFF="+8801799900083";
    @Autowired MockMvc http;
    @Autowired JdbcClient db;
    @Autowired ObjectMapper json;

    @BeforeEach void accounts(){
        for(var row:new String[][]{{OWNER,"17"},{OTHER,"18"}}){
            db.sql("""
                INSERT INTO account(full_name,phone,password_hash,role,status,building,flat,terms_accepted_at)
                VALUES('Test resident',?,'unused','RESIDENT','ACTIVE','B-01',?,now())
                """).params(row[0],row[1]).update();
        }
        db.sql("INSERT INTO account(full_name,phone,password_hash,role,status) VALUES('Test office',?,'unused','OFFICE_STAFF','ACTIVE')")
            .param(STAFF).update();
    }
    private RequestPostProcessor login(String phone){return user(phone).roles(phone.equals(STAFF)?"OFFICE_STAFF":"RESIDENT");}
    private JsonNode postBody(String path,String phone,String body,int expected) throws Exception{
        String result=http.perform(post(path).with(login(phone)).with(csrf()).contentType("application/json").content(body))
            .andExpect(status().is(expected)).andReturn().getResponse().getContentAsString();
        return result.isBlank()?null:json.readTree(result);
    }
    private JsonNode overview(String person) throws Exception{
        return json.readTree(http.perform(get(person.equals(STAFF)?ADMIN:RESIDENT).with(login(person)))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
    }

    @Test void reportsAreModeratedAndRestrictedToResidents() throws Exception{
        http.perform(get(RESIDENT)).andExpect(status().isUnauthorized());
        String item="{\"kind\":\"FOUND\",\"title\":\"Blue pencil case\",\"details\":\"Beside the field\"}";
        http.perform(post(RESIDENT+"/reports").with(login(OWNER)).contentType("application/json").content(item))
            .andExpect(status().isForbidden());
        long id=postBody(RESIDENT+"/reports",OWNER,item,201).get("id").asLong();
        assertThat(overview(OWNER).get("reports").toString()).contains("Blue pencil case","PENDING");
        assertThat(overview(OTHER).get("reports").toString()).doesNotContain("Blue pencil case");
        String review=ADMIN+"/reports/"+id+"/review";
        postBody(review,OTHER,"{\"decision\":\"PUBLISHED\"}",403);
        postBody(review,STAFF,"{\"decision\":\"PUBLISHED\"}",204);
        assertThat(overview(OTHER).get("reports").toString()).contains("Blue pencil case").doesNotContain(OWNER,"resident_id");
        postBody(RESIDENT+"/reports/"+id+"/resolve",OTHER,"{}",404);
        postBody(RESIDENT+"/reports/"+id+"/resolve",OWNER,"{}",204);
        assertThat(overview(OTHER).get("reports").toString()).doesNotContain("Blue pencil case");
    }

    @Test void onlyAttestedPublishedContactsAndOwnedNotificationsAreVisible() throws Exception{
        String contact="{\"label\":\"Local test desk\",\"phone\":\"12345\",\"verified\":true,\"published\":false}";
        postBody(ADMIN+"/contacts",STAFF,contact.replace("true","false"),400);
        long contactId=postBody(ADMIN+"/contacts",STAFF,contact,201).get("id").asLong();
        assertThat(overview(OWNER).get("contacts").toString()).doesNotContain("Local test desk");
        http.perform(put(ADMIN+"/contacts/"+contactId).with(login(STAFF)).with(csrf()).contentType("application/json")
            .content(contact.replace("false","true"))).andExpect(status().isNoContent());
        assertThat(overview(OWNER).get("contacts").toString()).contains("Local test desk","verifiedOn");
        long audit=db.sql("""
            INSERT INTO audit_log(actor_id,action,subject) SELECT s.id,'APPLICATION_APPROVE',a.id::text FROM account a, account s
            WHERE a.phone=? AND s.phone=? RETURNING id
            """).params(OWNER,STAFF).query(Long.class).single();
        String key="approval-"+audit;
        assertThat(overview(OWNER).get("notifications").toString()).contains(key);
        assertThat(overview(OTHER).get("notifications").toString()).doesNotContain(key);
        postBody(RESIDENT+"/notifications/"+key+"/read",OTHER,"{}",404);
        postBody(RESIDENT+"/notifications/"+key+"/read",OWNER,"{}",204);
        postBody(RESIDENT+"/notifications/"+key+"/read",OWNER,"{}",204);
        assertThat(overview(OWNER).get("notifications").findValuesAsText("read")).contains("true");
    }

    @Test void opaquePassesExpireAndOnlyTheOwnerCanRevoke() throws Exception{
        postBody(RESIDENT+"/passes",OWNER,"{\"minutes\":1441}",400);
        JsonNode pass=postBody(RESIDENT+"/passes",OWNER,"{\"minutes\":60}",201);
        long id=pass.get("id").asLong();
        String token=pass.get("token").asText(),payload="{\"token\":\""+token+"\"}";
        assertThat(db.sql("SELECT token_hash FROM local_visitor_pass WHERE id=?").param(id).query(String.class).single()).hasSize(64).doesNotContain(token);
        assertThat(overview(OTHER).get("passes").toString()).isEqualTo("[]");
        postBody(ADMIN+"/passes/verify",OWNER,payload,403);
        assertThat(postBody(ADMIN+"/passes/verify",STAFF,payload,200).get("valid").asBoolean()).isTrue();
        postBody(RESIDENT+"/passes/"+id+"/revoke",OTHER,"{}",404);
        postBody(RESIDENT+"/passes/"+id+"/revoke",OWNER,"{}",204);
        assertThat(postBody(ADMIN+"/passes/verify",STAFF,payload,200).get("valid").asBoolean()).isFalse();
        JsonNode expired=postBody(RESIDENT+"/passes",OWNER,"{\"minutes\":1}",201);
        db.sql("UPDATE local_visitor_pass SET issued_at=now()-interval '2 hours',expires_at=now()-interval '1 hour' WHERE id=?")
            .param(expired.get("id").asLong()).update();
        String expiredPayload=json.writeValueAsString(java.util.Map.of("token",expired.get("token").asText()));
        assertThat(postBody(ADMIN+"/passes/verify",STAFF,expiredPayload,200).get("valid").asBoolean()).isFalse();
        assertThat(db.sql("SELECT count(*) FROM audit_log WHERE subject=?").param(token).query(Integer.class).single()).isZero();
    }
}
