package com.scp.scpapi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@SpringBootApplication()
@ConfigurationPropertiesScan
@EnableScheduling
public class ScpapiApplication {

	public static void main(String[] args) {
		SpringApplication.run(ScpapiApplication.class, args);
	}

	@GetMapping(value = "/")
	public String teste() {
		return "SCPAPI WORKS!";
	}

}