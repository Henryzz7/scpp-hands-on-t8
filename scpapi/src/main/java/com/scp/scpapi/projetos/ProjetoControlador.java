package com.scp.scpapi.projetos;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.scp.scpapi.compartilhado.notificacoes.NotificacaoService;
import com.scp.scpapi.projetos.Enum.EStatusProjeto;
import com.scp.scpapi.projetos.dto.ProjetoDto;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/projetos")
@RequiredArgsConstructor
@Tag(name = "Projetos", description = "Endpoints de projetos")
public class ProjetoControlador {

    private final ProjetoServico servico;
    private final NotificacaoService notificacao;

    private ProjetoDto converterJsonParaDto(String json) throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        return mapper.readValue(json, ProjetoDto.class);
    }

    @PostMapping(value = "/criar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Cria um projeto e insere no banco de dados", description = "Cria um projeto em estado de publicado, aguardando a aprovação do centro.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Projeto criado com sucesso"),
        @ApiResponse(responseCode = "500", description = "Erro de servidor")
    })
    public ResponseEntity<Object> criar(
        @RequestPart("projeto") String projetoJson, // Recebe como String
        @RequestPart(value = "arquivoComite", required = false) MultipartFile arquivoComite,
        @RequestPart(value = "arquivoAgenciaFomento", required = false) MultipartFile arquivoAgenciaFomento,
        @RequestPart(value = "anexosExtras", required = false) List<MultipartFile> anexosExtras
    ) {
        try {
            // Converte manualmente
            ProjetoDto projeto = converterJsonParaDto(projetoJson);
            return ResponseEntity.status(HttpStatus.CREATED).body(servico.salvar(projeto, arquivoComite, arquivoAgenciaFomento, anexosExtras));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getLocalizedMessage());
        }
    }

    @PostMapping("/rascunho")
    @Operation(summary = "Salva rascunho do projeto", description = "É utilizado quando o projeto está com campos incompletos, salvando-o para ser preenchido depois.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Rascunho salvo com sucesso"),
        @ApiResponse(responseCode = "500", description = "Erro de servidor")
    })
    public ResponseEntity<Object> salvarRascunho(@RequestPart("projeto") ProjetoDto projeto,
    @RequestPart(value = "arquivoComite", required = false) MultipartFile arquivoComite,
    @RequestPart(value = "arquivoAgenciaFomento", required = false) MultipartFile arquivoAgenciaFomento,
    @RequestPart(value = "anexosExtras", required = false) List<MultipartFile> anexosExtras) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(servico.salvarRascunho(projeto, arquivoComite, arquivoAgenciaFomento, anexosExtras).getId());
        } catch (IllegalStateException | IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", e.getLocalizedMessage()));
        }
    }

    @GetMapping("/consultar")
    @Operation(summary = "Consulta todos os projetos ou com termo de busca", description = "Consulta todos os projetos da aplicação ou aqueles que tem o mesmo titulo que o termo busca passado como parâmetro.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Consulta realizada com sucesso")
    })
    public ResponseEntity<List<ProjetoDto>> consultar(@RequestParam(defaultValue = "") String termoBusca) {
        return ResponseEntity.ok(servico.consultar(termoBusca));
    }

    @GetMapping("/usuario/{usuarioId}")
    @Operation(summary = "Consulta se o usuário participa do projeto", description = "Faz uma consulta através do ID do usuário, verificando se ele participa do projeto.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuários consultados com sucesso")
    })
    public ResponseEntity<Page<Map<String, Object>>> consultarPorUsuario(@PathVariable Long usuarioId, Pageable pageable) {
        return ResponseEntity.ok(servico.consultarPorUsuario(usuarioId, pageable));
    }

    @GetMapping("/rascunhos/usuario/{usuarioId}")
    public ResponseEntity<List<ProjetoDto>> consultarRascunhos(@PathVariable Long usuarioId) {
        return ResponseEntity.ok(servico.consultarRascunhos(usuarioId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consulta projeto por ID", description = "Consulta e retorna o projeto específico através do ID.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário encontrado"),
        @ApiResponse(responseCode = "404", description = "Usuário não encontrado")
    })
    public ResponseEntity<ProjetoDto> consultarId(@PathVariable Long id) {
        ProjetoDto projeto = servico.consultarId(id);
        if (projeto != null) {
            return ResponseEntity.ok(projeto);
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping(value = "/atualizar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Atualizar projeto", description = "Atualiza as informações do projeto")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Projeto atualizado com sucesso")
    })
    public ResponseEntity<Object> atualizar(
            @RequestPart("projeto") String projetoJson,
            @RequestPart(value = "arquivoComite", required = false) MultipartFile arquivoComite,
            @RequestPart(value = "arquivoAgenciaFomento", required = false) MultipartFile arquivoAgenciaFomento,
            @RequestPart(value = "anexosExtras", required = false) List<MultipartFile> anexosExtras
    ) {
        try {
            ProjetoDto projeto = converterJsonParaDto(projetoJson);
            return ResponseEntity.ok(servico.atualizar(projeto, arquivoComite, arquivoAgenciaFomento, anexosExtras));
        } catch (IllegalStateException | IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", e.getLocalizedMessage()));
        }
    }

    @PostMapping(value = "/{id}/ata-centro", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Anexar ata de aprovação do centro", description = "Anexa (opcional) a ata de aprovação do centro de lotação ao projeto.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Ata anexada com sucesso"),
        @ApiResponse(responseCode = "400", description = "Erro ao anexar ata")
    })
    public ResponseEntity<Object> anexarAtaCentro(
            @PathVariable Long id,
            @RequestPart("arquivo") MultipartFile arquivoAta) {
        try {
            servico.anexarAtaCentro(id, arquivoAta);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PatchMapping("/{id}/avaliar")
    @Operation(summary = "Aprovar/reprovar projetos", description = "Deve passar o ID e o novo status do projeto: (APROVADO/REPROVADO). Se reprovado, o centro pode passar um feedback para o coordenador avisando o que deu errado.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Projeto aprovado/reprovado")
    })
    public ResponseEntity<Void> avaliar(
            @PathVariable Long id,
            @RequestParam EStatusProjeto status,
            @RequestParam(required = false) String feedback) {

        servico.avaliarProjeto(id, status, feedback);
        // Usa um switch que identifica o tipo de aprovação de acordo com o enum de status
        // A notificação enviada vai depender do novo status
        switch (status) {

            // Projeto na mão do programa de pós
            case AGUARDANDO_VALIDACAO_CONSELHO_CENTRO, REPROVADO_CONSELHO_PROGRAMA ->
                notificacao.enviarDecisaoProjetoPrograma(id);

            // Projeto na mão do centro de lotação
            case AGUARDANDO_VALIDACAO, REPROVADO_CONSELHO_CENTRO -> {
                notificacao.enviarDecisaoProjetoCentro(id);
                if (status == EStatusProjeto.AGUARDANDO_VALIDACAO) {
                    notificacao.enviarProjetoGestor(id);
                }
            }

            // Projeto na mão do gestor (PROPEG)
            case APROVADO, REPROVADO -> notificacao.enviarDecisaoProjetoGestor(id, feedback);

            default -> {
            }
        }

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Deletar projeto", description = "Apaga o projeto da existência, deleta, elimina, deixa de existir, fim. Use com cautela.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Projeto excluído com sucesso")
    })
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        servico.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
