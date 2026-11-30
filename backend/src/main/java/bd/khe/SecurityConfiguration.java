package bd.khe;

import java.io.IOException;
import java.time.Clock;
import java.util.LinkedHashMap;
import java.util.Map;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpMethod;
import org.springframework.core.env.Environment;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.authorization.AuthorizationManager;
import org.springframework.security.web.access.intercept.RequestAuthorizationContext;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.web.filter.OncePerRequestFilter;

@Configuration
class SecurityConfiguration {
    @Bean PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    static String normalizePhone(String number) {
        if (number == null) return "";
        String phone = number.strip().replace(" ", "").replace("-", "");
        if (phone.startsWith("01")) return "+88" + phone;
        if (phone.startsWith("8801")) return "+" + phone;
        return phone;
    }

    @Bean UserDetailsService users(JdbcClient db) {
        return input -> {
            try {
                return db.sql("SELECT phone, password_hash, role, status, auth_version FROM account WHERE phone = ?")
                    .param(normalizePhone(input))
                    .query((row, i) -> new AccountPrincipal(row.getString("phone"),row.getString("password_hash"),
                        row.getString("role"),"ACTIVE".equals(row.getString("status")),row.getLong("auth_version"))).single();
            } catch (EmptyResultDataAccessException absent) {
                throw new UsernameNotFoundException("Invalid credentials");
            }
        };
    }

    private static final class AccountPrincipal extends User {
        private final long version;
        AccountPrincipal(String phone, String hash, String role, boolean active, long version) {
            super(phone,hash,active,true,true,true,java.util.List.of(new SimpleGrantedAuthority("ROLE_" + role)));
            this.version = version;
        }
    }

    @Bean SecurityFilterChain security(HttpSecurity http, Clock clock, JdbcClient db, Environment env,
            UserDetailsService users, PasswordEncoder passwords) throws Exception {
        http.authenticationManager(new ProviderManager(new PrivilegedAuthentication(users,passwords,db,clock,env)));
        http.authorizeHttpRequests(access -> access
            .requestMatchers(HttpMethod.GET, "/api/units", "/api/vacancies", "/api/notices", "/api/events",
                "/api/csrf", "/api/heritage", "/api/notices/*/pdf", "/api/gallery/albums", "/api/gallery/photos/*", "/actuator/health").permitAll()
            .requestMatchers(HttpMethod.POST, "/api/register", "/api/login", "/api/recovery").permitAll()
            .requestMatchers("/api/admin/staff","/api/admin/staff/**","/api/admin/recovery/**","/api/admin/finance/**","/api/admin/audit","/v3/api-docs", "/v3/api-docs.yaml").hasRole("SUPER_ADMIN")
            .requestMatchers("/api/admin/applications/**","/api/admin/residents/**").access(staffAccess(db,"RESIDENTS"))
            .requestMatchers("/api/admin/vacancies/**").access(staffAccess(db,"VACANCIES"))
            .requestMatchers("/api/admin/posts/**","/api/admin/heritage/**","/api/admin/notices/**","/api/admin/gallery/**").access(staffAccess(db,"CONTENT"))
            .requestMatchers("/api/admin/requests/**").access(staffAccess(db,"MAINTENANCE"))
            .requestMatchers("/api/admin/services/**").access(staffAccess(db,"SERVICES"))
            .requestMatchers("/api/admin/overview").hasAnyRole("OFFICE_STAFF","SUPER_ADMIN")
            .requestMatchers("/api/resident/**").hasRole("RESIDENT")
            .requestMatchers("/api/me", "/api/me/password").authenticated()
            .dispatcherTypeMatchers(jakarta.servlet.DispatcherType.ERROR).permitAll()
            .anyRequest().denyAll())
            .requestCache(cache -> cache.disable())
            .exceptionHandling(errors -> errors.authenticationEntryPoint((req, res, cause) -> res.setStatus(401)))
            .formLogin(login -> login.loginProcessingUrl("/api/login")
                .authenticationDetailsSource(PrivilegedAuthentication.Details::new)
                .successHandler((req, res, auth) -> res.setStatus(204))
                .failureHandler((req, res, cause) -> res.setStatus(401)))
            .logout(logout -> logout.logoutUrl("/api/logout")
                .deleteCookies("KHESESSION").logoutSuccessHandler((req, res, auth) -> res.setStatus(204)))
            .addFilterBefore(new AccountSessionCheck(db),AuthorizationFilter.class)
            .addFilterBefore(new SubmissionLimit(clock), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    private static AuthorizationManager<RequestAuthorizationContext> staffAccess(JdbcClient db, String permission) {
        return (authentication,context) -> {
            var actor=authentication.get();
            boolean allowed=actor.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_SUPER_ADMIN")) ||
                (actor.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_OFFICE_STAFF")) && db.sql("""
                    SELECT EXISTS(SELECT 1 FROM account WHERE phone=? AND role='OFFICE_STAFF' AND status='ACTIVE' AND ?=ANY(staff_permissions))
                    """).params(actor.getName(),permission).query(Boolean.class).single());
            return new AuthorizationDecision(allowed);
        };
    }
    private static final class AccountSessionCheck extends OncePerRequestFilter {
        private final JdbcClient db;
        AccountSessionCheck(JdbcClient db) { this.db = db; }
        @Override protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res,
                FilterChain chain) throws ServletException, IOException {
            var auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof AccountPrincipal account
                    && !db.sql("SELECT EXISTS(SELECT 1 FROM account WHERE phone=? AND status='ACTIVE' AND auth_version=?)")
                        .params(account.getUsername(),account.version).query(Boolean.class).single()) {
                new SecurityContextLogoutHandler().logout(req,res,auth);
                res.setStatus(401);
                return;
            }
            chain.doFilter(req,res);
        }
    }

    // Single-instance development limit. The reverse proxy should enforce a shared
    // policy before scaling. Use the socket peer, never an untrusted forwarding header.
    private static final class SubmissionLimit extends OncePerRequestFilter {
        private final Clock clock;
        private final Map<String, Integer> counts = new LinkedHashMap<>();
        private long window = -1;
        SubmissionLimit(Clock clock) { this.clock = clock; }

        private synchronized boolean accept(String key) {
            long current = clock.millis() / 60_000;
            if (current != window) { counts.clear(); window = current; }
            if (counts.size() >= 10_000 && !counts.containsKey(key)) return false;
            return counts.merge(key, 1, Integer::sum) <= 20;
        }

        @Override protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res,
                FilterChain chain) throws ServletException, IOException {
            String path = req.getServletPath();
            if ("POST".equals(req.getMethod()) && (path.equals("/api/login") || path.equals("/api/register") || path.equals("/api/recovery"))
                    && !accept(req.getRemoteAddr() + path)) {
                res.setHeader("Retry-After", "60");
                res.setStatus(429);
                return;
            }
            chain.doFilter(req, res);
        }
    }
}
