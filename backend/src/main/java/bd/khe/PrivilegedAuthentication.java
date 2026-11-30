package bd.khe;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Clock;
import java.util.Arrays;
import java.util.Locale;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import jakarta.servlet.http.HttpServletRequest;
import org.apache.commons.codec.binary.Base32;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.CredentialsContainer;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.WebAuthenticationDetails;

final class PrivilegedAuthentication extends DaoAuthenticationProvider {
    static final class Details extends WebAuthenticationDetails implements CredentialsContainer {
        private transient String code;
        Details(HttpServletRequest request) {
            super(request);
            code=request.getParameter("otp");
        }
        @Override public void eraseCredentials() { code=null; }
    }

    private final JdbcClient db;
    private final Clock clock;
    private final Path directory;
    private final boolean localWithoutMfa;

    PrivilegedAuthentication(UserDetailsService users, PasswordEncoder passwords, JdbcClient db, Clock clock, Environment env) {
        super(users);
        setPasswordEncoder(passwords);
        this.db=db;
        this.clock=clock;
        String configured=env.getProperty("khe.mfa.secret-dir","");
        directory=configured.isBlank() ? null : Path.of(configured).toAbsolutePath().normalize();
        localWithoutMfa=directory==null && env.acceptsProfiles(Profiles.of("local & !prod & !production"));
    }

    @Override protected void additionalAuthenticationChecks(UserDetails user, UsernamePasswordAuthenticationToken token) {
        super.additionalAuthenticationChecks(user,token);
        if (localWithoutMfa || user.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_RESIDENT"))) return;
        if (!(token.getDetails() instanceof Details details) || details.code==null || !details.code.matches("[0-9]{6}"))
            throw invalid();
        String phone=user.getUsername();
        if (directory==null || !phone.matches("\\+8801[3-9]\\d{8}")) throw invalid();
        int attempt=db.sql("""
            UPDATE account SET mfa_attempts=CASE WHEN mfa_window_until<=now() THEN 1 ELSE mfa_attempts+1 END,
              mfa_window_until=CASE WHEN mfa_window_until<=now() THEN now()+interval '5 minutes' ELSE mfa_window_until END
            WHERE phone=? AND status='ACTIVE' AND role IN ('OFFICE_STAFF','SUPER_ADMIN') AND (mfa_window_until<=now() OR mfa_attempts<5)
            """).param(phone).update();
        if (attempt==0) throw invalid();
        byte[] secret=readSecret(phone);
        try {
            long now=clock.instant().getEpochSecond()/30;
            byte[] supplied=details.code.getBytes(StandardCharsets.US_ASCII);
            for (long step=now+1;step>=now-1;step--) {
                if (MessageDigest.isEqual(supplied,code(secret,step).getBytes(StandardCharsets.US_ASCII))) {
                    int consumed=db.sql("""
                        UPDATE account SET mfa_last_step=?,mfa_attempts=0 WHERE phone=? AND status='ACTIVE' AND mfa_last_step<?
                        """).params(step,phone,step).update();
                    if (consumed==1) return;
                }
            }
            throw invalid();
        } finally {
            Arrays.fill(secret,(byte)0);
            details.eraseCredentials();
        }
    }

    private byte[] readSecret(String phone) {
        Path file=directory.resolve(phone.substring(1)+".totp");
        try (var input=Files.newInputStream(file)) {
            byte[] bytes=input.readNBytes(65);
            if (bytes.length==65) throw invalid();
            String encoded=new String(bytes,StandardCharsets.US_ASCII).strip();
            if (!encoded.matches("[A-Z2-7]{32}")) throw invalid();
            return new Base32().decode(encoded);
        } catch (IOException unavailable) { throw invalid(); }
    }

    static String code(byte[] secret,long step) {
        try {
            Mac mac=Mac.getInstance("HmacSHA1");
            mac.init(new SecretKeySpec(secret,"HmacSHA1"));
            byte[] digest=mac.doFinal(ByteBuffer.allocate(8).putLong(step).array());
            int offset=digest[digest.length-1]&15;
            int value=ByteBuffer.wrap(digest,offset,4).getInt()&0x7fffffff;
            return String.format(Locale.ROOT,"%06d",value%1_000_000);
        } catch (GeneralSecurityException unavailable) { throw new IllegalStateException("Authenticator verification unavailable",unavailable); }
    }
    private static BadCredentialsException invalid() { return new BadCredentialsException("Invalid credentials"); }
}
