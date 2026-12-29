package com.enterprise.realgrid.mapper;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.ApiDto.Reference;
import java.util.List;
import lombok.Data;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface ReferenceMapper {
    @Data
    class NamedParam {
        private Long id;
        private String table;
        private String name;
    }

    List<Reference> findAll(@Param("table") String table, @Param("limit") int limit);

    List<Reference> search(
        @Param("table") String table,
        @Param("keyword") String keyword,
        @Param("paging") PageQuery paging
    );

    long count(@Param("table") String table, @Param("keyword") String keyword);

    Reference findById(@Param("table") String table, @Param("id") long id);

    int insert(NamedParam param);

    int update(NamedParam param);

    int deleteById(@Param("table") String table, @Param("id") long id);
}
