package com.scp.scpapi.usuarios.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.scp.scpapi.usuarios.UsuarioModelo;
import com.scp.scpapi.usuarios.dto.UsuarioDto;
import com.scp.scpapi.usuarios.subclasses.BrasileiroUsuario;
import com.scp.scpapi.usuarios.subclasses.EstrangeiroUsuario;

@Mapper(componentModel = "spring")
public interface UsuarioMapper {

    @Mapping(target = "senha", ignore = true)
    UsuarioDto toDto(UsuarioModelo usuario);

    @Mapping(target = "idPublico", ignore = true)
    @Mapping(target = "titulacao", source = "titulacaoMaxima")
    UsuarioModelo toUsuarioModelo(UsuarioDto dto);

    @Mapping(target = "id", ignore = true)
    BrasileiroUsuario toBrasileiro(UsuarioDto dto);

    @Mapping(target = "id", ignore = true)
    EstrangeiroUsuario toEstrangeiro(UsuarioDto dto);
}
