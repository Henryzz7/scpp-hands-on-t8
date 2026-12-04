package com.scp.scpapi.membros; // ou com.scp.scpapi.projetos.dto

public record MembrosDto(
        Long id,
        Long usuarioId,
        Double cargaHoraria, 
        Double valorBolsa,
        EFuncaoMembro perfil 
) {}