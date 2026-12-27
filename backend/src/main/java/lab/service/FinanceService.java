package lab.service;

import lab.dto.FinanceData.*;
import lab.dto.Api.Result;
import lab.entity.FinancialTransaction;
import lab.repository.FinancialTransactionRepository;
import lab.repository.DepartmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Pageable;
import lombok.RequiredArgsConstructor;
import java.time.LocalDate;

@Service
@Transactional(readOnly=true)
@RequiredArgsConstructor
public class FinanceService {
    private final FinancialTransactionRepository repo;
    private final DepartmentRepository departments;

    public Result<Row> list(String keyword, Long departmentId, LocalDate from, LocalDate to, Pageable page) {
        if (from!=null && to!=null && from.isAfter(to)) throw new IllegalArgumentException();
        var rows = repo.search(keyword.strip(), departmentId, from, to, page);
        return Result.of(rows.map(this::dto));
    }

    private Row dto(FinancialTransaction r) {
        var profit=r.getRevenue().subtract(r.getExpense());
        return new Row(r.getId(),r.getTransactionDate(),
            r.getDepartment().getId(),
            r.getCategory(),
            r.getRevenue(),
            r.getExpense(),
            r.getTax(),
            r.getDepartment().getName(), profit, profit.subtract(r.getTax()));
    }

    public Row get(long id) {
        return dto(repo.findById(id).orElseThrow());
    }

    @Transactional
    public Row save(Long id, Input input) {
        var r = id==null ? new FinancialTransaction() : repo.findById(id).orElseThrow();
        r.setTransactionDate(input.transactionDate());
        r.setDepartment(departments.findById(input.departmentId()).orElseThrow());
        r.setCategory(input.category().strip());
        r.setRevenue(input.revenue());
        r.setExpense(input.expense());
        r.setTax(input.tax());
        return get(repo.saveAndFlush(r).getId());
    }

    @Transactional
    public void delete(long id) {
        repo.delete(repo.findById(id).orElseThrow());
        repo.flush();
    }
}
