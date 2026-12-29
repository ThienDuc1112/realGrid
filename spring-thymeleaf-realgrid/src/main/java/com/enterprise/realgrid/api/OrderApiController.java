package com.enterprise.realgrid.api;

import static com.enterprise.realgrid.dto.ApiDto.paging;
import static org.springframework.http.HttpStatus.CREATED;
import static org.springframework.http.HttpStatus.NO_CONTENT;

import com.enterprise.realgrid.dto.ApiDto.Reference;
import com.enterprise.realgrid.dto.ApiDto.Result;
import com.enterprise.realgrid.dto.OrderDto.Detail;
import com.enterprise.realgrid.dto.OrderDto.Input;
import com.enterprise.realgrid.dto.OrderDto.Item;
import com.enterprise.realgrid.dto.OrderDto.Line;
import com.enterprise.realgrid.dto.OrderDto.Summary;
import com.enterprise.realgrid.service.OrderService;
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
@RequestMapping("/api/orders")
public class OrderApiController {
    private final OrderService service;

    @GetMapping
    public Result<Summary> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "id,desc") String sort,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "") String keyword) {
        return service.list(status, keyword,
            paging(page, size, sort, Map.of(
                "id", "id",
                "orderDate", "order_date",
                "orderNumber", "order_number",
                "finalAmount", "final_amount",
                "orderStatus", "order_status"
            )));
    }

    @GetMapping("/customers")
    public Result<Reference> customers(@RequestParam(defaultValue = "") String keyword) {
        return service.customers(keyword, paging(0, 50, "id,asc", Map.of("id", "id")));
    }

    @GetMapping("/{id}")
    public Detail get(@PathVariable long id) {
        return service.detail(id);
    }

    @PostMapping
    @ResponseStatus(CREATED)
    public Detail create(@Valid @RequestBody Input input) {
        return service.save(null, input);
    }

    @PutMapping("/{id}")
    public Detail edit(@PathVariable long id, @Valid @RequestBody Input input) {
        return service.save(id, input);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(NO_CONTENT)
    public void delete(@PathVariable long id) {
        service.delete(id);
    }

    @GetMapping("/{id}/items")
    public List<Line> items(@PathVariable long id) {
        return service.detail(id).getItems();
    }

    @GetMapping("/{id}/items/{itemId}")
    public Line item(@PathVariable long id, @PathVariable long itemId) {
        return items(id).stream().filter(i -> i.getItemId() == itemId).findFirst().orElseThrow();
    }

    @PostMapping("/{id}/items")
    @ResponseStatus(CREATED)
    public Detail addItem(@PathVariable long id, @Valid @RequestBody Item input) {
        return service.changeLine(id, null, input);
    }

    @PutMapping("/{id}/items/{itemId}")
    public Detail editItem(@PathVariable long id, @PathVariable long itemId, @Valid @RequestBody Item input) {
        return service.changeLine(id, itemId, input);
    }

    @DeleteMapping("/{id}/items/{itemId}")
    @ResponseStatus(NO_CONTENT)
    public void removeItem(@PathVariable long id, @PathVariable long itemId) {
        service.changeLine(id, itemId, null);
    }
}
