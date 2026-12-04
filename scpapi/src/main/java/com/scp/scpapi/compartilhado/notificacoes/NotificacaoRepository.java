package com.scp.scpapi.compartilhado.notificacoes;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificacaoRepository extends JpaRepository<Notificacao, Long> {
    List<Notificacao> findByUsuarioIdAndStatusOrderByCriadoEmDesc(Long usuarioId, NotificacaoStatus status);

    Optional<Notificacao> findByIdAndUsuarioId(Long id, Long usuarioId);
}
