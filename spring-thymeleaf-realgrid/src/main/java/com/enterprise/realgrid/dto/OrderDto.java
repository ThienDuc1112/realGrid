package com.enterprise.realgrid.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public final class OrderDto {
    private OrderDto() {}

    public enum Status { PENDING, SHIPPED, COMPLETED, CANCELLED }

    public enum Payment { PAID, UNPAID }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Item {
        @Positive
        private Long itemId;

        @Positive
        @NotNull
        private Long productId;

        @Min(1)
        @Max(1000000)
        private int quantity;

        @PositiveOrZero
        @NotNull
        @Digits(integer = 10, fraction = 2)
        private BigDecimal unitPrice;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Input {
        @NotBlank(message = "Mã đơn không được để trống")
        @Size(max = 80)
        private String orderNumber;

        @NotNull
        @Positive
        private Long customerId;

        @NotNull
        private LocalDate orderDate;

        @NotNull
        @PositiveOrZero
        @Digits(integer = 17, fraction = 2)
        private BigDecimal discount;

        @NotNull
        private Payment paymentStatus;

        @NotNull
        private Status orderStatus;

        @NotEmpty(message = "Đơn hàng phải có ít nhất 1 dòng sản phẩm")
        @Size(max = 200)
        private List<@NotNull @Valid Item> items;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Summary {
        private long orderId;
        private String orderNumber;
        private long customerId;
        private String customerName;
        private LocalDate orderDate;
        private BigDecimal totalAmount;
        private BigDecimal discount;
        private BigDecimal tax;
        private BigDecimal finalAmount;
        private String paymentStatus;
        private String orderStatus;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Line {
        private long itemId;
        private long productId;
        private String sku;
        private String productName;
        private int quantity;
        private BigDecimal unitPrice;
        private BigDecimal amount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Detail {
        private Summary order;
        private List<Line> items;
    }
}
