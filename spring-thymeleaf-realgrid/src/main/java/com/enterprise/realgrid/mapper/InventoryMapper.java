package com.enterprise.realgrid.mapper;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.StockDto.Row;
import java.time.Instant;
import java.util.List;
import lombok.Data;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface InventoryMapper {
    @Data
    class Record {
        private Long id;
        private Long warehouseId;
        private Long productId;
        private int quantity;
        private int reservedQuantity;
        private int reorderLevel;
        private String location;
        private Instant lastUpdated;
    }

    List<Row> search(
        @Param("warehouseId") Long warehouseId,
        @Param("keyword") String keyword,
        @Param("paging") PageQuery paging
    );

    long count(@Param("warehouseId") Long warehouseId, @Param("keyword") String keyword);

    Row findById(@Param("id") long id);

    int insert(Record record);

    int update(Record record);

    int deleteById(@Param("id") long id);
}
