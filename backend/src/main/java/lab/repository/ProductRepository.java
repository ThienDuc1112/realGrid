package lab.repository;

import lab.entity.Product;
import org.springframework.data.jpa.repository.*;

public interface ProductRepository extends JpaRepository<Product, Long> {
    @EntityGraph(attributePaths={"category","brand"})
    @Query("""
        select p from Product p where (:category='' or p.category.name=:category)
        and (:lowStock=false or exists (select i.id from Inventory i where i.product=p and i.quantity-i.reservedQuantity<=i.reorderLevel))
        and (locate(lower(:keyword),lower(p.productName))>0 or locate(lower(:keyword),lower(p.sku))>0
        or locate(lower(:keyword),lower(p.brand.name))>0)
        """)
    org.springframework.data.domain.Page<Product> search(String keyword, String category, boolean lowStock,
        org.springframework.data.domain.Pageable page);
}
