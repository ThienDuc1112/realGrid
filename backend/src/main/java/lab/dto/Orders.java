package lab.dto;

import java.util.List;
import java.math.BigDecimal;
import java.time.LocalDate;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public class Orders {
    public enum Status { PENDING, SHIPPED, COMPLETED, CANCELLED }
    public enum Payment { PAID, UNPAID }
    public record Item(@Positive Long itemId,@Positive @NotNull Long productId,
                       @Min(1) @Max(1000000) int quantity,
                       @PositiveOrZero @NotNull @Digits(integer=10,fraction=2) BigDecimal unitPrice) {}
    public record Input(@NotBlank @Size(max=80) String orderNumber,@NotNull @Positive Long customerId,
                        @NotNull LocalDate orderDate,@NotNull @PositiveOrZero @Digits(integer=17,fraction=2) BigDecimal discount,
                        @NotNull Payment paymentStatus,@NotNull Status orderStatus,
                        @NotEmpty @Size(max=200) List<@NotNull @Valid Item> items) {}
    public record Summary(long orderId,String orderNumber,long customerId,String customerName,LocalDate orderDate,
                          BigDecimal totalAmount,BigDecimal discount,BigDecimal tax,BigDecimal finalAmount,
                          String paymentStatus,String orderStatus) {}
    public record Line(long itemId,long productId,String sku,String productName,int quantity,
                       BigDecimal unitPrice,BigDecimal amount) {}
    public record Detail(Summary order,List<Line> items) {}
}
