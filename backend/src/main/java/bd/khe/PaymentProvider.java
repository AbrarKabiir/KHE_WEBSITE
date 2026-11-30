package bd.khe;

import java.math.BigDecimal;
import java.util.UUID;

/** Adapter boundary for independently verified server-side provider results. */
interface PaymentProvider {
    enum Scenario { SUCCESS, FAILURE, CANCEL }
    record Verification(UUID reference, BigDecimal amount, String outcome) {}

    Verification verifySandbox(UUID reference, BigDecimal amount, Scenario scenario);
}
