package com.enterprise.realgrid.mapper;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.ApiDto.ProductRow;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import lombok.Data;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface ProductMapper {
    @Data
    class Record {
        private Long id;
        private String sku;
        private String productName;
        private Long categoryId;
        private Long brandId;
        private BigDecimal price;
        private BigDecimal cost;
        private String status;
        private boolean active;
        private Instant createdAt;
        private Instant updatedAt;
    }

    List<ProductRow> search(
        @Param("keyword") String keyword,
        @Param("category") String category,
        @Param("lowStock") boolean lowStock,
        @Param("paging") PageQuery paging
    );

    long count(
        @Param("keyword") String keyword,
        @Param("category") String category,
        @Param("lowStock") boolean lowStock
    );

    ProductRow findById(@Param("id") long id);

    long countByIds(@Param("ids") Set<Long> ids);

    int insert(Record record);

    int update(Record record);

    int deleteByIds(@Param("ids") Set<Long> ids);
}
