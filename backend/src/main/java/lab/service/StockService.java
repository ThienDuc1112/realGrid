package lab.service;

import lab.dto.Api.Result;
import lab.dto.Stock.*;
import lab.entity.Inventory;
import lab.repository.*;
import java.time.Instant;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly=true)
public class StockService {
    private final InventoryRepository stock;
    private final WarehouseRepository warehouses;
    private final ProductRepository products;

    public Result<Row> list(Long warehouse, String keyword, Pageable paging) {
        return Result.of(stock.search(warehouse,keyword.strip(),paging).map(this::dto));
    }

    private Row dto(Inventory row) {
        return new Row(row.getId(),row.getWarehouse().getId(),row.getProduct().getId(),
            row.getProduct().getSku(),row.getProduct().getProductName(),row.getQuantity(),
            row.getReservedQuantity(),row.getQuantity()-row.getReservedQuantity(),row.getReorderLevel(),
            row.getLocation(),row.getLastUpdated());
    }

    public Row get(long id) {
        return dto(stock.findById(id).orElseThrow());
    }

    @Transactional
    public Row save(Long id,Change change) {
        if (change.inventoryId()!=null && !change.inventoryId().equals(id)) throw new IllegalArgumentException();
        Inventory row = id==null ? new Inventory() : stock.findById(id).orElseThrow();
        row.setWarehouse(warehouses.findById(change.warehouseId()).orElseThrow());
        row.setProduct(products.findById(change.productId()).orElseThrow());
        row.setQuantity(change.quantity());
        row.setReservedQuantity(change.reservedQuantity());
        row.setReorderLevel(change.reorderLevel());
        row.setLocation(change.location());
        row.setLastUpdated(Instant.now());
        return dto(stock.saveAndFlush(row));
    }

    @Transactional
    public List<Row> apply(Batch batch) {
        Set<Long> used = new HashSet<>();
        for (Long id : batch.deleted()) {
            if (!used.add(id)) throw new IllegalArgumentException();
            stock.delete(stock.findById(id).orElseThrow());
        }
        stock.flush();
        List<Row> results = new ArrayList<>();
        for (Change change : batch.changes()) {
            if (change.inventoryId()!=null && !used.add(change.inventoryId())) throw new IllegalArgumentException();
            results.add(save(change.inventoryId(),change));
        }
        return results;
    }
}
