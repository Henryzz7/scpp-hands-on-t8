package com.scp.scpapi.projetos.dto;

import java.util.Set; // Use Set

import jakarta.persistence.Column;

public record ComFinanciamentoDto(
        Long id,
        @Column(columnDefinition = "TEXT")
        String resumo,
        
        String agenciaFinanciadora,
        Double valorFinanciamento,
        Set<String> palavrasChave) { 
}