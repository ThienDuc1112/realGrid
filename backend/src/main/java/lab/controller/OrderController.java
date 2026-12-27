package lab.controller;

import jakarta.validation.Valid;
import lab.dto.Api.*;
import lab.dto.Orders.*;
import lab.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import static lab.dto.Api.paging;
import static org.springframework.http.HttpStatus.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService service;

    @GetMapping
    Result<Summary> list(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="50") int size,
            @RequestParam(defaultValue="id,asc") String sort,@RequestParam(defaultValue="") String status,
            @RequestParam(defaultValue="") String keyword) {
        return service.list(status,keyword,paging(page,size,sort,"id","orderDate","orderNumber","finalAmount","orderStatus"));
    }

    @GetMapping("/customers")
    Result<Reference> customers(@RequestParam(defaultValue="") String keyword) {
        return service.customers(keyword,paging(0,50,"id,asc","id"));
    }

    @GetMapping("/{id}")
    Detail get(@PathVariable long id) { return service.detail(id); }

    @PostMapping
    @ResponseStatus(CREATED)
    Detail create(@Valid @RequestBody Input input) { return service.save(null,input); }

    @PutMapping("/{id}")
    Detail edit(@PathVariable long id,@Valid @RequestBody Input input) { return service.save(id,input); }

    @DeleteMapping("/{id}")
    @ResponseStatus(NO_CONTENT)
    void delete(@PathVariable long id) { service.delete(id); }

    @GetMapping("/{id}/items")
    List<Line> items(@PathVariable long id) { return service.detail(id).items(); }

    @GetMapping("/{id}/items/{itemId}")
    Line item(@PathVariable long id,@PathVariable long itemId) {
        return items(id).stream().filter(i->i.itemId()==itemId).findFirst().orElseThrow();
    }

    @PostMapping("/{id}/items")
    @ResponseStatus(CREATED)
    Detail addItem(@PathVariable long id,@Valid @RequestBody Item input) { return service.changeLine(id,null,input); }

    @PutMapping("/{id}/items/{itemId}")
    Detail editItem(@PathVariable long id,@PathVariable long itemId,@Valid @RequestBody Item input) {
        return service.changeLine(id,itemId,input);
    }

    @DeleteMapping("/{id}/items/{itemId}")
    @ResponseStatus(NO_CONTENT)
    void removeItem(@PathVariable long id,@PathVariable long itemId) { service.changeLine(id,itemId,null); }
}
