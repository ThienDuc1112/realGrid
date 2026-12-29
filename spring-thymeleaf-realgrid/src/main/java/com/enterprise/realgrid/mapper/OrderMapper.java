package com.enterprise.realgrid.mapper;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.ApiDto.Reference;
import com.enterprise.realgrid.dto.OrderDto.Line;
import com.enterprise.realgrid.dto.OrderDto.Summary;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import lombok.Data;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface OrderMapper {
    @Data
    class OrderRecord {
        private Long id;
        private String orderNumber;
        private Long customerId;
        private LocalDate orderDate;
        private BigDecimal totalAmount;
        private BigDecimal discount;
        private BigDecimal tax;
        private BigDecimal finalAmount;
        private String paymentStatus;
        private String orderStatus;
    }

    @Data
    class ItemRecord {
        private Long id;
        private Long salesOrderId;
        private Long productId;
        private int quantity;
        private BigDecimal unitPrice;
    }

    List<Summary> search(
        @Param("status") String status,
        @Param("keyword") String keyword,
        @Param("paging") PageQuery paging
    );

    long count(@Param("status") String status, @Param("keyword") String keyword);

    Summary findOrderById(@Param("id") long id);

    List<Line> findLinesByOrderId(@Param("orderId") long orderId);

    List<Reference> searchCustomers(@Param("keyword") String keyword, @Param("limit") int limit);

    long countCustomers(@Param("keyword") String keyword);

    int insertOrder(OrderRecord record);

    int updateOrder(OrderRecord record);

    int deleteOrderById(@Param("id") long id);

    int insertItem(ItemRecord record);

    int updateItem(ItemRecord record);

    int deleteItemById(@Param("id") long id);

    int deleteItemsByOrderId(@Param("orderId") long orderId);
}
