package com.scp.scpapi.config.cloud;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.scp.scpapi.projetos.arquivos.ArquivosModelo;
import com.scp.scpapi.projetos.arquivos.ETipoArquivo;

public interface ArquivosRepository extends JpaRepository<ArquivosModelo, Long> {

    Optional<ArquivosModelo> findByProjetoIdAndTipo(Long projetoId, ETipoArquivo tipo);

    List<ArquivosModelo> findAllByProjetoIdAndTipo(Long projetoId, ETipoArquivo tipo);
}