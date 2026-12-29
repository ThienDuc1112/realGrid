package com.enterprise.realgrid.api;

import static org.springframework.http.HttpStatus.CREATED;
import static org.springframework.http.HttpStatus.NO_CONTENT;

import com.enterprise.realgrid.dto.ApiDto;
import com.enterprise.realgrid.dto.StockDto.Batch;
import com.enterprise.realgrid.dto.StockDto.Change;
import com.enterprise.realgrid.dto.StockDto.Row;
import com.enterprise.realgrid.service.StockService;
import jakarta.validation.Valid;
import java.util.List;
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
@RequiredArgsConstructor
@RequestMapping("/api/inventory")
public class InventoryApiController {
    private final StockService service;

    @GetMapping
    public ApiDto.Result<Row> list(
            @RequestParam(required = false) Long warehouseId,
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "id,asc") String sort) {
        return service.list(warehouseId, keyword,
            ApiDto.paging(page, size, sort, Map.of(
                "id", "id",
                "quantity", "quantity",
                "reservedQuantity", "reserved_quantity",
                "reorderLevel", "reorder_level",
                "lastUpdated", "last_updated"
            )));
    }

    @GetMapping("/{id}")
    public Row get(@PathVariable long id) {
        return service.get(id);
    }

    @PostMapping
    @ResponseStatus(CREATED)
    public Row create(@Valid @RequestBody Change input) {
        return service.save(null, input);
    }

    @PutMapping("/{id}")
    public Row edit(@PathVariable long id, @Valid @RequestBody Change input) {
        return service.save(id, input);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(NO_CONTENT)
    public void delete(@PathVariable long id) {
        service.apply(new Batch(List.of(), List.of(id)));
    }

    @PostMapping("/batch")
    public List<Row> batch(@Valid @RequestBody Batch batch) {
        return service.apply(batch);
    }
}
