package lab.repository;

import lab.entity.SalesOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {
    interface Totals {
        Long getCustomerId();
        long getOrders();
        java.math.BigDecimal getSpent();
    }

    @org.springframework.data.jpa.repository.Query("""
        select o.customer.id as customerId, count(o) as orders, sum(o.finalAmount) as spent
        from SalesOrder o where o.orderStatus='COMPLETED' and o.customer.id in :ids group by o.customer.id
        """)
    java.util.List<Totals> totals(java.util.List<Long> ids);
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths={"customer"})
    @org.springframework.data.jpa.repository.Query("""
        select o from SalesOrder o where (:status='' or o.orderStatus=:status)
        and (locate(lower(:keyword),lower(o.customer.customerName))>0
        or locate(lower(:keyword),lower(o.orderNumber))>0)
        """)
    org.springframework.data.domain.Page<SalesOrder> search(String status,String keyword,
        org.springframework.data.domain.Pageable pageable);
}
