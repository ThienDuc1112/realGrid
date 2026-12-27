package lab.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import jakarta.validation.constraints.*;
import org.springframework.data.domain.*;

public class Api {
    public record Name(@NotBlank @Size(max=100) String name) {}
    public record Reference(Long id, String name) {}
    public record ProductInput(@NotBlank @Size(max=64) String sku, @NotBlank @Size(max=255) String productName,
        @NotNull @Positive Long categoryId, @NotNull @Positive Long brandId,
        @NotNull @PositiveOrZero @Digits(integer=17, fraction=2) BigDecimal price,
        @NotNull @PositiveOrZero @Digits(integer=17, fraction=2) BigDecimal cost,
        @NotNull Boolean active) {}
    public record DeleteBatch(@NotEmpty @Size(max=200) Set<@NotNull @Positive Long> ids) {}
    public record ProductBatch(@NotEmpty @Size(max=200) List<@NotNull @jakarta.validation.Valid ProductInput> rows) {}
    public record ProductRow(Long id, String sku, String productName, Long categoryId, Long brandId, String category, String brand,
        BigDecimal price, BigDecimal cost, long stockQuantity, String status, boolean active,
        Instant createdAt, Instant updatedAt) {}
    public record Result<T>(List<T> content, long totalElements, int totalPages, int number, int size) {
        public static <T> Result<T> of(Page<T> page) {
            return new Result<>(page.getContent(), page.getTotalElements(), page.getTotalPages(),
                page.getNumber(), page.getSize());
        }
    }

    public static Pageable paging(int page, int size, String sort, String... allowed) {
        String[] parts = sort.split(",", -1);
        if (page<0 || size<1 || size>200 || (long)page*size>Integer.MAX_VALUE ||
            parts.length!=2 || !List.of(allowed).contains(parts[0])) throw new IllegalArgumentException();
        Sort order = Sort.by(Sort.Direction.fromString(parts[1]), parts[0]);
        return PageRequest.of(page, size, parts[0].equals("id") ? order : order.and(Sort.by("id")));
    }
}
