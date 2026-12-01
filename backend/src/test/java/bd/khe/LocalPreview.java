package bd.khe;

import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.SpringApplication;

/** Local UI development with a disposable PostgreSQL database and loopback-only HTTP. */
public class LocalPreview {
    public static void main(String[] args) throws Exception {
        var postgres = TestDatabase.POSTGRES;
        var application = new SpringApplication(EstateApplication.class);
        var options = new ArrayList<>(List.of(
            "--spring.datasource.url=" + postgres.getJdbcUrl("postgres","postgres"),
            "--spring.datasource.username=postgres", "--spring.datasource.password=",
            "--server.address=127.0.0.1", "--server.servlet.session.cookie.secure=false"));
        if (Boolean.parseBoolean(System.getenv("KHE_DEMO_PREVIEW"))) {
            var secrets = Files.createTempDirectory("khe-showcase-mfa-");
            secrets.toFile().deleteOnExit();
            var seats = new ShowcasePreview.Seats(secrets);
            application.addInitializers(context -> context.getBeanFactory().registerSingleton("showcaseSeats", seats));
            options.addAll(List.of("--spring.profiles.active=local,showcase",
                "--khe.mfa.secret-dir=" + secrets, "--KHE_LOCAL_OFFICE_PHONE=", "--KHE_LOCAL_OFFICE_PASSWORD="));
        } else {
            options.add("--spring.profiles.active=local");
        }
        application.run(options.toArray(String[]::new));
    }
}
