package com.enterprise.realgrid.web;

import com.enterprise.realgrid.service.CatalogService;
import com.enterprise.realgrid.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
@RequiredArgsConstructor
public class PageController {
    private final DashboardService dashboardService;
    private final CatalogService catalogService;

    @GetMapping({"/", "/dashboard"})
    public String dashboard(Model model) {
        model.addAttribute("pageTitle", "Tổng quan điều hành");
        model.addAttribute("summary", dashboardService.summary());
        return "pages/dashboard";
    }

    @GetMapping("/products")
    public String products(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "") String category,
            @RequestParam(defaultValue = "false") boolean lowStock,
            Model model) {
        model.addAttribute("pageTitle", "Sản phẩm");
        model.addAttribute("categories", catalogService.allReferences("categories"));
        model.addAttribute("brands", catalogService.allReferences("brands"));
        model.addAttribute("initialKeyword", keyword);
        model.addAttribute("initialCategory", category);
        model.addAttribute("initialLowStock", lowStock);
        return "pages/products";
    }

    @GetMapping("/inventory")
    public String inventory(Model model) {
        model.addAttribute("pageTitle", "Kho hàng");
        model.addAttribute("warehouses", catalogService.allReferences("warehouses"));
        return "pages/inventory";
    }

    @GetMapping({"/orders", "/orders/{id}"})
    public String orders(
            @PathVariable(required = false) Long id,
            @RequestParam(defaultValue = "") String status,
            Model model) {
        model.addAttribute("pageTitle", "Đơn hàng");
        model.addAttribute("selectedOrderId", id);
        model.addAttribute("initialStatus", status);
        return "pages/orders";
    }

    @GetMapping("/customers")
    public String customers(Model model) {
        model.addAttribute("pageTitle", "Khách hàng");
        return "pages/customers";
    }

    @GetMapping("/employees")
    public String employees(Model model) {
        model.addAttribute("pageTitle", "Nhân viên");
        model.addAttribute("departments", catalogService.allReferences("departments"));
        return "pages/employees";
    }

    @GetMapping("/finance")
    public String finance(Model model) {
        model.addAttribute("pageTitle", "Tài chính");
        model.addAttribute("departments", catalogService.allReferences("departments"));
        return "pages/finance";
    }

    @GetMapping("/settings")
    public String settings(Model model) {
        model.addAttribute("pageTitle", "Cài đặt hệ thống");
        return "pages/settings";
    }
}
