package com.enterprise.realgrid.service;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.ApiDto.Result;
import com.enterprise.realgrid.dto.StockDto.Batch;
import com.enterprise.realgrid.dto.StockDto.Change;
import com.enterprise.realgrid.dto.StockDto.Row;
import com.enterprise.realgrid.mapper.InventoryMapper;
import com.enterprise.realgrid.mapper.ProductMapper;
import com.enterprise.realgrid.mapper.ReferenceMapper;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StockService {
    private final InventoryMapper stock;
    private final ReferenceMapper references;
    private final ProductMapper products;

    public Result<Row> list(Long warehouseId, String keyword, PageQuery paging) {
        String kw = keyword.strip();
        return Result.of(stock.search(warehouseId, kw, paging), stock.count(warehouseId, kw), paging);
    }

    public Row get(long id) {
        Row row = stock.findById(id);
        if (row == null) throw new NoSuchElementException();
        return row;
    }

    @Transactional
    public Row save(Long id, Change change) {
        if (change.getInventoryId() != null && !change.getInventoryId().equals(id)) {
            throw new IllegalArgumentException("Mã tồn kho không khớp");
        }
        if (references.findById("warehouse", change.getWarehouseId()) == null) throw new NoSuchElementException();
        if (products.findById(change.getProductId()) == null) throw new NoSuchElementException();

        var row = new InventoryMapper.Record();
        row.setWarehouseId(change.getWarehouseId());
        row.setProductId(change.getProductId());
        row.setQuantity(change.getQuantity());
        row.setReservedQuantity(change.getReservedQuantity());
        row.setReorderLevel(change.getReorderLevel());
        row.setLocation(change.getLocation());
        row.setLastUpdated(Instant.now());

        if (id == null) {
            stock.insert(row);
            return get(row.getId());
        }
        get(id);
        row.setId(id);
        stock.update(row);
        return get(id);
    }

    @Transactional
    public List<Row> apply(Batch batch) {
        Set<Long> used = new HashSet<>();
        for (Long id : batch.getDeleted()) {
            if (!used.add(id)) throw new IllegalArgumentException("Trùng ID xóa trong lô");
            get(id);
            stock.deleteById(id);
        }
        List<Row> results = new ArrayList<>();
        for (Change change : batch.getChanges()) {
            if (change.getInventoryId() != null && !used.add(change.getInventoryId())) {
                throw new IllegalArgumentException("Trùng ID cập nhật trong lô");
            }
            results.add(save(change.getInventoryId(), change));
        }
        return results;
    }
}
