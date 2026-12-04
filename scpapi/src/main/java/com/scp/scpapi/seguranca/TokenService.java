package com.scp.scpapi.seguranca;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.scp.scpapi.usuarios.UsuarioModelo;

@Service
public class TokenService {
    @Value("${jwt.secret}")
    private String secret;

    public String criarToken(UsuarioModelo usuario) {
        var segredo = Algorithm.HMAC256(secret);
        // Usa CPF quando existir, senão e-mail

        var token = JWT.create()
                .withIssuer("SCP")
                .withClaim("id", usuario.getId())
                .withSubject(usuario.getIdPublico())
                .withClaim("nome", usuario.getNome())
                .withClaim("tipo", usuario.getTipo().name())
                .withClaim("email", usuario.getEmail())
                // .withClaim("dataLimiteRenovacao", LocalDate.now().toString())
                // .withExpiresAt(gerarDataExpiracao())
                .sign(segredo);
        return token;
    }

    public boolean validarToken(String token) {
        var segredo = Algorithm.HMAC256(secret);
        var tokenValidado = JWT.require(segredo)
                .withIssuer("SCP")
                .build()
                .verify(token);
        return tokenValidado != null;
    }
}