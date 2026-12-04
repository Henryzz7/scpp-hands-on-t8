package com.scp.scpapi.projetos;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ProjetoRepositorio extends JpaRepository<ProjetoModelo, Long> {

    @Query("SELECT p FROM ProjetoModelo p WHERE p.titulo LIKE %:termoBusca%")
    @EntityGraph(attributePaths = { 
        "ods", 
        "membros", 
        "arquivos",
        "comFinanciamento", 
        "comFinanciamento.palavrasChave", 
        "semFinanciamento", 
        "semFinanciamento.palavrasChave" 
    })
    List<ProjetoModelo> consultar(@Param("termoBusca") String termoBusca);

    @Query("SELECT p FROM ProjetoModelo p JOIN p.membros m WHERE m.usuario.id = :usuarioId")
    Page<ProjetoModelo> buscarPorMembro(@Param("usuarioId") Long usuarioId, Pageable pageable);

    @Query("SELECT p FROM ProjetoModelo p WHERE p.statusRascunho = 'RASCUNHO' AND p.coordenadorId = :usuarioId")
    @EntityGraph(attributePaths = { 
        "ods", 
        "membros", 
        "arquivos",
        "comFinanciamento", 
        "comFinanciamento.palavrasChave", 
        "semFinanciamento", 
        "semFinanciamento.palavrasChave" 
    })
    List<ProjetoModelo> buscarRascunhosPorUsuario(@Param("usuarioId") Long usuarioId);

    @Query("SELECT p FROM ProjetoModelo p WHERE p.id = :id")
    @EntityGraph(attributePaths = { 
        "ods", 
        "membros", 
        "arquivos",
        "comFinanciamento", 
        "comFinanciamento.palavrasChave", 
        "semFinanciamento", 
        "semFinanciamento.palavrasChave" 
    })
    Optional<ProjetoModelo> findByIdWithRelations(@Param("id") Long id);
}
