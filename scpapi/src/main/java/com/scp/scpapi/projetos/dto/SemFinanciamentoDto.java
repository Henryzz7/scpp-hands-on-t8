package com.scp.scpapi.projetos.dto;

import java.util.Set; // Use Set
import jakarta.persistence.Column;

public record SemFinanciamentoDto(
        Long id,
        @Column(columnDefinition = "TEXT")
        String resumo,
        @Column(columnDefinition = "TEXT")
        String introducao,
        @Column(columnDefinition = "TEXT")
        String objetivos,
        @Column(columnDefinition = "TEXT")
        String metodologia,
        @Column(columnDefinition = "TEXT")
        String resultados,
        @Column(columnDefinition = "TEXT")
        String parcerias, 
        @Column(columnDefinition = "TEXT")
        String referencias,
        Set<String> palavrasChave) { 
}