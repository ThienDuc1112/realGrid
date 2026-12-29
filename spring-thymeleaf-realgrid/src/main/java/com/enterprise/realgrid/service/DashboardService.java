package com.enterprise.realgrid.service;

import com.enterprise.realgrid.mapper.DashboardMapper;
import java.math.BigDecimal;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardService {
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Point {
        private String label;
        private BigDecimal amount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Summary {
        private long products;
        private long customers;
        private long orders;
        private long employees;
        private BigDecimal revenue;
        private long lowStock;
        private long pending;
        private List<Point> monthly;
        private List<Point> sales;
        private List<Point> statuses;
        private List<Point> inventory;
    }

    private final DashboardMapper dashboard;

    @Transactional(readOnly = true)
    public Summary summary() {
        BigDecimal revenue = dashboard.sumRevenue();
        return new Summary(
            dashboard.countProducts(),
            dashboard.countCustomers(),
            dashboard.countOrders(),
            dashboard.countEmployees(),
            revenue == null ? BigDecimal.ZERO : revenue,
            dashboard.countLowStockProducts(),
            dashboard.countPendingOrders(),
            dashboard.monthlyRevenue(),
            dashboard.monthlySales(),
            dashboard.orderStatuses(),
            dashboard.topWarehouses()
        );
    }
}
