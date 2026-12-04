package com.scp.scpapi.usuarios;

import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.scp.scpapi.compartilhado.notificacoes.NotificacaoService;
import com.scp.scpapi.usuarios.dto.UsuarioDto;
import com.scp.scpapi.usuarios.mapper.UsuarioMapper;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;

import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/usuario")
@Tag(name = "Usuario", description = "Endpoints para gerenciar usuários")
public class UsuarioControlador {

    private final UsuarioServico servico;
    private final UsuarioMapper mapper;
    private final NotificacaoService notificacao;

    public UsuarioControlador(UsuarioServico servico, UsuarioMapper mapper, NotificacaoService notificacao) {
        this.servico = servico;
        this.mapper = mapper;
        this.notificacao = notificacao;
    }

    @PostMapping("/{id}/validar")
    @PreAuthorize("hasRole('GESTOR')")
    @Operation(
        summary = "Função do gestor para aprovar o usuário",
        description = "Aqueles que possuem o role 'GESTOR' podem aprovar o cadastro de novos usuários utilizando esse endpoint.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário validado")
    })
    public ResponseEntity<Void> validarUsuario(@PathVariable Long id) {
        servico.validarUsuario(id);
        notificacao.enviarCadastroUsuarioAprovado(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/consultar")
    @Operation(
        summary = "Obter todos os usuários ou filtrar por termo de busca (com opção de paginação)",
        description = "Obtém uma lista de todos os usuários cadastrados no sistema ou que contenham o termo de busca informado.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Consulta realizada com sucesso"),
        @ApiResponse(responseCode = "500", description = "Erro de servidor")
    })
    public ResponseEntity<Page<UsuarioDto>> consultar(
        @RequestParam(required = false) String termoBusca,
        @RequestParam(required = false) boolean unpaged,
        @ParameterObject Pageable paginacao) {
        try{
            if (unpaged) {
                paginacao = Pageable.unpaged();
            }
            var registros = servico.consultar(termoBusca, paginacao);
            var dtos = registros.map(mapper::toDto);
            return ResponseEntity.status(HttpStatus.OK).body(dtos);
        }
        catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/consultar/{id}")
    @Operation(
        summary = "Obter um usuário",
        description = "Obtém um usuário cadastrado no sistema baseado no ID informado.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário encontrado"),
        @ApiResponse(responseCode = "404", description = "Usuário não encontrado", content = @Content())
    })
    public ResponseEntity<UsuarioDto> consultar(@PathVariable Long id) {
        var registro = servico.consultar(id);
        if (registro == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        var dto = mapper.toDto(registro);
        return ResponseEntity.status(HttpStatus.OK).body(dto);
    }
    
    @GetMapping("/consultar/publico/{id}")
    @Operation(summary = "Consulta por ID público", description = "Encontra o usuário através do ID público e retorna suas informações.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário encontrado com sucesso"),
        @ApiResponse(responseCode = "404", description = "Usuário não encontrado")
    })
    public ResponseEntity<UsuarioDto> consultarIdPublico(@PathVariable String id) {
        var registro = servico.consultarPorIdPublico(id);
        if (registro == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        var dto = mapper.toDto(registro);
        return ResponseEntity.status(HttpStatus.OK).body(dto);
    }
    
    @GetMapping("/consultar/cpf/{cpf}")
    @Operation(summary = "Consultar por CPF", description = "Encontra o usuário através do CPF e retorna suas informações.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário encontrado com sucesso"),
        @ApiResponse(responseCode = "404", description = "Usuário não encontrado")
    })
    public ResponseEntity<UsuarioDto> consultarPorCpf(@PathVariable String cpf) {
        var registro = servico.consultarPorCpf(cpf);
        if (registro == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        var dto = mapper.toDto(registro);
        return ResponseEntity.status(HttpStatus.OK).body(dto);
    }

    @PostMapping("/inserir")
    @Operation(
        summary = "Inserção de usuário",
        description = "Insere um novo usuário no sistema, no entanto, não é mais utilizado.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Usuário inserido com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos")
    })
    public ResponseEntity<Object> inserir(@RequestBody UsuarioDto objeto) {
        try {
            var registro = servico.salvar(objeto);

            return ResponseEntity.status(HttpStatus.CREATED).body(registro.getId());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }

    @PutMapping("/atualizar")
    @Operation(
        summary = "Atualizar um usuário",
        description = "Atualiza um usuário cadastrado no sistema.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário atualizado com sucesso"),
        @ApiResponse(responseCode = "500", description = "Erro de servidor")
    })
    public ResponseEntity<Void> atualizar(@RequestBody UsuarioDto objeto) {
        try {
            servico.salvar(objeto);
            return ResponseEntity.noContent().build();
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/remover/{id}")
    @Operation(
        summary = "Remover um usuário",
        description = "Remove um usuário cadastrado no sistema através do ID.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário removido com sucesso"),
        @ApiResponse(responseCode = "500", description = "Erro de servidor")
    })
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        try {
            servico.remover(id);
            return ResponseEntity.noContent().build();
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
