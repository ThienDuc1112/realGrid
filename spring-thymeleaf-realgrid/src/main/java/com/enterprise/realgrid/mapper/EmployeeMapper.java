package com.enterprise.realgrid.mapper;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.EmployeeDto.Row;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import lombok.Data;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface EmployeeMapper {
    @Data
    class Record {
        private Long id;
        private String employeeCode;
        private String fullName;
        private Long departmentId;
        private String positionName;
        private BigDecimal salary;
        private String email;
        private String phone;
        private LocalDate hireDate;
        private String employmentStatus;
        private int performanceScore;
    }

    List<Row> search(
        @Param("keyword") String keyword,
        @Param("departmentId") Long departmentId,
        @Param("paging") PageQuery paging
    );

    long count(@Param("keyword") String keyword, @Param("departmentId") Long departmentId);

    Row findById(@Param("id") long id);

    int insert(Record record);

    int update(Record record);

    int deleteById(@Param("id") long id);
}
