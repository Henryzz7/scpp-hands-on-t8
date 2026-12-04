package com.scp.scpapi.config.cloud;

import java.util.HashMap;
import java.util.Map;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.cloudinary.Cloudinary;

@Configuration
@EnableConfigurationProperties(CloudinaryProperties.class)
public class CloudinaryConfig {

    @Bean
    public Cloudinary cloudinary(CloudinaryProperties props) {
        Map<String, String> config = new HashMap<>();
        config.put("cloud_name", props.cloudname());
        config.put("api_key", props.apiKey());
        config.put("api_secret", props.apiSecret());
        config.put("secure", "true");
        return new Cloudinary(config);
    }
}
