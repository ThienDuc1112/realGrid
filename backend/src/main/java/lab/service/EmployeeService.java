package lab.service;

import lab.dto.EmployeeData.*;
import lab.dto.Api.Result;
import lab.entity.Employee;
import lab.repository.EmployeeRepository;
import lab.repository.DepartmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Pageable;
import lombok.RequiredArgsConstructor;


@Service
@Transactional(readOnly=true)
@RequiredArgsConstructor
public class EmployeeService {
    private final EmployeeRepository repo;
    private final DepartmentRepository departments;

    public Result<Row> list(String keyword, Long departmentId, Pageable page) {
        var rows = repo.search(keyword.strip(), departmentId, page);
        return Result.of(rows.map(this::dto));
    }

    private Row dto(Employee r) {
        return new Row(r.getId(),r.getEmployeeCode(),
            r.getFullName(),
            r.getDepartment().getId(),
            r.getPositionName(),
            r.getSalary(),
            r.getEmail(),
            r.getPhone(),
            r.getHireDate(),
            r.getEmploymentStatus(),
            r.getPerformanceScore(),
            r.getDepartment().getName());
    }

    public Row get(long id) {
        return dto(repo.findById(id).orElseThrow());
    }

    @Transactional
    public Row save(Long id, Input input) {
        var r = id==null ? new Employee() : repo.findById(id).orElseThrow();
        r.setEmployeeCode(input.employeeCode().strip());
        r.setFullName(input.fullName().strip());
        r.setDepartment(departments.findById(input.departmentId()).orElseThrow());
        r.setPositionName(input.position().strip());
        r.setSalary(input.salary());
        r.setEmail(input.email().strip());
        r.setPhone(input.phone());
        r.setHireDate(input.hireDate());
        r.setEmploymentStatus(input.employmentStatus().strip());
        r.setPerformanceScore(input.performanceScore());
        return get(repo.saveAndFlush(r).getId());
    }

    @Transactional
    public void delete(long id) {
        repo.delete(repo.findById(id).orElseThrow());
        repo.flush();
    }
}
