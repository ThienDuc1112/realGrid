package lab.dto;

import java.math.BigDecimal;
import java.time.*;
import jakarta.validation.constraints.*;

public class FinanceData {
    public record Input(
        @NotNull LocalDate transactionDate,
        @NotNull @Positive Long departmentId,
        @NotBlank @Size(max=255) String category,
        @NotNull @PositiveOrZero @Digits(integer=17,fraction=2) BigDecimal revenue,
        @NotNull @PositiveOrZero @Digits(integer=17,fraction=2) BigDecimal expense,
        @NotNull @PositiveOrZero @Digits(integer=17,fraction=2) BigDecimal tax) {}
    public record Row(Long transactionId, LocalDate transactionDate, Long departmentId, String category, BigDecimal revenue, BigDecimal expense, BigDecimal tax,
            String department, BigDecimal profit, BigDecimal netAmount) {}
}
