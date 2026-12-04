package com.scp.scpapi.compartilhado.notificacoes;

import java.security.Principal;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.server.ServerHttpRequest;
import org.springframework.util.StringUtils;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.support.DefaultHandshakeHandler;
import org.springframework.web.util.UriComponentsBuilder;

/**
 * Injects a stable Principal for STOMP user destinations using a userId query param.
 * Frontend must connect to /ws?userId=<id> so convertAndSendToUser delivers correctly.
 */
public class UserHandshakeHandler extends DefaultHandshakeHandler {

    @Override
    protected Principal determineUser(ServerHttpRequest request, WebSocketHandler wsHandler, Map<String, Object> attributes) {
        var params = UriComponentsBuilder.fromUri(request.getURI()).build().getQueryParams();
        var userId = params.getFirst("userId");

        if (!StringUtils.hasText(userId)) {
            userId = UUID.randomUUID().toString();
        }

        final String resolvedId = userId;
        return () -> resolvedId;
    }
}
