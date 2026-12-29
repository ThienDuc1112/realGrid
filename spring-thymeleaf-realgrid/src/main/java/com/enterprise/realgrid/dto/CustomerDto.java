package com.enterprise.realgrid.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public final class CustomerDto {
    private CustomerDto() {}

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Input {
        @NotBlank
        @Size(max = 255)
        private String customerCode;

        @NotBlank
        @Size(max = 255)
        private String customerName;

        @NotBlank
        @Email
        @Size(max = 255)
        private String email;

        @Size(max = 255)
        private String phone;

        @NotBlank
        @Size(max = 255)
        private String country;

        @NotBlank
        @Size(max = 255)
        private String city;

        @NotBlank
        @Size(max = 255)
        private String customerType;

        @NotBlank
        @Size(max = 255)
        private String loyaltyLevel;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Row {
        private Long customerId;
        private String customerCode;
        private String customerName;
        private String email;
        private String phone;
        private String country;
        private String city;
        private String customerType;
        private String loyaltyLevel;
        private Instant registeredAt;
        private long totalOrders;
        private BigDecimal totalSpent;
    }
}
