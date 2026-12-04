package com.scp.scpapi.usuarios.subclasses.email;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequiredArgsConstructor
@RequestMapping("/email")
@Tag(name = "Email", description = "Endpoint para enviar email")
public class EmailController {

    private final EmailService servico;

    @PostMapping("/enviar")
    @Operation(
        summary = "Enviar e-mail",
        description = "Esse método é geral, pode ser usado para enviar email pra qualquer usuário."
    )
    @ApiResponses(value = {
      @ApiResponse(responseCode = "200", description = "Email enviado com sucesso")
    })
    public ResponseEntity<EmailDto> enviarEmail(@Valid @RequestBody EmailDto email) {
        servico.sendEmail(email);
        return ResponseEntity.ok(email);
        
    }
    
}
