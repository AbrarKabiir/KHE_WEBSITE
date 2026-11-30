package bd.khe;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import javax.imageio.ImageIO;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class GalleryIntegrationTest extends TestDatabase {
    @Autowired MockMvc http;
    @Autowired JdbcClient db;
    @Autowired ObjectMapper json;

    private RequestPostProcessor staff() {
        String phone = "+8801700000681";
        db.sql("""
            INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Album editor',?,'{noop}test','OFFICE_STAFF','ACTIVE')
            ON CONFLICT(phone) DO NOTHING
            """).param(phone).update();
        return user(phone).roles("OFFICE_STAFF");
    }

    @Test void onlyConsentedApprovedPhotosInPublishedAlbumsArePublic() throws Exception {
        String admin = "/api/admin/gallery";
        long album = json.readTree(http.perform(post(admin+"/albums").with(staff()).with(csrf())
            .contentType("application/json").content("{\"title\":\"Test gardens\"}")).andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString()).get("id").asLong();
        String edit = admin+"/albums/"+album;
        var output = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(12, 8, BufferedImage.TYPE_INT_RGB), "png", output);
        output.write("LOCAL SOURCE ANNOTATION".getBytes(StandardCharsets.US_ASCII));
        var file = new MockMultipartFile("file","garden.png","image/png",output.toByteArray());
        long photo = json.readTree(http.perform(multipart(edit+"/photos").file(file).param("caption","Garden")
            .with(staff()).with(csrf())).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString())
            .get("id").asLong();
        String asset = "/api/gallery/photos/"+photo;
        String preview = admin+"/photos/"+photo;
        String collection = "/api/gallery/albums";
        String filter = "$[?(@.id == "+album+")]";
        http.perform(get(asset)).andExpect(status().isNotFound());
        http.perform(get(preview)).andExpect(status().isUnauthorized());
        http.perform(get(preview).with(user("resident").roles("RESIDENT"))).andExpect(status().isForbidden());
        http.perform(get(collection)).andExpect(jsonPath(filter).isEmpty());
        review(preview,false,true,400);
        review(preview,true,true,204);
        http.perform(get(asset)).andExpect(status().isNotFound());
        visibility(edit,true);
        byte[] clean = http.perform(get(asset)).andExpect(status().isOk()).andExpect(content().contentType("image/jpeg"))
            .andExpect(header().string("Cache-Control","no-store")).andReturn().getResponse().getContentAsByteArray();
        assertThat(new String(clean,StandardCharsets.ISO_8859_1)).doesNotContain("LOCAL SOURCE ANNOTATION");
        assertThat(ImageIO.read(new java.io.ByteArrayInputStream(clean)).getWidth()).isEqualTo(12);
        http.perform(get(collection)).andExpect(jsonPath(filter).isNotEmpty());
        visibility(edit,false);
        http.perform(get(asset)).andExpect(status().isNotFound());
        visibility(edit,true);
        review(preview,false,false,204);
        http.perform(get(asset)).andExpect(status().isNotFound());
        http.perform(get(collection)).andExpect(jsonPath(filter).isEmpty());
        http.perform(get(preview).with(staff())).andExpect(status().isOk());
        assertThat(db.sql("SELECT count(*) FROM audit_log WHERE action='GALLERY_CONSENT_WITHDRAWN' AND subject=?")
            .param("photo/"+photo).query(Integer.class).single()).isEqualTo(1);
    }

    private void visibility(String edit, boolean published) throws Exception {
        http.perform(put(edit).with(staff()).with(csrf()).contentType("application/json")
            .content("{\"published\":"+published+"}")).andExpect(status().isNoContent());
    }

    private void review(String preview, boolean consent, boolean published, int expected) throws Exception {
        http.perform(put(preview+"/review").with(staff()).with(csrf()).contentType("application/json")
            .content("{\"consent\":"+consent+",\"published\":"+published+"}")).andExpect(status().is(expected));
    }

    @Test void uploadsAreRestrictedByRoleFileContentAndSize() throws Exception {
        String upload = "/api/admin/gallery/albums/1/photos";
        var fake = new MockMultipartFile("file","picture.png","image/png","not a photograph".getBytes(StandardCharsets.US_ASCII));
        http.perform(multipart(upload).file(fake).param("caption","Garden").with(csrf()))
            .andExpect(status().isUnauthorized());
        http.perform(multipart(upload).file(fake).param("caption","Garden").with(user("resident").roles("RESIDENT")).with(csrf()))
            .andExpect(status().isForbidden());
        http.perform(multipart(upload).file(fake).param("caption","Garden").with(staff())).andExpect(status().isForbidden());
        http.perform(multipart(upload).file(fake).param("caption","Garden").with(staff()).with(csrf()))
            .andExpect(status().isBadRequest());
        var big = new MockMultipartFile("file","big.jpg","image/jpeg",new byte[4 * 1024 * 1024 + 1]);
        http.perform(multipart(upload).file(big).param("caption","Big").with(staff()).with(csrf()))
            .andExpect(status().isPayloadTooLarge());
    }
}
