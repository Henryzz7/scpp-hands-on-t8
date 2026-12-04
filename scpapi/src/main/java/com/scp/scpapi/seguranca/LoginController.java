package com.scp.scpapi.seguranca;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.scp.scpapi.usuarios.UsuarioServico;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/login")
@Tag(name = "Login", description = "Endpoints para fazer o login de usuário")
public class LoginController {
    private final AuthenticationManager authManager;
    private final UsuarioServico usuarioService;
    private final TokenService tokenService;

    public LoginController(
            AuthenticationManager authManager,
            UsuarioServico usuarioService,
            TokenService tokenService) {
        this.authManager = authManager;
        this.usuarioService = usuarioService;
        this.tokenService = tokenService;
    }

    @PostMapping("/autenticar")
    @Operation(
        summary = "Autenticação de login",
        description = "O método de autenticação deve receber as credenciais de login do usuário (Email ou CPF). Ele gera e retorna um token JWT ao autenticar as credenciais.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Login realizado com sucesso"),
        @ApiResponse(responseCode = "400", description = "Credencial de login ou senha faltando")
    })
    public ResponseEntity<String> autenticar(@RequestBody CredenciaisLogin credenciais) {
        var login = credenciais.getLogin();
        var senha = credenciais.getSenha();
        
        if (login == null || login.isBlank() || senha == null || senha.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Login e senha são obrigatórios.");
        }
        var loginToken = new UsernamePasswordAuthenticationToken(login, senha);
        var autenticacao = authManager.authenticate(loginToken);
        var principal = (PerfilUsuario) autenticacao.getPrincipal();

        // Username pode ser CPF ou e-mail; tenta CPF primeiro e depois e-mail
        var loginInformado = principal.getUsername();
        var usuarioAutenticado = usuarioService.consultarPorCpf(loginInformado);
        if (usuarioAutenticado == null) {
            usuarioAutenticado = usuarioService.consultarPorEmail(loginInformado);
        }
        var token = tokenService.criarToken(usuarioAutenticado);

        return ResponseEntity.status(HttpStatus.OK).body(token);
    }
}