package bd.khe;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class EstateApplication {
    public static void main(String[] args) {
        SpringApplication.run(EstateApplication.class, args);
    }

    @Bean Clock estateClock() {
        return Clock.system(ZoneId.of("Asia/Dhaka"));
    }
}
