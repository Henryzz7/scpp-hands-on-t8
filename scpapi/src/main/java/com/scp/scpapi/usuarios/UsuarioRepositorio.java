package com.scp.scpapi.usuarios;

// import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.scp.scpapi.usuarios.enums.EStatus;
import com.scp.scpapi.usuarios.enums.ETipoUsuario;

import org.springframework.stereotype.Repository;

@Repository
public interface UsuarioRepositorio extends JpaRepository<UsuarioModelo, Long> {


        @Override
        @EntityGraph(attributePaths = { "matricula", "titulacao", "brasileiro", "estrangeiro" })
        Optional<UsuarioModelo> findById(Long id);
        @Query("""
                        SELECT u FROM UsuarioModelo u
                        WHERE :termoBusca IS NULL
                        OR u.nome LIKE %:termoBusca%
                        OR u.idPublico LIKE %:termoBusca%
                        """)
        @EntityGraph(attributePaths = { "matricula", "titulacao", "brasileiro", "estrangeiro" })
        Page<UsuarioModelo> consultar(String termoBusca, Pageable paginacao);

        @Query("""
                        SELECT u FROM UsuarioModelo u
                        WHERE LOWER(u.email) = LOWER(:email)
                        """)
        @EntityGraph(attributePaths = { "matricula", "titulacao", "brasileiro", "estrangeiro" })
        UsuarioModelo consultarPorEmail(String email);

        @Query("""
                        SELECT u FROM UsuarioModelo u
                        JOIN u.brasileiro b
                        WHERE b.cpf = :cpf
                        """)
        @EntityGraph(attributePaths = { "matricula", "titulacao", "brasileiro", "estrangeiro" })
        UsuarioModelo consultarPorCpf(String cpf);

        @Query("""
                        SELECT u FROM UsuarioModelo u
                        WHERE u.idPublico =:idPublico
                        """)
        @EntityGraph(attributePaths = { "matricula", "titulacao", "brasileiro", "estrangeiro" })
        UsuarioModelo consultarPorIdPulico(String idPublico);

        @Query("""
                        SELECT i FROM UsuarioModelo i
                        WHERE i.id =:id
                        """)
                        
        @EntityGraph(attributePaths = { "matricula", "titulacao", "brasileiro", "estrangeiro" })
        UsuarioModelo consultarPorId(Long id);

        @Query("""
            SELECT u FROM UsuarioModelo u
            WHERE u.status = :status
            """)
        Page<UsuarioModelo> consultarPorStatus(EStatus status, Pageable paginacao);

        @Query("""
                SELECT t FROM UsuarioModelo t
                WHERE t.tipo = :tipo AND t.status = "ATIVO"
                """)
        List<UsuarioModelo> consultarPorTipo(ETipoUsuario tipo);
}
