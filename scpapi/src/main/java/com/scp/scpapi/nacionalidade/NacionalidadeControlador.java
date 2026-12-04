package com.scp.scpapi.nacionalidade;

import org.apache.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.scp.scpapi.usuarios.enums.ENacionalidade;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("usuario/nacionalidade")
@RequiredArgsConstructor
public class NacionalidadeControlador {
    
    private final NacionalidadeServico service;
    
    @GetMapping("/consultar")
    public ResponseEntity<Object> consultarNacionalidade(@RequestParam ENacionalidade nacionalidade, @RequestParam Long id) {
        try {
            var registros = service.consultar(id, nacionalidade);
            return ResponseEntity.status(HttpStatus.SC_OK).body(registros);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();    
        }
    }
}
