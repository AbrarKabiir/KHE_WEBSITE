package bd.khe;

import java.nio.file.Path;
import java.nio.file.Files;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.apache.commons.codec.binary.Base32;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import static org.junit.jupiter.api.Assertions.assertEquals;

@EnabledIfSystemProperty(named="khe.live-portal", matches="true")
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties={"server.address=127.0.0.1","server.servlet.session.cookie.secure=false"})
@ActiveProfiles("local")
class LivePortalTest extends TestDatabase {
    private static final String PHONE = "019" + (10_000_000 + new SecureRandom().nextInt(90_000_000));
    private static final String PASSWORD = UUID.randomUUID().toString();
    @TempDir static Path mfaDirectory;

    @DynamicPropertySource static void officeLogin(DynamicPropertyRegistry values) {
        values.add("khe.mfa.secret-dir",() -> mfaDirectory.toString());
        values.add("KHE_LOCAL_OFFICE_PHONE", () -> PHONE);
        values.add("KHE_LOCAL_OFFICE_PASSWORD", () -> PASSWORD);
        values.add("KHE_LOCAL_OFFICE_ROLE", () -> "SUPER_ADMIN");
    }

    @LocalServerPort int apiPort;

    @Test void walkThroughTheVerifiedResidentAndOfficeWorkflows() throws Exception {
        Path testClasses = Path.of(LivePortalTest.class.getProtectionDomain().getCodeSource().getLocation().toURI());
        Path frontend = testClasses.resolve("../../../frontend").toRealPath();
        ProcessBuilder browser = new ProcessBuilder("node",frontend.resolve("scripts/live-portal.mjs").toString());
        browser.directory(frontend.toFile()).inheritIO();
        browser.environment().put("KHE_TEST_OFFICE_PHONE", PHONE);
        browser.environment().put("KHE_TEST_OFFICE_PASSWORD", PASSWORD);
        byte[] key=new byte[20];
        new SecureRandom().nextBytes(key);
        Files.writeString(mfaDirectory.resolve("88"+PHONE+".totp"),new Base32().encodeToString(key));
        browser.environment().put("KHE_TEST_OFFICE_OTP",PrivilegedAuthentication.code(key,Instant.now().getEpochSecond()/30));
        browser.environment().put("KHE_API_ORIGIN","http://127.0.0.1:" + apiPort);
        Process run = browser.start();
        if (!run.waitFor(6,TimeUnit.MINUTES)) {
            run.descendants().forEach(ProcessHandle::destroy);
            run.destroy();
            throw new AssertionError("Timed out waiting for the browser workflow.");
        }
        assertEquals(0,run.exitValue(),"Live portal browser workflow failed");
    }
}
