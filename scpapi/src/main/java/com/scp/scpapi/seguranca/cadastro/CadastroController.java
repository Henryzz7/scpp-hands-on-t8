package com.scp.scpapi.seguranca.cadastro;

import org.springdoc.core.annotations.ParameterObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.scp.scpapi.usuarios.UsuarioModelo;
import com.scp.scpapi.usuarios.dto.UsuarioDto;
import com.scp.scpapi.usuarios.enums.EStatus;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;

@RestController
@AllArgsConstructor
@RequestMapping("/cadastro")
@Tag(name = "Cadastro", description = "Endpoints para enviar, aprovar e reprovar cadastros de usuários")
public class CadastroController {

    private final CadastroPendenteService cadastroPendenteService;

    @PostMapping("/enviar")
    @Operation(
        summary = "Envia o cadastro para os gestores",
        description = "O método vai enviar a solicitação de cadastro para que os gestores aprovem ou reprovem. Ainda assim, o usuário permanece no banco de dados, mas como inativo.")
    @ApiResponses(value = {
      @ApiResponse(responseCode = "201", description = "Cadastro enviado com sucesso")
    })
    public ResponseEntity<UsuarioModelo> enviarCadastro(@Valid @RequestBody UsuarioDto usuario) throws Exception {
        var salvo = cadastroPendenteService.solicitarCadastro(usuario);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PutMapping("/aprovar/{id}")
    @Operation(
        summary = "Aprovar cadastro",
        description = "Esse método vai aprovar os usuários cadastrados, através do ID. Simultaneamente, envia um email para o usuário confirmando a aprovação do cadastro.")
    @ApiResponses(value = {
      @ApiResponse(responseCode = "200", description = "Cadastro aprovado com sucesso")
    })
    public ResponseEntity<Void> aprovar(
        @PathVariable Long id, @Value("${app.application.url:http://localhost:4200}") String urlApp) {
        cadastroPendenteService.aprovarCadastro(id, "https://webacademy-scppapp.srv750236.hstgr.cloud/login");
        return ResponseEntity.ok().build();
    }

    @PutMapping("/reprovar/{id}")
        @Operation(
        summary = "Reprovar cadastro",
        description = "Esse método vai reprovar os usuários cadastrados, através do ID. Simultaneamente, envia um email para o usuário confirmando a reprovação do cadastro, junto com a possível motivação que será enviada pelo gestor do sistema.")
        @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Cadastro reprovado com sucesso")
        })
    public ResponseEntity<Void> reprovar(
        @PathVariable Long id,
        @RequestBody(required = false) DecisaoCadastroRequest decisao,
        @Value("${app.application.url:http://localhost:4200}") String urlApp) {
        var motivo = decisao != null ? decisao.motivo() : null;
        cadastroPendenteService.reprovarCadastro(id, motivo, "https://webacademy-scppapp.srv750236.hstgr.cloud/login");
        return ResponseEntity.ok().build();
    }

    @GetMapping("/pendentes")
    @Operation(
        summary = "Consultar usuários pendentes.",
        description = "O método retorna todos os usuários que se cadastraram e estão com o status 'PENDENTE'.")
    @ApiResponses(value = {
      @ApiResponse(responseCode = "200", description = "Consulta realizada com sucesso")
    })
    public ResponseEntity<Page<UsuarioDto>> consultarPendentes(
        @RequestParam(defaultValue = "PENDENTE") EStatus status,
        @RequestParam(defaultValue = "false") boolean unpaged,
        @ParameterObject Pageable paginacao
    ) {
        if (unpaged) {
            paginacao = Pageable.unpaged();
        }
        var dtos = cadastroPendenteService.consultar(status, paginacao);
        return ResponseEntity.ok(dtos);
    }
    
}
