package com.enterprise.realgrid.config;

import java.util.regex.Matcher;
import java.util.regex.Pattern;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "app.realgrid")
public class RealGridProperties {
    private static final Pattern QUOTED_LICENSE = Pattern.compile("^(['\"])([^'\"\\r\\n]+)\\1\\s*;?$");

    private String license = "";
    private String defaultSkin = "realgrid-style";
    private int defaultRowHeight = 34;

    public String normalizedLicense() {
        if (license == null) return "";
        String raw = license.trim();
        Matcher matcher = QUOTED_LICENSE.matcher(raw);
        return matcher.matches() ? matcher.group(2) : raw;
    }

    public boolean isLicenseConfigured() {
        return !normalizedLicense().isEmpty();
    }
}
