package lab.controller;

import lab.dto.FinanceData.*;
import lab.dto.Api;
import lab.service.FinanceService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import java.time.LocalDate;
import static org.springframework.http.HttpStatus.*;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class FinanceController {
    private final FinanceService service;

    @GetMapping
    Api.Result<Row> list(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="50") int size,
            @RequestParam(defaultValue="id,asc") String sort,@RequestParam(defaultValue="") String keyword,
            @RequestParam(required=false) Long departmentId,
            @RequestParam(required=false) LocalDate from,
            @RequestParam(required=false) LocalDate to) {
        return service.list(keyword, departmentId, from, to, Api.paging(page,size,sort,"id","transactionDate","revenue","expense","tax","category"));
    }

    @GetMapping("/{id}")
    Row get(@PathVariable long id) { return service.get(id); }

    @GetMapping("/benchmark")
    Api.Result<Row> benchmark(@RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="id,asc") String sort,@RequestParam(defaultValue="") String keyword) {
        var checked=Api.paging(page,1,sort,"id","transactionDate","revenue","expense");
        if (page>Integer.MAX_VALUE/5000) throw new IllegalArgumentException();
        return service.list(keyword,null,null,null,org.springframework.data.domain.PageRequest.of(page,5000,checked.getSort()));
    }

    @PostMapping
    @ResponseStatus(CREATED)
    Row create(@Valid @RequestBody Input input) { return service.save(null,input); }

    @PutMapping("/{id}")
    Row edit(@PathVariable long id,@Valid @RequestBody Input input) { return service.save(id,input); }

    @DeleteMapping("/{id}")
    @ResponseStatus(NO_CONTENT)
    void delete(@PathVariable long id) { service.delete(id); }
}
