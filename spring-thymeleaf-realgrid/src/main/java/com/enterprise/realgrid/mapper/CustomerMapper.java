package com.enterprise.realgrid.mapper;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.CustomerDto.Row;
import java.time.Instant;
import java.util.List;
import lombok.Data;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface CustomerMapper {
    @Data
    class Record {
        private Long id;
        private String customerCode;
        private String customerName;
        private String email;
        private String phone;
        private String country;
        private String city;
        private String customerType;
        private String loyaltyLevel;
        private Instant registeredAt;
    }

    List<Row> search(
        @Param("keyword") String keyword,
        @Param("country") String country,
        @Param("city") String city,
        @Param("loyalty") String loyalty,
        @Param("paging") PageQuery paging
    );

    long count(
        @Param("keyword") String keyword,
        @Param("country") String country,
        @Param("city") String city,
        @Param("loyalty") String loyalty
    );

    Row findById(@Param("id") long id);

    int insert(Record record);

    int update(Record record);

    int deleteById(@Param("id") long id);
}
