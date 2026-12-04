package com.scp.scpapi.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import com.scp.scpapi.compartilhado.notificacoes.UserHandshakeHandler;


@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic", "/queue");  // Broker for broadcast and per-user queues
        config.setUserDestinationPrefix("/user");        // Resolve convertAndSendToUser
        config.setApplicationDestinationPrefixes("/app"); // Prefix for client-to-server communication
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
            .setHandshakeHandler(new UserHandshakeHandler())
            .setAllowedOriginPatterns("*")
            .withSockJS();

        // Endpoint nativo WebSocket (sem SockJS) para evitar CORS em XHR fallback
        registry.addEndpoint("/ws-native")
            .setHandshakeHandler(new UserHandshakeHandler())
            .setAllowedOriginPatterns("*");
    }
}
