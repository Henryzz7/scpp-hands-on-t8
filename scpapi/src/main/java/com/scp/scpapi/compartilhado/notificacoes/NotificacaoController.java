package com.scp.scpapi.compartilhado.notificacoes;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/notificacoes")
public class NotificacaoController {

    private final NotificacaoService notificacaoService;

    public NotificacaoController(NotificacaoService notificacaoService) {
        this.notificacaoService = notificacaoService;
    }

    // Endpoint geral para teste/manual: envia STOMP para user/queue/notifs
    @PostMapping("/{usuarioId}")
    public ResponseEntity<Void> enviarGenerica(@PathVariable Long usuarioId, @RequestBody NotificacaoEnvioRequest request) {
        notificacaoService.enviarGenerica(usuarioId, request.titulo(), request.texto());
        return ResponseEntity.accepted().build();
    }

    // Listar notificações

    @GetMapping("/{usuarioId}")
    public ResponseEntity<List<NotificacaoDto>> listar(
        @PathVariable Long usuarioId,
        @RequestParam(defaultValue = "UNREAD") NotificacaoStatus status
    ) {
        var lista = notificacaoService.listarPorStatus(usuarioId, status)
            .stream()
            .map(NotificacaoDto::fromModel)
            .toList();
        return ResponseEntity.ok(lista);
    }

    // Marca a notificação como lida
    @PatchMapping("/{usuarioId}/{notificacaoId}/ler")
    public ResponseEntity<NotificacaoDto> marcarComoLida(
        @PathVariable Long usuarioId,
        @PathVariable Long notificacaoId
    ) {
        var notificacao = notificacaoService.marcarComoLida(notificacaoId, usuarioId);
        return ResponseEntity.ok(NotificacaoDto.fromModel(notificacao));
    }
}
