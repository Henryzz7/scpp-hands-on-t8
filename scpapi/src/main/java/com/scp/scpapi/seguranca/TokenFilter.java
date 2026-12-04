package com.scp.scpapi.seguranca;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.auth0.jwt.JWT;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class TokenFilter extends OncePerRequestFilter {
    private final TokenService tokenService;
    private final PerfilUsuarioService perfilUsuarioService;

    public TokenFilter(
            TokenService tokenService,
            PerfilUsuarioService perfilUsuarioService) {
        this.tokenService = tokenService;
        this.perfilUsuarioService = perfilUsuarioService;
    }
    
    private String recuperarToken(HttpServletRequest req) {
        var cabecalho = req.getHeader("Authorization");
        if (cabecalho == null || !cabecalho.startsWith("Bearer ")) {
            return null;
        }
        return cabecalho.replace("Bearer ", "");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        var token = recuperarToken(request);

        // if (token != null) {
        //     var tokenValidado = tokenService.validarToken(token);
        //     if (tokenValidado) {
        //         var tokenDecodificado = JWT.decode(token);
        //         String login = tokenDecodificado.getSubject();
        //         var usuario = perfilUsuarioService.loadUserByUsername(login);
        //         var loginToken = new UsernamePasswordAuthenticationToken(login, null, usuario.getAuthorities());
        //         SecurityContextHolder.getContext().setAuthentication(loginToken);
        //     }
        // }

        if (token != null && !token.isBlank()) {
            try {
                var tokenValidado = tokenService.validarToken(token);
                if (tokenValidado) {
                    var tokenDecodificado = JWT.decode(token);
                    String login = tokenDecodificado.getSubject();
                    var usuario = perfilUsuarioService.loadUserByUsername(login);
                    var loginToken = new UsernamePasswordAuthenticationToken(login, null, usuario.getAuthorities());
                    SecurityContextHolder.getContext().setAuthentication(loginToken);
                }
            } catch (Exception e) {
                // Token inválido ou usuário não encontrado; segue sem autenticar
            }
        }
        filterChain.doFilter(request, response);
    }
}