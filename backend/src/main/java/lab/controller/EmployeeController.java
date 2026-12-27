package lab.controller;

import lab.dto.EmployeeData.*;
import lab.dto.Api;
import lab.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import static org.springframework.http.HttpStatus.*;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {
    private final EmployeeService service;

    @GetMapping
    Api.Result<Row> list(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="50") int size,
            @RequestParam(defaultValue="id,asc") String sort,@RequestParam(defaultValue="") String keyword,
            @RequestParam(required=false) Long departmentId) {
        return service.list(keyword, departmentId, Api.paging(page,size,sort,"id","employeeCode","fullName","salary","hireDate","performanceScore"));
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
