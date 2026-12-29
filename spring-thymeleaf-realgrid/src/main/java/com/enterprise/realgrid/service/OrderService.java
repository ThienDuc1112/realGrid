package com.enterprise.realgrid.service;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.ApiDto.Reference;
import com.enterprise.realgrid.dto.ApiDto.Result;
import com.enterprise.realgrid.dto.OrderDto.Detail;
import com.enterprise.realgrid.dto.OrderDto.Input;
import com.enterprise.realgrid.dto.OrderDto.Item;
import com.enterprise.realgrid.dto.OrderDto.Line;
import com.enterprise.realgrid.dto.OrderDto.Status;
import com.enterprise.realgrid.dto.OrderDto.Summary;
import com.enterprise.realgrid.mapper.CustomerMapper;
import com.enterprise.realgrid.mapper.OrderMapper;
import com.enterprise.realgrid.mapper.OrderMapper.ItemRecord;
import com.enterprise.realgrid.mapper.OrderMapper.OrderRecord;
import com.enterprise.realgrid.mapper.ProductMapper;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderService {
    private final OrderMapper orders;
    private final ProductMapper products;
    private final CustomerMapper customers;

    private Summary lookup(long id) {
        Summary order = orders.findOrderById(id);
        if (order == null) throw new NoSuchElementException();
        return order;
    }

    public Result<Reference> customers(String text, PageQuery paging) {
        String kw = text.strip();
        return Result.of(orders.searchCustomers(kw, paging.getSize()), orders.countCustomers(kw), paging);
    }

    public Result<Summary> list(String status, String keyword, PageQuery paging) {
        String kw = keyword.strip();
        return Result.of(orders.search(status, kw, paging), orders.count(status, kw), paging);
    }

    public Detail detail(long id) {
        return new Detail(lookup(id), orders.findLinesByOrderId(id));
    }

    private void validateTransition(String currentStatus, Status next) {
        Status current = Status.valueOf(currentStatus);
        boolean allowed = switch (current) {
            case PENDING -> next == Status.PENDING || next == Status.SHIPPED || next == Status.CANCELLED;
            case SHIPPED -> next == Status.SHIPPED || next == Status.COMPLETED;
            default -> false;
        };
        if (!allowed) {
            throw new IllegalArgumentException("Không thể chuyển trạng thái đơn hàng từ " + current + " sang " + next);
        }
    }

    private void calculate(OrderRecord order, List<ItemRecord> items) {
        if (items.isEmpty() || items.size() > 200) {
            throw new IllegalArgumentException("Đơn hàng phải có từ 1 đến 200 dòng sản phẩm");
        }
        BigDecimal total = items.stream()
            .map(line -> line.getUnitPrice().multiply(BigDecimal.valueOf(line.getQuantity())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal net = total.subtract(order.getDiscount());
        if (net.signum() < 0 || total.precision() - total.scale() > 17) {
            throw new IllegalArgumentException("Tiền giảm giá vượt quá tổng tiền hàng");
        }
        BigDecimal tax = net.movePointLeft(1).setScale(2, RoundingMode.HALF_UP);
        if (net.add(tax).precision() > 19) {
            throw new IllegalArgumentException("Tổng tiền vượt giới hạn cho phép");
        }
        order.setTotalAmount(total);
        order.setTax(tax);
        order.setFinalAmount(net.add(tax));
    }

    private ItemRecord toRecord(Long orderId, Item input) {
        if (products.findById(input.getProductId()) == null) throw new NoSuchElementException();
        var item = new ItemRecord();
        item.setId(input.getItemId());
        item.setSalesOrderId(orderId);
        item.setProductId(input.getProductId());
        item.setQuantity(input.getQuantity());
        item.setUnitPrice(input.getUnitPrice());
        return item;
    }

    @Transactional
    public Detail save(Long id, Input input) {
        if (customers.findById(input.getCustomerId()) == null) throw new NoSuchElementException();

        Map<Long, Line> previous = new HashMap<>();
        if (id == null) {
            if (input.getOrderStatus() != Status.PENDING) {
                throw new IllegalArgumentException("Đơn hàng mới phải ở trạng thái PENDING");
            }
        } else {
            Summary existing = lookup(id);
            validateTransition(existing.getOrderStatus(), input.getOrderStatus());
            orders.findLinesByOrderId(id).forEach(l -> previous.put(l.getItemId(), l));
        }

        List<ItemRecord> next = new ArrayList<>();
        for (Item item : input.getItems()) {
            if (item.getItemId() != null && previous.remove(item.getItemId()) == null) {
                throw new IllegalArgumentException("Dòng sản phẩm không tồn tại trong đơn");
            }
            next.add(toRecord(id, item));
        }

        var order = new OrderRecord();
        order.setId(id);
        order.setCustomerId(input.getCustomerId());
        order.setOrderNumber(input.getOrderNumber().strip());
        order.setOrderDate(input.getOrderDate());
        order.setDiscount(input.getDiscount());
        order.setPaymentStatus(input.getPaymentStatus().name());
        order.setOrderStatus(input.getOrderStatus().name());
        calculate(order, next);

        if (id == null) {
            orders.insertOrder(order);
        } else {
            orders.updateOrder(order);
            for (Long removedId : previous.keySet()) {
                orders.deleteItemById(removedId);
            }
        }

        for (ItemRecord line : next) {
            line.setSalesOrderId(order.getId());
            if (line.getId() == null) {
                orders.insertItem(line);
            } else {
                orders.updateItem(line);
            }
        }
        return detail(order.getId());
    }

    @Transactional
    public Detail changeLine(long orderId, Long itemId, Item input) {
        Summary existing = lookup(orderId);
        validateTransition(existing.getOrderStatus(), Status.valueOf(existing.getOrderStatus()));

        List<Line> currentLines = orders.findLinesByOrderId(orderId);
        List<ItemRecord> working = new ArrayList<>();
        for (Line l : currentLines) {
            var r = new ItemRecord();
            r.setId(l.getItemId());
            r.setSalesOrderId(orderId);
            r.setProductId(l.getProductId());
            r.setQuantity(l.getQuantity());
            r.setUnitPrice(l.getUnitPrice());
            working.add(r);
        }

        if (input == null) {
            boolean removed = working.removeIf(i -> i.getId().equals(itemId));
            if (!removed) throw new NoSuchElementException();
            orders.deleteItemById(itemId);
        } else {
            if (input.getItemId() != null && !input.getItemId().equals(itemId)) {
                throw new IllegalArgumentException("Mã dòng không khớp");
            }
            ItemRecord updated = toRecord(orderId, new Item(itemId, input.getProductId(), input.getQuantity(), input.getUnitPrice()));
            if (itemId == null) {
                orders.insertItem(updated);
                working.add(updated);
            } else {
                boolean replaced = false;
                for (int i = 0; i < working.size(); i++) {
                    if (working.get(i).getId().equals(itemId)) {
                        working.set(i, updated);
                        replaced = true;
                        break;
                    }
                }
                if (!replaced) throw new NoSuchElementException();
                orders.updateItem(updated);
            }
        }

        var order = new OrderRecord();
        order.setId(existing.getOrderId());
        order.setOrderNumber(existing.getOrderNumber());
        order.setCustomerId(existing.getCustomerId());
        order.setOrderDate(existing.getOrderDate());
        order.setDiscount(existing.getDiscount());
        order.setPaymentStatus(existing.getPaymentStatus());
        order.setOrderStatus(existing.getOrderStatus());
        calculate(order, working);
        orders.updateOrder(order);
        return detail(orderId);
    }

    @Transactional
    public void delete(long id) {
        Summary order = lookup(id);
        if (!"PENDING".equals(order.getOrderStatus())) {
            throw new IllegalArgumentException("Chỉ có thể xóa đơn hàng ở trạng thái PENDING");
        }
        orders.deleteItemsByOrderId(id);
        orders.deleteOrderById(id);
    }
}
