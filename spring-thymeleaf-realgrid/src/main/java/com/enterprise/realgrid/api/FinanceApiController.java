package com.enterprise.realgrid.api;

import static org.springframework.http.HttpStatus.CREATED;
import static org.springframework.http.HttpStatus.NO_CONTENT;

import com.enterprise.realgrid.dto.ApiDto;
import com.enterprise.realgrid.dto.FinanceDto.Input;
import com.enterprise.realgrid.dto.FinanceDto.Row;
import com.enterprise.realgrid.service.FinanceService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class FinanceApiController {
    private final FinanceService service;

    @GetMapping
    public ApiDto.Result<Row> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "transactionDate,desc") String sort,
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to) {
        return service.list(keyword, departmentId, from, to,
            ApiDto.paging(page, size, sort, Map.of(
                "id", "id",
                "transactionDate", "transaction_date",
                "revenue", "revenue",
                "expense", "expense",
                "tax", "tax",
                "category", "category"
            )));
    }

    @GetMapping("/{id}")
    public Row get(@PathVariable long id) {
        return service.get(id);
    }

    @PostMapping
    @ResponseStatus(CREATED)
    public Row create(@Valid @RequestBody Input input) {
        return service.save(null, input);
    }

    @PutMapping("/{id}")
    public Row edit(@PathVariable long id, @Valid @RequestBody Input input) {
        return service.save(id, input);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(NO_CONTENT)
    public void delete(@PathVariable long id) {
        service.delete(id);
    }
}
