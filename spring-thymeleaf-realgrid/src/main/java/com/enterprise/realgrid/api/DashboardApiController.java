package com.enterprise.realgrid.api;

import com.enterprise.realgrid.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class DashboardApiController {
    private final DashboardService dashboard;

    @GetMapping("/api/dashboard")
    public DashboardService.Summary summary() {
        return dashboard.summary();
    }
}
