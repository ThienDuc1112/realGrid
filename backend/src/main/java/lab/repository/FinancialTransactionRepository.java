package lab.repository;

import lab.entity.FinancialTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FinancialTransactionRepository extends JpaRepository<FinancialTransaction, Long> {
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths={"department"})
    @org.springframework.data.jpa.repository.Query("""
        select r from FinancialTransaction r where (:departmentId is null or r.department.id=:departmentId)
        and (:from is null or r.transactionDate>=:from)
        and (:to is null or r.transactionDate<=:to)
        and locate(lower(:keyword),lower(r.category))>0
        """)
    org.springframework.data.domain.Page<FinancialTransaction> search(String keyword, Long departmentId, java.time.LocalDate from, java.time.LocalDate to,
        org.springframework.data.domain.Pageable page);
}
