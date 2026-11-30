package bd.khe;

import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("local")
final class SandboxPaymentProvider implements PaymentProvider {
    @Override public Verification verifySandbox(UUID reference, BigDecimal amount, Scenario scenario) {
        String outcome = switch (scenario) {
            case SUCCESS -> "SETTLED";
            case FAILURE -> "FAILED";
            case CANCEL -> "CANCELLED";
        };
        return new Verification(reference, amount, outcome);
    }
}
