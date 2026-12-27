package lab.service;

import java.util.*;
import java.math.*;
import lab.entity.*;
import lab.repository.*;
import lab.dto.Api.*;
import lab.dto.Orders.*;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly=true)
public class OrderService {
    private final SalesOrderRepository orders;
    private final OrderItemRepository lines;
    private final ProductRepository products;
    private final CustomerRepository customers;

    private SalesOrder lookup(long id) { return orders.findById(id).orElseThrow(); }

    public Result<Reference> customers(String text,Pageable paging) {
        return Result.of(customers.findByCustomerNameContainingIgnoreCaseOrCustomerCodeContainingIgnoreCase(
            text,text,paging).map(c -> new Reference(c.getId(),c.getCustomerCode()+" · "+c.getCustomerName())));
    }

    public Result<Summary> list(String status,String keyword,Pageable paging) {
        return Result.of(orders.search(status,keyword.strip(),paging).map(this::summary));
    }

    private Summary summary(SalesOrder o) {
        return new Summary(o.getId(),o.getOrderNumber(),o.getCustomer().getId(),o.getCustomer().getCustomerName(),
            o.getOrderDate(),o.getTotalAmount(),o.getDiscount(),o.getTax(),o.getFinalAmount(),o.getPaymentStatus(),o.getOrderStatus());
    }

    private Line dto(OrderItem line) {
        Product product = line.getProduct();
        return new Line(line.getId(),product.getId(),product.getSku(),product.getProductName(),line.getQuantity(),
            line.getUnitPrice(),line.getUnitPrice().multiply(BigDecimal.valueOf(line.getQuantity())));
    }

    public Detail detail(long id) {
        return new Detail(summary(lookup(id)),lines.findBySalesOrderIdOrderById(id).stream().map(this::dto).toList());
    }

    private void validateTransition(SalesOrder o,Status next) {
        Status current=Status.valueOf(o.getOrderStatus());
        boolean allowed=switch(current) {
            case PENDING -> next==Status.PENDING || next==Status.SHIPPED || next==Status.CANCELLED;
            case SHIPPED -> next==Status.SHIPPED || next==Status.COMPLETED;
            default -> false;
        };
        if (!allowed) throw new IllegalArgumentException();
    }

    private void calculate(SalesOrder order,List<OrderItem> items) {
        if (items.isEmpty() || items.size()>200) throw new IllegalArgumentException();
        BigDecimal total=items.stream().map(line -> line.getUnitPrice().multiply(BigDecimal.valueOf(line.getQuantity())))
            .reduce(BigDecimal.ZERO,BigDecimal::add);
        BigDecimal net=total.subtract(order.getDiscount());
        if (net.signum()<0 || total.precision()-total.scale()>17) throw new IllegalArgumentException();
        BigDecimal tax=net.movePointLeft(1).setScale(2,RoundingMode.HALF_UP);
        if (net.add(tax).precision()>19) throw new IllegalArgumentException();
        order.setTotalAmount(total);
        order.setTax(tax);
        order.setFinalAmount(net.add(tax));
    }

    private void populate(OrderItem line,SalesOrder order,Item input) {
        line.setProduct(products.findById(input.productId()).orElseThrow());
        line.setQuantity(input.quantity());
        line.setUnitPrice(input.unitPrice());
        line.setSalesOrder(order);
    }

    @Transactional
    public Detail save(Long id,Input input) {
        SalesOrder order=id==null ? new SalesOrder() : lookup(id);
        if (id==null && input.orderStatus()!=Status.PENDING) throw new IllegalArgumentException();
        if (id!=null) validateTransition(order,input.orderStatus());
        Map<Long,OrderItem> previous=new HashMap<>();
        if (id!=null) lines.findBySalesOrderIdOrderById(id).forEach(l -> previous.put(l.getId(),l));
        List<OrderItem> next=new ArrayList<>();
        for (Item item:input.items()) {
            OrderItem row=item.itemId()==null ? new OrderItem() : previous.remove(item.itemId());
            if (row==null) throw new IllegalArgumentException();
            populate(row,order,item);
            next.add(row);
        }
        order.setCustomer(customers.findById(input.customerId()).orElseThrow());
        order.setOrderNumber(input.orderNumber().strip());
        order.setOrderDate(input.orderDate());
        order.setDiscount(input.discount());
        order.setPaymentStatus(input.paymentStatus().name());
        order.setOrderStatus(input.orderStatus().name());
        calculate(order,next);
        orders.save(order);
        lines.deleteAll(previous.values());
        lines.saveAllAndFlush(next);
        return detail(order.getId());
    }

    @Transactional
    public Detail changeLine(long orderId,Long itemId,Item input) {
        SalesOrder order=lookup(orderId);
        validateTransition(order,Status.valueOf(order.getOrderStatus()));
        List<OrderItem> current=new ArrayList<>(lines.findBySalesOrderIdOrderById(orderId));
        OrderItem row=itemId==null ? new OrderItem() : current.stream()
            .filter(i -> i.getId().equals(itemId)).findFirst().orElseThrow();
        if (input==null) {
            current.remove(row);
            lines.delete(row);
        } else {
            if (input.itemId()!=null && !input.itemId().equals(itemId)) throw new IllegalArgumentException();
            populate(row,order,input);
            if (itemId==null) current.add(row);
            lines.save(row);
        }
        calculate(order,current);
        lines.flush();
        return detail(orderId);
    }

    @Transactional
    public void delete(long id) {
        SalesOrder order=lookup(id);
        if (!order.getOrderStatus().equals("PENDING")) throw new IllegalArgumentException();
        lines.deleteAll(lines.findBySalesOrderIdOrderById(id));
        orders.delete(order);
    }
}
