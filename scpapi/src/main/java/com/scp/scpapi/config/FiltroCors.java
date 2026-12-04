package com.scp.scpapi.config;

import java.util.Arrays;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource; // Alterado
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class FiltroCors {

    @Bean
    // Mudamos o retorno de CorsFilter para CorsConfigurationSource
    CorsConfigurationSource corsConfigurationSource() {
        var config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.asList(
                    "http://127.0.0.1:5500",
                    "http://localhost:4200",
                    "https://webacademy-scppapp.srv750236.hstgr.cloud",
                    "http://localhost:8080"));
        config.setAllowedMethods(Arrays.asList("*"));
        config.setAllowedHeaders(Arrays.asList("*"));

        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);

        return source; // Retorna a fonte de configuração, não o filtro
    }
}