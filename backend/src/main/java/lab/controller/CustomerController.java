package lab.controller;

import lab.dto.CustomerData.*;
import lab.dto.Api;
import lab.service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import static org.springframework.http.HttpStatus.*;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {
    private final CustomerService service;

    @GetMapping
    Api.Result<Row> list(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="50") int size,
            @RequestParam(defaultValue="id,asc") String sort,@RequestParam(defaultValue="") String keyword,
            @RequestParam(defaultValue="") String country,
            @RequestParam(defaultValue="") String city,
            @RequestParam(defaultValue="") String loyalty) {
        return service.list(keyword, country, city, loyalty, Api.paging(page,size,sort,"id","customerCode","customerName","city","country","registeredAt"));
    }

    @GetMapping("/{id}")
    Row get(@PathVariable long id) { return service.get(id); }

    @PostMapping
    @ResponseStatus(CREATED)
    Row create(@Valid @RequestBody Input input) { return service.save(null,input); }

    @PutMapping("/{id}")
    Row edit(@PathVariable long id,@Valid @RequestBody Input input) { return service.save(id,input); }

    @DeleteMapping("/{id}")
    @ResponseStatus(NO_CONTENT)
    void delete(@PathVariable long id) { service.delete(id); }
}
