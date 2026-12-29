package com.enterprise.realgrid.api;

import static com.enterprise.realgrid.dto.ApiDto.paging;
import static org.springframework.http.HttpStatus.CREATED;
import static org.springframework.http.HttpStatus.NO_CONTENT;

import com.enterprise.realgrid.dto.ApiDto.DeleteBatch;
import com.enterprise.realgrid.dto.ApiDto.Name;
import com.enterprise.realgrid.dto.ApiDto.ProductBatch;
import com.enterprise.realgrid.dto.ApiDto.ProductInput;
import com.enterprise.realgrid.dto.ApiDto.ProductRow;
import com.enterprise.realgrid.dto.ApiDto.Reference;
import com.enterprise.realgrid.dto.ApiDto.Result;
import com.enterprise.realgrid.service.CatalogService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.Set;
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
@RequestMapping("/api")
@RequiredArgsConstructor
public class CatalogApiController {
    private static final String RESOURCE = "/{type:categories|departments|warehouses}";
    private final CatalogService service;

    @GetMapping("/products")
    public Result<ProductRow> products(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "id,asc") String sort,
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "") String category,
            @RequestParam(defaultValue = "false") boolean lowStock) {
        return service.products(keyword, category, lowStock,
            paging(page, size, sort, Map.of(
                "id", "id",
                "sku", "sku",
                "productName", "product_name",
                "price", "price",
                "cost", "cost",
                "createdAt", "created_at",
                "updatedAt", "updated_at"
            )));
    }

    @PostMapping("/products/import")
    @ResponseStatus(CREATED)
    public List<ProductRow> importBatch(@Valid @RequestBody ProductBatch body) {
        return service.importProducts(body.getRows());
    }

    @GetMapping("/products/{id}")
    public ProductRow product(@PathVariable long id) {
        return service.product(id);
    }

    @PostMapping("/products")
    @ResponseStatus(CREATED)
    public ProductRow createProduct(@Valid @RequestBody ProductInput input) {
        return service.saveProduct(null, input);
    }

    @PutMapping("/products/{id}")
    public ProductRow editProduct(@PathVariable long id, @Valid @RequestBody ProductInput input) {
        return service.saveProduct(id, input);
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(NO_CONTENT)
    public void deleteProduct(@PathVariable long id) {
        service.deleteProducts(Set.of(id));
    }

    @PostMapping("/products/bulk-delete")
    @ResponseStatus(NO_CONTENT)
    public void deleteBatch(@Valid @RequestBody DeleteBatch batch) {
        service.deleteProducts(batch.getIds());
    }

    @GetMapping("/{type:categories|departments|warehouses|brands}")
    public Result<Reference> list(
            @PathVariable String type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "id,asc") String sort,
            @RequestParam(defaultValue = "") String keyword) {
        return service.list(type, keyword, paging(page, size, sort, Map.of("id", "id", "name", "name")));
    }

    @GetMapping(RESOURCE + "/{id}")
    public Reference get(@PathVariable String type, @PathVariable long id) {
        return service.get(type, id);
    }

    @PostMapping(RESOURCE)
    @ResponseStatus(CREATED)
    public Reference create(@PathVariable String type, @Valid @RequestBody Name body) {
        return service.save(type, null, body);
    }

    @PutMapping(RESOURCE + "/{id}")
    public Reference edit(@PathVariable String type, @PathVariable long id, @Valid @RequestBody Name body) {
        return service.save(type, id, body);
    }

    @DeleteMapping(RESOURCE + "/{id}")
    @ResponseStatus(NO_CONTENT)
    public void delete(@PathVariable String type, @PathVariable long id) {
        service.delete(type, id);
    }
}
