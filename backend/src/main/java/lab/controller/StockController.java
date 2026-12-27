package lab.controller;

import lab.dto.Stock.*;
import lab.dto.Api;
import lab.service.StockService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import static org.springframework.http.HttpStatus.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/inventory")
public class StockController {
    private final StockService service;

    @GetMapping
    Api.Result<Row> list(@RequestParam(required=false) Long warehouseId,
            @RequestParam(defaultValue="") String keyword, @RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="50") int size, @RequestParam(defaultValue="id,asc") String sort) {
        return service.list(warehouseId,keyword,Api.paging(page,size,sort,"id","quantity","reservedQuantity","lastUpdated"));
    }

    @GetMapping("/{id}")
    Row get(@PathVariable long id) { return service.get(id); }

    @PostMapping
    @ResponseStatus(CREATED)
    Row create(@Valid @RequestBody Change input) { return service.save(null,input); }

    @PutMapping("/{id}")
    Row edit(@PathVariable long id,@Valid @RequestBody Change input) { return service.save(id,input); }

    @DeleteMapping("/{id}")
    @ResponseStatus(NO_CONTENT)
    void delete(@PathVariable long id) { service.apply(new Batch(List.of(),List.of(id))); }

    @PostMapping("/batch")
    List<Row> batch(@Valid @RequestBody Batch batch) { return service.apply(batch); }
}
