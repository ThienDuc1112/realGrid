package lab.repository;

import lab.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths={"product"})
    java.util.List<OrderItem> findBySalesOrderIdOrderById(Long orderId);
}
