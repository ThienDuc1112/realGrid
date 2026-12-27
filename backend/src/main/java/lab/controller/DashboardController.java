package lab.controller;

import lab.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardService dashboard;

    @GetMapping("/api/dashboard")
    DashboardService.Summary dashboard() { return dashboard.summary(); }
}
