package com.scp.scpapi.compartilhado.notificacoes;

import java.time.LocalDateTime;

public record NotificacaoDto(
    Long id,
    Long userId,
    String titulo,
    String texto,
    NotificacaoStatus status,
    LocalDateTime criadoEm
) {
    public static NotificacaoDto fromModel(Notificacao notificacao) {
        return new NotificacaoDto(
            notificacao.getId(),
            notificacao.getUsuario().getId(),
            notificacao.getTitulo(),
            notificacao.getTexto(),
            notificacao.getStatus(),
            notificacao.getCriadoEm()
        );
    }
}
