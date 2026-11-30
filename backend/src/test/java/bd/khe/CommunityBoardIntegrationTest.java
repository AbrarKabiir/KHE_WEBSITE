package bd.khe;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.ByteArrayOutputStream;
import java.time.Instant;
import java.util.Map;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc @Transactional
class CommunityBoardIntegrationTest extends TestDatabase {
    @Autowired MockMvc http;
    @Autowired JdbcClient db;
    @Autowired ObjectMapper json;
    String staff = "+8801700000180", resident = "+8801700000181";

    @BeforeEach void accounts() {
        db.sql("INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Office',?,'test','OFFICE_STAFF','ACTIVE')").param(staff).update();
        db.sql("""
            INSERT INTO account(full_name,phone,password_hash,role,status,building,flat,terms_accepted_at)
            VALUES ('Member',?,'test','RESIDENT','ACTIVE','B-10','19',now())
            """).param(resident).update();
    }

    long create(Map<String,Object> post) throws Exception {
        var response = http.perform(post("/api/admin/posts").with(user(staff).roles("OFFICE_STAFF")).with(csrf())
            .contentType("application/json").content(json.writeValueAsBytes(post))).andExpect(status().isCreated()).andReturn();
        return json.readTree(response.getResponse().getContentAsByteArray()).get("id").asLong();
    }
    Map<String,Object> postData(String type, String title) {
        return new java.util.HashMap<>(Map.of("type", type,"title",title,"category","General","description","For the estate",
            "published",true,"publicVisible",true,"publishAt","2020-01-01T00:00:00Z"));
    }

    @Test void noticesOrderAndDocumentAccessFollowPublication() throws Exception {
        var pinned = postData("NOTICE","Pinned item");
        pinned.put("pinned",true);
        create(pinned);
        var emergency = postData("NOTICE","Emergency item");
        emergency.put("priority","EMERGENCY");
        long id = create(emergency);
        String path = "/notices/" + id + "/pdf";
        byte[] bytes;
        try (var pdf = new PDDocument(); var buffer = new ByteArrayOutputStream()) {
            pdf.addPage(new PDPage()); pdf.save(buffer); bytes = buffer.toByteArray();
        }
        http.perform(multipart("/api/admin"+path).file(new MockMultipartFile("file","test.pdf","application/pdf",new byte[]{1}))
            .with(user(staff).roles("OFFICE_STAFF")).with(csrf())).andExpect(status().isBadRequest());
        http.perform(multipart("/api/admin"+path).file(new MockMultipartFile("file","test.pdf","application/pdf",bytes))
            .with(user(staff).roles("OFFICE_STAFF")).with(csrf())).andExpect(status().isNoContent());
        http.perform(get("/api/notices")).andExpect(jsonPath("$[0].id").value(id)).andExpect(jsonPath("$[0].hasPdf").value(true))
            .andExpect(jsonPath("$[1].pinned").value(true));
        http.perform(get("/api"+path)).andExpect(status().isOk()).andExpect(content().bytes(bytes));
        db.sql("UPDATE community_post SET public_visible=false WHERE id=?").param(id).update();
        http.perform(get("/api"+path)).andExpect(status().isNotFound());
        http.perform(get("/api/resident"+path).with(user(resident).roles("RESIDENT"))).andExpect(status().isOk());
        db.sql("UPDATE community_post SET expires_at=now() WHERE id=?").param(id).update();
        http.perform(get("/api/resident"+path).with(user(resident).roles("RESIDENT"))).andExpect(status().isNotFound());
        http.perform(delete("/api/admin"+path).with(user(staff).roles("OFFICE_STAFF")).with(csrf())).andExpect(status().isNoContent());
        http.perform(get("/api/admin"+path).with(user(staff).roles("OFFICE_STAFF"))).andExpect(status().isNotFound());
    }

    @Test void residentsControlTheirAttendanceAndOnlyApprovedCompletedAlbumsAppear() throws Exception {
        var event = postData("EVENT","Estate picnic");
        long album = db.sql("INSERT INTO gallery_album(title,published) VALUES ('Picnic',true) RETURNING id").query(Long.class).single();
        event.put("albumId",album);
        event.put("startsAt", Instant.now().plusSeconds(3600).toString());
        event.put("endsAt",Instant.now().plusSeconds(7200).toString());
        event.put("rsvpEnabled",true);
        long id = create(event);
        String path = "/api/resident/events/"+id+"/rsvp";
        http.perform(put(path).with(csrf()).contentType("application/json").content("{\"attending\":true}")).andExpect(status().isUnauthorized());
        for (boolean going : new boolean[]{true,true,false,true}) {
            http.perform(put(path).with(user(resident).roles("RESIDENT")).with(csrf()).contentType("application/json")
                .content(json.writeValueAsBytes(Map.of("attending",going)))).andExpect(status().isNoContent());
            http.perform(get("/api/resident/events").with(user(resident).roles("RESIDENT")))
                .andExpect(jsonPath("$[0].attending").value(going));
            http.perform(get("/api/admin/posts").with(user(staff).roles("OFFICE_STAFF")))
                .andExpect(jsonPath("$[?(@.id == "+id+")].rsvpCount").value(org.hamcrest.Matchers.contains(going ? 1 : 0)));
        }
        http.perform(get("/api/events")).andExpect(jsonPath("$[0].attending").value(false)).andExpect(jsonPath("$[0].albumId").doesNotExist());
        db.sql("UPDATE community_post SET starts_at=now()-interval '1 day', ends_at=now() WHERE id=?").param(id).update();
        http.perform(put(path).with(user(resident).roles("RESIDENT")).with(csrf()).contentType("application/json")
            .content("{\"attending\":false}")).andExpect(status().isNotFound());
        http.perform(get("/api/events")).andExpect(jsonPath("$[0].albumId").doesNotExist());
        db.sql("INSERT INTO gallery_photo(album_id,caption,jpeg,consent,published) VALUES (?,'Match',?,true,true)")
            .params(album,new byte[]{1}).update();
        http.perform(get("/api/events")).andExpect(jsonPath("$[0].albumId").value(album));
        db.sql("UPDATE gallery_photo SET published=false WHERE album_id=?").param(album).update();
        http.perform(get("/api/events")).andExpect(jsonPath("$[0].albumId").doesNotExist());
    }
}
