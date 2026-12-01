package bd.khe;

import java.io.IOException;
import java.net.InetAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.SecureRandom;
import java.time.Clock;
import java.util.Map;
import java.util.UUID;
import javax.sql.DataSource;
import jakarta.servlet.http.HttpServletRequest;
import org.apache.commons.codec.binary.Base32;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Available exclusively on the test classpath of the opt-in, disposable local preview. */
@Configuration
@Profile("showcase")
class ShowcasePreview implements ApplicationRunner {
    private final Seats seats;
    private final JdbcClient db;
    private final DataSource source;
    private final PasswordEncoder encoder;

    ShowcasePreview(Seats seats, JdbcClient db, DataSource source, PasswordEncoder encoder) {
        this.seats = seats;
        this.db = db;
        this.source = source;
        this.encoder = encoder;
    }

    static final class Seats {
        static final String RESIDENT = "+8801900000001";
        static final String OFFICE = "+8801900000002";
        final String residentPassword = UUID.randomUUID().toString();
        final String officePassword = UUID.randomUUID().toString();
        final byte[] officeKey = new byte[20];

        Seats(Path directory) throws IOException {
            new SecureRandom().nextBytes(officeKey);
            var path = directory.resolve(OFFICE.substring(1) + ".totp");
            Files.writeString(path, new Base32().encodeToString(officeKey));
            path.toFile().deleteOnExit();
        }
    }

    @Bean @Order(1)
    SecurityFilterChain previewEndpoints(HttpSecurity http) throws Exception {
        return http.securityMatcher("/api/demo/status", "/api/demo/access")
            .authorizeHttpRequests(access -> access.anyRequest().permitAll())
            .requestCache(cache -> cache.disable()).build();
    }

    @Override @Transactional
    public void run(ApplicationArguments ignored) throws Exception {
        try (var connection = source.getConnection()) {
            if (!connection.getMetaData().getURL().equals(TestDatabase.POSTGRES.getJdbcUrl("postgres","postgres"))
                    || db.sql("SELECT count(*) FROM account").query(Long.class).single() != 0) {
                throw new IllegalStateException("The showcase requires a new disposable preview database.");
            }
        }
        db.sql("""
            INSERT INTO account (full_name,phone,password_hash,role,status,building,flat,terms_accepted_at,submitted_at)
            VALUES ('Demo Resident',?,?,'RESIDENT','ACTIVE','B-04','07',now()-interval '60 days',now()-interval '60 days')
            """).params(Seats.RESIDENT, encoder.encode(seats.residentPassword)).update();
        db.sql("""
            INSERT INTO account (full_name,phone,password_hash,role,status) VALUES ('Demo Office',?,?,'SUPER_ADMIN','ACTIVE')
            """).params(Seats.OFFICE, encoder.encode(seats.officePassword)).update();
        db.sql("""
            INSERT INTO account (full_name,phone,password_hash,role,status,building,flat,terms_accepted_at,verification_details)
            VALUES ('Sample Applicant','+8801900000003',?,'RESIDENT','PENDING','B-11','14',now(),'Fictional registration for office review.')
            """).param(encoder.encode(UUID.randomUUID().toString())).update();
        db.sql("""
            INSERT INTO account (full_name,phone,password_hash,role,status,staff_permissions)
            VALUES ('Sample Maintenance Desk','+8801900000004',?,'OFFICE_STAFF','ACTIVE',ARRAY['MAINTENANCE'])
            """).param(encoder.encode(UUID.randomUUID().toString())).update();
        new ResourceDatabasePopulator(new ClassPathResource("demo/estate-demo.sql")).execute(source);
        var notice = new ClassPathResource("demo/sample-notice.pdf");
        db.sql("UPDATE community_post SET notice_pdf=? WHERE type='NOTICE' AND title='Playground path resurfacing'")
            .param(notice.getContentAsByteArray()).update();
        Path classes = Path.of(ShowcasePreview.class.getProtectionDomain().getCodeSource().getLocation().toURI());
        var treeLane = Files.readAllBytes(classes.resolve("../../../frontend/public/photos/tree-lane.jpg").normalize());
        db.sql("""
            INSERT INTO gallery_photo (album_id,caption,jpeg,consent,published)
            SELECT id,'A shaded lane at Kallyanpur Housing Estate.',?,true,true FROM gallery_album
            WHERE title='Sample album · A walk beneath the trees'
            """).param(treeLane).update();
    }

    @RestController
    @Profile("showcase")
    static class DemoAccess {
        private final Seats seats;
        private final Clock clock;
        private final JdbcClient db;
        DemoAccess(Seats seats, Clock clock, JdbcClient db) {
            this.seats = seats;
            this.clock = clock;
            this.db = db;
        }

        private boolean loopback(HttpServletRequest request) {
            var host = request.getServerName();
            if (!("localhost".equalsIgnoreCase(host) || "127.0.0.1".equals(host)
                    || "[::1]".equals(host) || "::1".equals(host))) return false;
            try {
                return InetAddress.getByName(request.getRemoteAddr()).isLoopbackAddress();
            } catch (IOException failure) { return false; }
        }

        @GetMapping("/api/demo/status")
        ResponseEntity<?> status(HttpServletRequest request) {
            return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(Map.of("enabled",loopback(request)));
        }

        @PostMapping("/api/demo/access")
        ResponseEntity<?> access(@RequestParam String seat, HttpServletRequest request) {
            if (!loopback(request)) return ResponseEntity.notFound().build();
            if (seat.equals("resident"))
                return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                    .body(Map.of("username",Seats.RESIDENT,"password",seats.residentPassword,"otp",""));
            if (!seat.equals("office")) return ResponseEntity.badRequest().build();
            long now = clock.instant().getEpochSecond();
            if (db.sql("SELECT mfa_last_step FROM account WHERE phone=?").param(Seats.OFFICE)
                    .query(Long.class).single() >= now/30)
                return ResponseEntity.status(429).header("Retry-After", Long.toString(30-now%30))
                    .cacheControl(CacheControl.noStore()).body(Map.of("detail","A new office demo code will be ready in " + (30-now%30) + " seconds."));
            return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(Map.of("username", Seats.OFFICE, "password", seats.officePassword, "otp", PrivilegedAuthentication.code(seats.officeKey,now/30)));
        }
    }
}
