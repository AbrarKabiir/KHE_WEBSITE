package bd.khe;

import java.io.IOException;
import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

abstract class TestDatabase {
    static final EmbeddedPostgres POSTGRES = start();

    private static EmbeddedPostgres start() {
        try {
            return EmbeddedPostgres.builder()
                .setServerConfig("listen_addresses","127.0.0.1")
                .setServerConfig("shared_buffers","16MB")
                .start();
        } catch (IOException failure) {
            throw new IllegalStateException("Unable to start the disposable PostgreSQL instance",failure);
        }
    }

    @DynamicPropertySource
    static void connection(DynamicPropertyRegistry values) {
        values.add("spring.datasource.url", () -> POSTGRES.getJdbcUrl("postgres","postgres"));
        values.add("spring.datasource.username", () -> "postgres");
        values.add("spring.datasource.password", () -> "");
        values.add("spring.datasource.hikari.minimum-idle", () -> "0");
    }
}
