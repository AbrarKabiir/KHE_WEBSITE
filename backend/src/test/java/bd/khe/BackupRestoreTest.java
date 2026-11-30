package bd.khe;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.jdbc.core.simple.JdbcClient;
import static org.assertj.core.api.Assertions.assertThat;

@EnabledIfSystemProperty(named="khe.backup-drill",matches="true")
class BackupRestoreTest {
    @TempDir Path work;

    private EmbeddedPostgres start(Path directory) throws Exception {
        return EmbeddedPostgres.builder().setDataDirectory(directory).setCleanDataDirectory(false)
            .setServerConfig("listen_addresses","127.0.0.1").setServerConfig("shared_buffers","16MB").start();
    }
    private ProcessBuilder command(String... args) {
        return new ProcessBuilder(args).directory(work.toFile()).redirectError(ProcessBuilder.Redirect.INHERIT);
    }
    private void pipe(ProcessBuilder first,ProcessBuilder second) throws Exception {
        var processes=ProcessBuilder.startPipeline(List.of(first,second));
        try {
            for (var process:processes) {
                assertThat(process.waitFor(90,TimeUnit.SECONDS)).as("Archive command finished").isTrue();
                assertThat(process.exitValue()).as("Archive command exit status").isZero();
            }
        } finally { for (var process:processes) if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void restoreEncryptedColdBackupIntoFreshCluster() throws Exception {
        Path original=work.resolve("original"), restored=Files.createDirectory(work.resolve("restored"));
        String gpg=System.getenv().getOrDefault("KHE_DRILL_GPG","gpg");
        String gpgconf=System.getenv().getOrDefault("KHE_DRILL_GPGCONF","gpgconf");
        Files.createDirectory(work.resolve("keys"));
        byte[] secret=new byte[32];
        new SecureRandom().nextBytes(secret);
        Files.writeString(work.resolve("passphrase"),Base64.getEncoder().encodeToString(secret));
        int migrations;
        try (var source=start(original)) {
            var ds=source.getPostgresDatabase();
            migrations=Flyway.configure().dataSource(ds).load().migrate().migrationsExecuted;
            var db=JdbcClient.create(ds);
            long id=db.sql("""
                INSERT INTO account(full_name,phone,password_hash,role,status,building,flat,terms_accepted_at)
                VALUES ('Drill resident','drill-resident','unused','RESIDENT','ACTIVE','B-02','12',now()) RETURNING id
                """).query(Long.class).single();
            long invoice=db.sql("""
                INSERT INTO sandbox_invoice(resident_id,building,flat,period,due_date)
                VALUES (?,'B-02','12','2026-11-01','2026-11-30') RETURNING id
                """).param(id).query(Long.class).single();
            db.sql("INSERT INTO sandbox_invoice_item(invoice_id,line,description,amount) VALUES (?,1,'Drill charge',101.25)").param(invoice).update();
            db.sql("INSERT INTO audit_log(actor_id,action,subject) VALUES (?,'BACKUP_DRILL','synthetic-record')").param(id).update();
        }
        try {
            pipe(command("tar","-C","original","-cf","-","."),
                command(gpg,"--homedir","keys","--batch","--pinentry-mode","loopback","--no-symkey-cache","--passphrase-file","passphrase",
                    "--symmetric","--cipher-algo","AES256","--output","cluster.tar.gpg"));
            assertThat(Files.size(work.resolve("cluster.tar.gpg"))).isPositive();
            pipe(command(gpg,"--homedir","keys","--batch","--pinentry-mode","loopback","--no-symkey-cache","--passphrase-file","passphrase","--decrypt","cluster.tar.gpg"),
                command("tar","-C","restored","-xf","-"));
        } finally {
            var stop=command(gpgconf,"--homedir","keys","--kill","gpg-agent").start();
            if (!stop.waitFor(10,TimeUnit.SECONDS)) stop.destroyForcibly();
        }
        try (var copy=start(restored)) {
            var ds=copy.getPostgresDatabase();
            Flyway.configure().dataSource(ds).load().validate();
            var db=JdbcClient.create(ds);
            assertThat(db.sql("SELECT count(*) FROM flyway_schema_history WHERE success").query(Integer.class).single()).isEqualTo(migrations);
            assertThat(db.sql("SELECT count(*) FROM estate_unit").query(Integer.class).single()).isEqualTo(240);
            assertThat(db.sql("SELECT building||'/'||flat FROM estate_unit WHERE kind='OFFICE'").query(String.class).single()).isEqualTo("B-06/01");
            assertThat(db.sql("""
                SELECT item.amount::text FROM sandbox_invoice_item item JOIN sandbox_invoice i ON i.id=item.invoice_id
                JOIN account a ON a.id=i.resident_id WHERE a.phone='drill-resident'
                """).query(String.class).single()).isEqualTo("101.25");
            assertThat(db.sql("SELECT count(*) FROM audit_log WHERE action='BACKUP_DRILL' AND subject='synthetic-record'")
                .query(Integer.class).single()).isOne();
        }
    }
}
