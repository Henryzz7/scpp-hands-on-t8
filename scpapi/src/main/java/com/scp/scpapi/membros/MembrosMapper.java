package com.scp.scpapi.membros;

import org.springframework.stereotype.Service;

@Service
public class MembrosMapper {
    
    public Membros toModelo(MembrosDto dto) {
        if (dto == null) return null;

        Membros modelo = new Membros();
        modelo.setId(dto.id());
        
        modelo.setCargaHoraria(dto.cargaHoraria());
        modelo.setValorBolsa(dto.valorBolsa());
        
        if (dto.perfil() != null) {
            modelo.setFuncao(dto.perfil().toString());
        }
        
        return modelo;
    }

    public MembrosDto toDto(Membros modelo) {
        if (modelo == null) return null;

        Long usuarioId = (modelo.getUsuario() != null) ? modelo.getUsuario().getId() : null;

        EFuncaoMembro perfilEnum = null;
        if (modelo.getFuncao() != null) {
            try {
                perfilEnum = EFuncaoMembro.valueOf(modelo.getFuncao());
            } catch (IllegalArgumentException e) {
                perfilEnum = null; 
            }
        }

        return new MembrosDto(
                modelo.getId(),
                usuarioId,
                modelo.getCargaHoraria(),
                modelo.getValorBolsa(),
                perfilEnum
        );
    }
}