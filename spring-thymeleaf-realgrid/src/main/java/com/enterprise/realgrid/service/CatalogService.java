package com.enterprise.realgrid.service;

import com.enterprise.realgrid.dto.ApiDto.Name;
import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.ApiDto.ProductInput;
import com.enterprise.realgrid.dto.ApiDto.ProductRow;
import com.enterprise.realgrid.dto.ApiDto.Reference;
import com.enterprise.realgrid.dto.ApiDto.Result;
import com.enterprise.realgrid.mapper.ProductMapper;
import com.enterprise.realgrid.mapper.ReferenceMapper;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.NoSuchElementException;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CatalogService {
    private final ReferenceMapper references;
    private final ProductMapper products;

    private String table(String type) {
        return switch (type) {
            case "categories" -> "category";
            case "brands" -> "brand";
            case "warehouses" -> "warehouse";
            case "departments" -> "department";
            default -> throw new NoSuchElementException();
        };
    }

    public List<Reference> allReferences(String type) {
        return references.findAll(table(type), 200);
    }

    public Result<Reference> list(String type, String keyword, PageQuery page) {
        String tbl = table(type);
        String kw = keyword.trim();
        return Result.of(references.search(tbl, kw, page), references.count(tbl, kw), page);
    }

    public Reference get(String type, long id) {
        Reference row = references.findById(table(type), id);
        if (row == null) throw new NoSuchElementException();
        return row;
    }

    @Transactional
    public Reference save(String type, Long id, Name body) {
        if ("brands".equals(type)) throw new NoSuchElementException();
        String tbl = table(type);
        var param = new ReferenceMapper.NamedParam();
        param.setTable(tbl);
        param.setName(body.getName().trim());
        if (id == null) {
            references.insert(param);
            return get(type, param.getId());
        }
        get(type, id);
        param.setId(id);
        references.update(param);
        return get(type, id);
    }

    @Transactional
    public void delete(String type, long id) {
        if ("brands".equals(type)) throw new NoSuchElementException();
        get(type, id);
        references.deleteById(table(type), id);
    }

    @Transactional
    public List<ProductRow> importProducts(List<ProductInput> inputs) {
        return inputs.stream().map(input -> saveProduct(null, input)).toList();
    }

    public Result<ProductRow> products(String keyword, String category, boolean lowStock, PageQuery page) {
        String kw = keyword.trim();
        String cat = category.trim();
        return Result.of(products.search(kw, cat, lowStock, page), products.count(kw, cat, lowStock), page);
    }

    public ProductRow product(long id) {
        ProductRow row = products.findById(id);
        if (row == null) throw new NoSuchElementException();
        return row;
    }

    @Transactional
    public ProductRow saveProduct(Long id, ProductInput input) {
        if (references.findById("category", input.getCategoryId()) == null) throw new NoSuchElementException();
        if (references.findById("brand", input.getBrandId()) == null) throw new NoSuchElementException();

        Instant now = Instant.now();
        boolean active = Boolean.TRUE.equals(input.getActive());
        var row = new ProductMapper.Record();
        row.setSku(input.getSku().strip().toUpperCase(Locale.ROOT));
        row.setProductName(input.getProductName().strip());
        row.setCategoryId(input.getCategoryId());
        row.setBrandId(input.getBrandId());
        row.setPrice(input.getPrice());
        row.setCost(input.getCost());
        row.setActive(active);
        row.setStatus(active ? "ACTIVE" : "DISCONTINUED");
        row.setUpdatedAt(now);

        if (id == null) {
            row.setCreatedAt(now);
            products.insert(row);
            return product(row.getId());
        }
        product(id);
        row.setId(id);
        products.update(row);
        return product(id);
    }

    @Transactional
    public void deleteProducts(Set<Long> ids) {
        if (products.countByIds(ids) != ids.size()) throw new NoSuchElementException();
        products.deleteByIds(ids);
    }
}
