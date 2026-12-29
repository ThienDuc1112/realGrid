package com.enterprise.realgrid.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public final class StockDto {
    private StockDto() {}

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Change {
        @Positive
        private Long inventoryId;

        @NotNull
        @Positive
        private Long warehouseId;

        @NotNull
        @Positive
        private Long productId;

        @NotNull
        @PositiveOrZero
        private Integer quantity;

        @NotNull
        @PositiveOrZero
        private Integer reservedQuantity;

        @NotNull
        @PositiveOrZero
        private Integer reorderLevel;

        @Size(max = 255)
        private String location;

        @AssertTrue(message = "Số giữ chỗ vượt quá tồn kho")
        public boolean isAvailable() {
            return quantity == null || reservedQuantity == null || quantity >= reservedQuantity;
        }
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Batch {
        @NotNull
        @Size(max = 200)
        private List<@NotNull @Valid Change> changes;

        @NotNull
        @Size(max = 200)
        private List<@NotNull @Positive Long> deleted;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Row {
        private Long inventoryId;
        private Long warehouseId;
        private Long productId;
        private String sku;
        private String productName;
        private String warehouseName;
        private int quantity;
        private int reservedQuantity;
        private int availableQuantity;
        private int reorderLevel;
        private String location;
        private Instant lastUpdated;
    }
}
