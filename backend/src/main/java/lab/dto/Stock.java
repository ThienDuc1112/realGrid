package lab.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public class Stock {
    public record Change(@Positive Long inventoryId, @NotNull @Positive Long warehouseId,
            @NotNull @Positive Long productId, @NotNull @PositiveOrZero Integer quantity,
            @NotNull @PositiveOrZero Integer reservedQuantity, @NotNull @PositiveOrZero Integer reorderLevel,
            @Size(max=255) String location) {
        @AssertTrue(message="Số giữ chỗ vượt tồn kho")
        public boolean isAvailable() {
            return quantity == null || reservedQuantity == null || quantity >= reservedQuantity;
        }
    }

    public record Batch(@NotNull @Size(max=200) List<@NotNull @Valid Change> changes,
                        @NotNull @Size(max=200) List<@NotNull @Positive Long> deleted) {}

    public record Row(Long inventoryId, Long warehouseId, Long productId, String sku, String productName,
                      int quantity, int reservedQuantity, int availableQuantity, int reorderLevel,
                      String location, Instant lastUpdated) {}
}
