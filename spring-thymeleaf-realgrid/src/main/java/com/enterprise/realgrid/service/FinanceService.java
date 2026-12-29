package com.enterprise.realgrid.service;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.ApiDto.Result;
import com.enterprise.realgrid.dto.FinanceDto.Input;
import com.enterprise.realgrid.dto.FinanceDto.Row;
import com.enterprise.realgrid.mapper.FinanceMapper;
import com.enterprise.realgrid.mapper.ReferenceMapper;
import java.time.LocalDate;
import java.util.NoSuchElementException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class FinanceService {
    private final FinanceMapper finance;
    private final ReferenceMapper references;

    public Result<Row> list(String keyword, Long departmentId, LocalDate from, LocalDate to, PageQuery page) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new IllegalArgumentException("Ngày bắt đầu không được lớn hơn ngày kết thúc");
        }
        String kw = keyword.strip();
        return Result.of(
            finance.search(kw, departmentId, from, to, page),
            finance.count(kw, departmentId, from, to),
            page
        );
    }

    public Row get(long id) {
        Row row = finance.findById(id);
        if (row == null) throw new NoSuchElementException();
        return row;
    }

    @Transactional
    public Row save(Long id, Input input) {
        if (references.findById("department", input.getDepartmentId()) == null) throw new NoSuchElementException();

        var r = new FinanceMapper.Record();
        r.setTransactionDate(input.getTransactionDate());
        r.setDepartmentId(input.getDepartmentId());
        r.setCategory(input.getCategory().strip());
        r.setRevenue(input.getRevenue());
        r.setExpense(input.getExpense());
        r.setTax(input.getTax());

        if (id == null) {
            finance.insert(r);
            return get(r.getId());
        }
        get(id);
        r.setId(id);
        finance.update(r);
        return get(id);
    }

    @Transactional
    public void delete(long id) {
        get(id);
        finance.deleteById(id);
    }
}
