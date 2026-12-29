package com.enterprise.realgrid.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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

public final class EmployeeDto {
    private EmployeeDto() {}

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Input {
        @NotBlank
        @Size(max = 255)
        private String employeeCode;

        @NotBlank
        @Size(max = 255)
        private String fullName;

        @NotNull
        @Positive
        private Long departmentId;

        @NotBlank
        @Size(max = 255)
        private String position;

        @NotNull
        @PositiveOrZero
        @Digits(integer = 17, fraction = 2)
        private BigDecimal salary;

        @NotBlank
        @Email
        @Size(max = 255)
        private String email;

        @Size(max = 255)
        private String phone;

        @NotNull
        private LocalDate hireDate;

        @NotBlank
        @Size(max = 255)
        private String employmentStatus;

        @NotNull
        @Min(0)
        @Max(100)
        private Integer performanceScore;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Row {
        private Long employeeId;
        private String employeeCode;
        private String fullName;
        private Long departmentId;
        private String position;
        private BigDecimal salary;
        private String email;
        private String phone;
        private LocalDate hireDate;
        private String employmentStatus;
        private Integer performanceScore;
        private String department;
    }
}
