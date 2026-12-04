package com.scp.scpapi.config.cloud;

public record StoredDocument(
      String publicId,
      String secureUrl,
      String contentType
  ) {}