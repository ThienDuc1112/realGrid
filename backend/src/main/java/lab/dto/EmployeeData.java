package lab.dto;

import java.math.BigDecimal;
import java.time.*;
import jakarta.validation.constraints.*;

public class EmployeeData {
    public record Input(
        @NotBlank @Size(max=255) String employeeCode,
        @NotBlank @Size(max=255) String fullName,
        @NotNull @Positive Long departmentId,
        @NotBlank @Size(max=255) String position,
        @NotNull @PositiveOrZero @Digits(integer=17,fraction=2) BigDecimal salary,
        @NotBlank @Email @Size(max=255) String email,
        @Size(max=255) String phone,
        @NotNull LocalDate hireDate,
        @NotBlank @Size(max=255) String employmentStatus,
        @NotNull @Min(0) @Max(100) Integer performanceScore) {}
    public record Row(Long employeeId, String employeeCode, String fullName, Long departmentId, String position, BigDecimal salary, String email, String phone, LocalDate hireDate, String employmentStatus, Integer performanceScore,
            String department) {}
}
