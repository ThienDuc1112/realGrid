package com.enterprise.realgrid.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public final class FinanceDto {
    private FinanceDto() {}

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Input {
        @NotNull
        private LocalDate transactionDate;

        @NotNull
        @Positive
        private Long departmentId;

        @NotBlank
        @Size(max = 255)
        private String category;

        @NotNull
        @PositiveOrZero
        @Digits(integer = 17, fraction = 2)
        private BigDecimal revenue;

        @NotNull
        @PositiveOrZero
        @Digits(integer = 17, fraction = 2)
        private BigDecimal expense;

        @NotNull
        @PositiveOrZero
        @Digits(integer = 17, fraction = 2)
        private BigDecimal tax;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Row {
        private Long transactionId;
        private LocalDate transactionDate;
        private Long departmentId;
        private String category;
        private BigDecimal revenue;
        private BigDecimal expense;
        private BigDecimal tax;
        private String department;
        private BigDecimal profit;
        private BigDecimal netAmount;
    }
}
