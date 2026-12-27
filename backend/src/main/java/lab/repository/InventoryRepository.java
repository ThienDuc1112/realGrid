package lab.repository;

import lab.entity.Inventory;
import org.springframework.data.jpa.repository.*;

public interface InventoryRepository extends JpaRepository<Inventory, Long> {
    @EntityGraph(attributePaths={"warehouse","product"})
    @Query("""
        select i from Inventory i where (:warehouse is null or i.warehouse.id=:warehouse)
        and (locate(lower(:keyword),lower(i.product.productName))>0 or locate(lower(:keyword),lower(i.product.sku))>0)
        """)
    org.springframework.data.domain.Page<Inventory> search(Long warehouse, String keyword,
        org.springframework.data.domain.Pageable page);
    interface Total {
        Long getProductId();
        Long getStock();
    }
    @Query("select i.product.id as productId, sum(i.quantity) as stock from Inventory i where i.product.id in :ids group by i.product.id")
    java.util.List<Total> totals(java.util.List<Long> ids);
}
