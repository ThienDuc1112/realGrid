package com.enterprise.realgrid.mapper;

import com.enterprise.realgrid.service.DashboardService.Point;
import java.math.BigDecimal;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface DashboardMapper {
    long countProducts();
    long countCustomers();
    long countOrders();
    long countEmployees();
    BigDecimal sumRevenue();
    long countLowStockProducts();
    long countPendingOrders();
    List<Point> monthlyRevenue();
    List<Point> monthlySales();
    List<Point> orderStatuses();
    List<Point> topWarehouses();
}
