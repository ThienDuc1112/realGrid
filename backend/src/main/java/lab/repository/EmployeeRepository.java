package lab.repository;

import lab.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths={"department"})
    @org.springframework.data.jpa.repository.Query("""
        select r from Employee r where (:departmentId is null or r.department.id=:departmentId)
        and (locate(lower(:keyword),lower(r.fullName))>0 or locate(lower(:keyword),lower(r.employeeCode))>0)
        """)
    org.springframework.data.domain.Page<Employee> search(String keyword, Long departmentId,
        org.springframework.data.domain.Pageable page);
}
