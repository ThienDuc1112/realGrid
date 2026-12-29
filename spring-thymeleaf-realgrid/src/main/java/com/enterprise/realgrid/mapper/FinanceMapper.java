package com.enterprise.realgrid.mapper;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.FinanceDto.Row;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import lombok.Data;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface FinanceMapper {
    @Data
    class Record {
        private Long id;
        private LocalDate transactionDate;
        private Long departmentId;
        private String category;
        private BigDecimal revenue;
        private BigDecimal expense;
        private BigDecimal tax;
    }

    List<Row> search(
        @Param("keyword") String keyword,
        @Param("departmentId") Long departmentId,
        @Param("from") LocalDate from,
        @Param("to") LocalDate to,
        @Param("paging") PageQuery paging
    );

    long count(
        @Param("keyword") String keyword,
        @Param("departmentId") Long departmentId,
        @Param("from") LocalDate from,
        @Param("to") LocalDate to
    );

    Row findById(@Param("id") long id);

    int insert(Record record);

    int update(Record record);

    int deleteById(@Param("id") long id);
}
