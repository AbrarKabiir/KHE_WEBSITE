package bd.khe;

import org.springframework.boot.SpringApplication;

/** Local UI development with a disposable PostgreSQL database and loopback-only HTTP. */
public class LocalPreview {
    public static void main(String[] args) {
        var postgres = TestDatabase.POSTGRES;
        SpringApplication.run(EstateApplication.class,
            "--spring.datasource.url=" + postgres.getJdbcUrl("postgres","postgres"),
            "--spring.datasource.username=postgres", "--spring.datasource.password=",
            "--server.address=127.0.0.1", "--server.servlet.session.cookie.secure=false",
            "--spring.profiles.active=local");
    }
}
