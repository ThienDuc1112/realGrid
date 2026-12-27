package lab.controller;

import lab.dto.Api.*;
import lab.service.CatalogService;
import lombok.RequiredArgsConstructor;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import static lab.dto.Api.paging;
import static org.springframework.http.HttpStatus.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CatalogController {
    private static final String RESOURCE="/{type:categories|departments|warehouses}";
    private final CatalogService service;

    @GetMapping("/products")
    Result<ProductRow> products(@RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="50") int size, @RequestParam(defaultValue="id,asc") String sort,
            @RequestParam(defaultValue="") String keyword, @RequestParam(defaultValue="") String category,
            @RequestParam(defaultValue="false") boolean lowStock) {
        return service.products(keyword, category, lowStock, paging(page,size,sort,"id","sku","productName","price","cost","createdAt"));
    }

    @PostMapping("/products/import")
    @ResponseStatus(CREATED)
    java.util.List<ProductRow> importBatch(@Valid @RequestBody ProductBatch body) {
        return service.importProducts(body.rows());
    }

    @GetMapping("/products/{id}")
    ProductRow product(@PathVariable long id) {
        return service.product(id);
    }

    @PostMapping("/products")
    @ResponseStatus(CREATED)
    ProductRow createProduct(@Valid @RequestBody ProductInput input) {
        return service.saveProduct(null,input);
    }

    @PutMapping("/products/{id}")
    ProductRow editProduct(@PathVariable long id,@Valid @RequestBody ProductInput input) {
        return service.saveProduct(id,input);
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(NO_CONTENT)
    void deleteProduct(@PathVariable long id) {
        service.deleteProducts(java.util.Set.of(id));
    }

    @PostMapping("/products/bulk-delete")
    @ResponseStatus(NO_CONTENT)
    void deleteBatch(@Valid @RequestBody DeleteBatch batch) {
        service.deleteProducts(batch.ids());
    }

    @GetMapping("/{type:categories|departments|warehouses|brands}")
    Result<Reference> list(@PathVariable String type, @RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="50") int size, @RequestParam(defaultValue="id,asc") String sort,
            @RequestParam(defaultValue="") String keyword) {
        return service.list(type,keyword,paging(page,size,sort,"id","name"));
    }

    @GetMapping(RESOURCE+"/{id}")
    Reference get(@PathVariable String type,@PathVariable long id) {
        return service.get(type,id);
    }

    @PostMapping(RESOURCE)
    @ResponseStatus(CREATED)
    Reference create(@PathVariable String type,@Valid @RequestBody Name body) {
        return service.save(type,null,body);
    }

    @PutMapping(RESOURCE+"/{id}")
    Reference edit(@PathVariable String type,@PathVariable long id,@Valid @RequestBody Name body) {
        return service.save(type,id,body);
    }

    @DeleteMapping(RESOURCE+"/{id}")
    @ResponseStatus(NO_CONTENT)
    void delete(@PathVariable String type,@PathVariable long id) {
        service.delete(type,id);
    }
}
