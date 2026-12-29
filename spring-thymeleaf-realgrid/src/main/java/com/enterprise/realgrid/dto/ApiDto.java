package com.enterprise.realgrid.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public final class ApiDto {
    private ApiDto() {}

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Name {
        @NotBlank
        @Size(max = 100)
        private String name;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Reference {
        private Long id;
        private String name;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductInput {
        @NotBlank(message = "SKU không được để trống")
        @Size(max = 64)
        private String sku;

        @NotBlank(message = "Tên sản phẩm không được để trống")
        @Size(max = 255)
        private String productName;

        @NotNull(message = "Vui lòng chọn danh mục")
        @Positive
        private Long categoryId;

        @NotNull(message = "Vui lòng chọn thương hiệu")
        @Positive
        private Long brandId;

        @NotNull
        @PositiveOrZero(message = "Giá bán phải >= 0")
        @Digits(integer = 17, fraction = 2)
        private BigDecimal price;

        @NotNull
        @PositiveOrZero(message = "Giá vốn phải >= 0")
        @Digits(integer = 17, fraction = 2)
        private BigDecimal cost;

        @NotNull
        private Boolean active;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DeleteBatch {
        @NotEmpty
        @Size(max = 200)
        private Set<@NotNull @Positive Long> ids;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductBatch {
        @NotEmpty
        @Size(max = 200)
        private List<@NotNull @Valid ProductInput> rows;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductRow {
        private Long id;
        private String sku;
        private String productName;
        private Long categoryId;
        private Long brandId;
        private String category;
        private String brand;
        private BigDecimal price;
        private BigDecimal cost;
        private long stockQuantity;
        private String status;
        private boolean active;
        private Instant createdAt;
        private Instant updatedAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PageQuery {
        private int page;
        private int size;
        private long offset;
        private String sortColumn;
        private String sortDir;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Result<T> {
        private List<T> content;
        private long totalElements;
        private int totalPages;
        private int number;
        private int size;

        public static <T> Result<T> of(List<T> content, long totalElements, PageQuery query) {
            int totalPages = totalElements == 0 ? 0 : (int) ((totalElements + query.getSize() - 1) / query.getSize());
            return new Result<>(content, totalElements, totalPages, query.getPage(), query.getSize());
        }
    }

    public static PageQuery paging(int page, int size, String sort, Map<String, String> allowedColumns) {
        String[] parts = sort.split(",", -1);
        if (page < 0 || size < 1 || size > 200 || (long) page * size > Integer.MAX_VALUE || parts.length != 2) {
            throw new IllegalArgumentException("Invalid paging or sort parameter");
        }
        String sqlColumn = allowedColumns.get(parts[0]);
        if (sqlColumn == null) {
            throw new IllegalArgumentException("Sort field not allowed: " + parts[0]);
        }
        String dir = parts[1].toUpperCase(Locale.ROOT);
        if (!dir.equals("ASC") && !dir.equals("DESC")) {
            throw new IllegalArgumentException("Sort direction must be asc or desc");
        }
        return new PageQuery(page, size, (long) page * size, sqlColumn, dir);
    }
}
