package bd.khe;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("local")
class LocalOfficeSetup implements ApplicationRunner {
    private final JdbcClient db;
    private final PasswordEncoder encoder;
    private final Environment env;

    LocalOfficeSetup(JdbcClient db, PasswordEncoder encoder, Environment env) {
        this.db = db; this.encoder = encoder; this.env = env;
    }

    @Override public void run(ApplicationArguments args) {
        String phone = SecurityConfiguration.normalizePhone(env.getProperty("KHE_LOCAL_OFFICE_PHONE"));
        String password = env.getProperty("KHE_LOCAL_OFFICE_PASSWORD", "");
        if (phone.isEmpty() && password.isEmpty()) return;
        if (!phone.matches("\\+8801[3-9]\\d{8}") || password.length() < 12
                || password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
            throw new IllegalStateException("Use a valid local office login phone and a 12–72 byte password.");
        String role = env.getProperty("KHE_LOCAL_OFFICE_ROLE","OFFICE_STAFF");
        if (!role.equals("OFFICE_STAFF") && !role.equals("SUPER_ADMIN"))
            throw new IllegalStateException("Unknown local office role.");
        db.sql("""
            INSERT INTO account (full_name,phone,password_hash,role,status)
            VALUES ('Local society office',?,?,?,'ACTIVE')
            ON CONFLICT (phone) DO NOTHING
            """).params(phone, encoder.encode(password),role).update();
    }
}
