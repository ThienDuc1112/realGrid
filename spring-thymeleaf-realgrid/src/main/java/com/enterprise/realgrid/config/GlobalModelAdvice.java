package com.enterprise.realgrid.config;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

@ControllerAdvice(annotations = Controller.class)
@RequiredArgsConstructor
public class GlobalModelAdvice {
    private final RealGridProperties realGrid;
    private final Environment env;

    @ModelAttribute("appConfig")
    public Map<String, Object> appConfig() {
        return Map.of(
            "license", realGrid.normalizedLicense(),
            "licenseConfigured", realGrid.isLicenseConfigured(),
            "defaultSkin", realGrid.getDefaultSkin(),
            "defaultRowHeight", realGrid.getDefaultRowHeight(),
            "h2ConsoleEnabled", env.acceptsProfiles(Profiles.of("local"))
                && env.getProperty("spring.h2.console.enabled", Boolean.class, false),
            "availableSkins", List.of(
                Map.of("id", "realgrid-style", "label", "Enterprise Light (Default)"),
                Map.of("id", "realgrid-white", "label", "Clean White"),
                Map.of("id", "realgrid-sky-blue", "label", "Sky Blue"),
                Map.of("id", "realgrid-galaxy-blue", "label", "Galaxy Blue"),
                Map.of("id", "realgrid-dark", "label", "Dark Mode"),
                Map.of("id", "realgrid-high-contrast", "label", "High Contrast")
            )
        );
    }

    @ModelAttribute("licenseConfigured")
    public boolean licenseConfigured() {
        return realGrid.isLicenseConfigured();
    }

    @ModelAttribute("currentPath")
    public String currentPath(HttpServletRequest request) {
        String uri = request.getRequestURI();
        return uri == null ? "/dashboard" : uri;
    }

    @ModelAttribute("seedProfile")
    public String seedProfile() {
        return env.getProperty("app.seed.profile", "MEDIUM").toUpperCase();
    }
}
