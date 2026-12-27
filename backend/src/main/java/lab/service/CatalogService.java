package lab.service;

import java.util.*;
import java.util.function.Supplier;
import java.util.stream.Collectors;
import lab.entity.*;
import lab.dto.Api.*;
import lab.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly=true)
public class CatalogService {
    private final CategoryRepository categories;
    private final WarehouseRepository warehouses;
    private final DepartmentRepository departments;
    private final ProductRepository products;
    private final BrandRepository brands;
    private final InventoryRepository inventory;

    private ReferenceRepository<? extends NamedRecord> repo(String type) {
        return switch(type) {
            case "categories" -> categories;
            case "brands" -> brands;
            case "warehouses" -> warehouses;
            case "departments" -> departments;
            default -> throw new NoSuchElementException();
        };
    }

    public Result<Reference> list(String type, String keyword, Pageable page) {
        return Result.of(repo(type).findByNameContainingIgnoreCase(keyword.trim(),page).map(this::dto));
    }

    private Reference dto(NamedRecord row) {
        return new Reference(row.getId(),row.getName());
    }

    public Reference get(String type,long id) {
        return dto(repo(type).findById(id).orElseThrow());
    }

    @Transactional
    public Reference save(String type, Long id, Name body) {
        return switch(type) {
            case "categories" -> persist(categories, Category::new, id, body);
            case "departments" -> persist(departments, Department::new, id, body);
            case "warehouses" -> persist(warehouses, Warehouse::new, id, body);
            default -> throw new NoSuchElementException();
        };
    }

    private <T extends NamedRecord> Reference persist(ReferenceRepository<T> repo,
            Supplier<T> factory, Long id, Name body) {
        T row = id==null ? factory.get() : repo.findById(id).orElseThrow();
        row.setName(body.name().trim());
        return dto(repo.saveAndFlush(row));
    }

    @Transactional
    public void delete(String type,long id) {
        get(type,id);
        repo(type).deleteById(id);
        repo(type).flush();
    }

    @Transactional
    public List<ProductRow> importProducts(List<ProductInput> inputs) {
        return inputs.stream().map(input -> saveProduct(null,input)).toList();
    }

    public Result<ProductRow> products(String keyword,String category, boolean lowStock, Pageable page) {
        var rows = products.search(keyword.trim(), category.trim(), lowStock, page);
        var totals = inventory.totals(rows.map(Product::getId).getContent()).stream()
            .collect(Collectors.toMap(InventoryRepository.Total::getProductId, InventoryRepository.Total::getStock));
        return Result.of(rows.map(p -> productRow(p,totals.getOrDefault(p.getId(),0L))));
    }

    private ProductRow productRow(Product p, long stock) {
        return new ProductRow(p.getId(), p.getSku(), p.getProductName(), p.getCategory().getId(),
            p.getBrand().getId(), p.getCategory().getName(), p.getBrand().getName(), p.getPrice(),
            p.getCost(), stock, p.getStatus(), p.isActive(), p.getCreatedAt(), p.getUpdatedAt());
    }

    public ProductRow product(long id) {
        Product row = products.findById(id).orElseThrow();
        long stock = inventory.totals(List.of(id)).stream().mapToLong(InventoryRepository.Total::getStock).sum();
        return productRow(row,stock);
    }

    @Transactional
    public ProductRow saveProduct(Long id, ProductInput input) {
        Product row = id == null ? new Product() : products.findById(id).orElseThrow();
        var now = java.time.Instant.now();
        if (id == null) row.setCreatedAt(now);
        row.setUpdatedAt(now);
        row.setSku(input.sku().strip().toUpperCase(Locale.ROOT));
        row.setProductName(input.productName().strip());
        row.setCategory(categories.findById(input.categoryId()).orElseThrow());
        row.setBrand(brands.findById(input.brandId()).orElseThrow());
        row.setPrice(input.price());
        row.setCost(input.cost());
        row.setActive(input.active());
        row.setStatus(input.active() ? "ACTIVE" : "DISCONTINUED");
        return product(products.saveAndFlush(row).getId());
    }

    @Transactional
    public void deleteProducts(Set<Long> ids) {
        if (products.findAllById(ids).size() != ids.size()) throw new NoSuchElementException();
        products.deleteAllByIdInBatch(ids);
    }
}
