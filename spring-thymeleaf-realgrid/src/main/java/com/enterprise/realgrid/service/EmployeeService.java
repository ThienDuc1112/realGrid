package com.enterprise.realgrid.service;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.ApiDto.Result;
import com.enterprise.realgrid.dto.EmployeeDto.Input;
import com.enterprise.realgrid.dto.EmployeeDto.Row;
import com.enterprise.realgrid.mapper.EmployeeMapper;
import com.enterprise.realgrid.mapper.ReferenceMapper;
import java.util.NoSuchElementException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class EmployeeService {
    private final EmployeeMapper employees;
    private final ReferenceMapper references;

    public Result<Row> list(String keyword, Long departmentId, PageQuery page) {
        String kw = keyword.strip();
        return Result.of(employees.search(kw, departmentId, page), employees.count(kw, departmentId), page);
    }

    public Row get(long id) {
        Row row = employees.findById(id);
        if (row == null) throw new NoSuchElementException();
        return row;
    }

    @Transactional
    public Row save(Long id, Input input) {
        if (references.findById("department", input.getDepartmentId()) == null) throw new NoSuchElementException();

        var r = new EmployeeMapper.Record();
        r.setEmployeeCode(input.getEmployeeCode().strip());
        r.setFullName(input.getFullName().strip());
        r.setDepartmentId(input.getDepartmentId());
        r.setPositionName(input.getPosition().strip());
        r.setSalary(input.getSalary());
        r.setEmail(input.getEmail().strip());
        r.setPhone(input.getPhone());
        r.setHireDate(input.getHireDate());
        r.setEmploymentStatus(input.getEmploymentStatus().strip());
        r.setPerformanceScore(input.getPerformanceScore());

        if (id == null) {
            employees.insert(r);
            return get(r.getId());
        }
        get(id);
        r.setId(id);
        employees.update(r);
        return get(id);
    }

    @Transactional
    public void delete(long id) {
        get(id);
        employees.deleteById(id);
    }
}
