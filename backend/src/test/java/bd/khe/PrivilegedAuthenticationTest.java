package bd.khe;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.security.SecureRandom;
import org.apache.commons.codec.binary.Base32;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest @AutoConfigureMockMvc @Transactional
class PrivilegedAuthenticationTest extends TestDatabase {
    @TempDir static Path secrets;
    @DynamicPropertySource static void mount(DynamicPropertyRegistry config) {
        config.add("khe.mfa.secret-dir",() -> secrets.toString());
    }
    @Autowired MockMvc http;
    @Autowired JdbcClient db;
    @Autowired Clock clock;
    String phone="+8801700000623";
    String password="Only-for-MFA-tests";

    @Test void matchesRfc6238Sha1VectorAt59Seconds() {
        assertThat(PrivilegedAuthentication.code("12345678901234567890".getBytes(StandardCharsets.US_ASCII),59/30))
            .isEqualTo("287082");
    }
    void login(String secret,String code,int expected) throws Exception {
        http.perform(post("/api/login").with(csrf()).param("username",phone).param("password",secret).param("otp",code))
            .andExpect(status().is(expected));
    }
    @Test void bothPrivilegedRolesRequireTwoFactorsAndAUsedStepCannotBeReplayed() throws Exception {
        db.sql("INSERT INTO account(full_name,phone,password_hash,role,status) VALUES ('Office',?,?,'SUPER_ADMIN','ACTIVE')")
            .params(phone,"{noop}"+password).update();
        byte[] key=new byte[20];
        new SecureRandom().nextBytes(key);
        long step=clock.instant().getEpochSecond()/30;
        String code=PrivilegedAuthentication.code(key,step);
        login(password,"",401);
        login(password,code,401);
        Files.writeString(secrets.resolve(phone.substring(1)+".totp"),new Base32().encodeToString(key));
        login("incorrect-password",code,401);
        login(password,code,204);
        login(password,code,401);
        db.sql("UPDATE account SET role='OFFICE_STAFF' WHERE phone=?").param(phone).update();
        login(password,"",401);
        login(password,PrivilegedAuthentication.code(key,step+1),204);
        db.sql("UPDATE account SET mfa_attempts=5,mfa_window_until=now()+interval '5 minutes',mfa_last_step=-1 WHERE phone=?").param(phone).update();
        login(password,code,401);
        db.sql("UPDATE account SET mfa_window_until=now()-interval '1 second' WHERE phone=?").param(phone).update();
        login(password,code,204);
    }
}
