package com.enterprise.realgrid.api;

import static org.springframework.http.HttpStatus.CREATED;
import static org.springframework.http.HttpStatus.NO_CONTENT;

import com.enterprise.realgrid.dto.ApiDto;
import com.enterprise.realgrid.dto.CustomerDto.Input;
import com.enterprise.realgrid.dto.CustomerDto.Row;
import com.enterprise.realgrid.service.CustomerService;
import jakarta.validation.Valid;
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
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerApiController {
    private final CustomerService service;

    @GetMapping
    public ApiDto.Result<Row> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "id,asc") String sort,
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "") String country,
            @RequestParam(defaultValue = "") String city,
            @RequestParam(defaultValue = "") String loyalty) {
        return service.list(keyword, country, city, loyalty,
            ApiDto.paging(page, size, sort, Map.of(
                "id", "id",
                "customerCode", "customer_code",
                "customerName", "customer_name",
                "city", "city",
                "country", "country",
                "registeredAt", "registered_at"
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
