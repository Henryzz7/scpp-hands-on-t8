package com.scp.scpapi.config.cloud;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "cloudinary")
public record  CloudinaryProperties(
    String cloudname,
    String apiKey,
    String apiSecret,
    String folderBase,
    String resourceType
) {}