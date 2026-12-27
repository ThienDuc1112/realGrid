package lab.dto;

import java.math.BigDecimal;
import java.time.*;
import jakarta.validation.constraints.*;

public class CustomerData {
    public record Input(
        @NotBlank @Size(max=255) String customerCode,
        @NotBlank @Size(max=255) String customerName,
        @NotBlank @Email @Size(max=255) String email,
        @Size(max=255) String phone,
        @NotBlank @Size(max=255) String country,
        @NotBlank @Size(max=255) String city,
        @NotBlank @Size(max=255) String customerType,
        @NotBlank @Size(max=255) String loyaltyLevel) {}
    public record Row(Long customerId, String customerCode, String customerName, String email, String phone, String country, String city, String customerType, String loyaltyLevel,
            Instant registeredAt, long totalOrders, BigDecimal totalSpent) {}
}
