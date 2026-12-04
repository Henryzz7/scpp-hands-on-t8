package com.scp.scpapi.seguranca.resetPassword;

import java.util.Optional;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.scp.scpapi.usuarios.UsuarioModelo;
import com.scp.scpapi.usuarios.UsuarioServico;
import com.scp.scpapi.usuarios.subclasses.email.EmailDto;
import com.scp.scpapi.usuarios.subclasses.email.EmailService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/recuperacao")
@Tag(name = "Recuperação de senha", description = "Endpoints para a recuperação de senha")
public class PasswordResetController {
    
    private final UsuarioServico usuarioServico;
    private final EmailService emailServico;
    private final PasswordResetService passwordServico;

    public PasswordResetController(UsuarioServico usuarioServico, EmailService emailServico,
            PasswordResetService passwordServico) {
        this.usuarioServico = usuarioServico;
        this.emailServico = emailServico;
        this.passwordServico = passwordServico;
    }

    @RequestMapping("/redefinirSenha")
    @Operation(
      summary = "Redefinir senha",
      description = "Esse método vai receber a requisição de redefinição de senha do usuário, passando o email como parâmetro, e vai enviar para o email daquele que fez a requisição um link com um token gerado automáticamente."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Email com token enviado")
    })
    public ResponseEntity<Void> resetPassword(HttpServletRequest request, 
  @RequestParam("email") String email) throws Exception{

    UsuarioModelo usuario = usuarioServico.consultarPorEmail(email);
    if (usuario == null) {
        throw new Exception("Email não encontrado");
    }
    //Gera um token que fará parte do link para acessar a redefinição de senha
    String token = UUID.randomUUID().toString();
    passwordServico.createPasswordResetTokenForUser(usuario, token);

    EmailDto mensagem = new EmailDto();

    mensagem.setAssunto("Redefinição de senha");
    mensagem.setDestinatario(email);
    mensagem.setNomeRemetente("PROPEG");
    mensagem.setRemetente("ribeiroluis789@gmail.com");
    mensagem.setTexto("Acesse o seguinte link para redefinir sua senha: https://webacademy-scppapi.srv750236.hstgr.cloud/recuperacao/redefinir-senha?token=" + token);
    emailServico.sendEmail(mensagem);

    return ResponseEntity.ok().build();
  }

  @GetMapping("/redefinirSenha/validarToken")
  @Operation(
    summary = "Validação do token",
    description = "Aqui o token passado por meio do link é validado e o usuário pode acessar a tela de redefinir senha."
  )
  @ApiResponses(value = {
      @ApiResponse(responseCode = "200", description = "Token validado com sucesso")
  })
  public ResponseEntity<Void> validarToken(@RequestParam("token") String token) {
    String resultado = passwordServico.validatePasswordResetToken(token);
    if (resultado != null) {
      return ResponseEntity.badRequest().build();
    }
    return ResponseEntity.ok().build();
  }

  @PostMapping("/redefinirSenha/salvarSenha")
  @Operation(
    summary = "Salvar senha",
    description = "Nesse endpoint o usuário vai passar a nova senha que deverá substituir a antiga, o token será apagado após a utilização."
  )
  @ApiResponses(value = {
      @ApiResponse(responseCode = "200", description = "Senha atualizada com sucesso"),
      @ApiResponse(responseCode = "400", description = "Token invalido ou expirado / usuário sem token")
  })
  public ResponseEntity<GenericResponse> savePassword(@Valid @RequestBody PasswordDto passwordDto) {

      String resultado = passwordServico.validatePasswordResetToken(passwordDto.getToken());
    if (resultado != null) {
      return ResponseEntity.badRequest().body(new GenericResponse("Token inválido ou expirado", resultado));
    }

    Optional<UsuarioModelo> usuario = passwordServico.getUserByPasswordResetToken(passwordDto.getToken());
    if (usuario.isEmpty()) {
      return ResponseEntity.badRequest().body(new GenericResponse("Usuário não encontrado para o token", "userNotFound"));
    }

    passwordServico.changeUserPassword(usuario.get(), passwordDto.getSenhaNova());
    passwordServico.deleteToken(passwordDto.getToken()); // Após a utilização, o token deve ser apagado

    return ResponseEntity.ok(new GenericResponse("Senha atualizada com sucesso"));
  }
}
