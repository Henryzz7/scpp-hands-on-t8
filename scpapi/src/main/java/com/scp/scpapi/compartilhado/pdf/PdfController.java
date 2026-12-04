package com.scp.scpapi.compartilhado.pdf;

import java.io.IOException;
import java.util.Optional;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.scp.scpapi.projetos.ProjetoModelo;
import com.scp.scpapi.projetos.ProjetoRepositorio;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/pdf")
@RequiredArgsConstructor
@Tag(name = "PDF", description = "Controla a geração de PDFs")
public class PdfController {

    private final PdfService pdfService;
    private final ProjetoRepositorio projetoRepositorio;

    @GetMapping("/projetos/{id}")
    @Transactional(readOnly = true)
    @Operation(summary = "Gera um relatório do projeto", description = "Automaticamente gera um relatório com as informações do projeto em formato PDF, através do ID.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "PDF gerado com sucesso"),
        @ApiResponse(responseCode = "404", description = "Projeto não encontrado")
    })
    public ResponseEntity<byte[]> gerarPdfProjeto(@PathVariable Long id) throws IOException {
        Optional<ProjetoModelo> projeto = projetoRepositorio.findById(id);
        if (projeto.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        byte[] pdf = pdfService.gerarPdfProjeto(projeto.get());
        return respostaPdf(pdf, "projeto-" + projeto.get().getTitulo() + ".pdf");
    }

    // @GetMapping("/projetos/relatorio/{id}")
    // @Transactional(readOnly = true)
    // @Operation(summary = "Gera um relatório do projeto", description = "Automaticamente gera um relatório do coordenador do projeto em formato PDF, através do ID.")
    // @ApiResponses(value = {
    //     @ApiResponse(responseCode = "200", description = "PDF gerado com sucesso"),
    //     @ApiResponse(responseCode = "404", description = "Projeto não encontrado")
    // })
    // public ResponseEntity<byte[]> gerarPdfRelatorio(@PathVariable Long id, RelatorioModelo relatorio) throws IOException {
    //     Optional<ProjetoModelo> projeto = projetoRepositorio.findById(id);
    //     if (projeto.isEmpty()) {
    //         return ResponseEntity.notFound().build();
    //     }

    //     // byte[] pdf = pdfService.gerarPdfRelatorio();
    //     return respostaPdf(pdf, "projeto-" + projeto.get().getTitulo() + ".pdf");
    // }

    private ResponseEntity<byte[]> respostaPdf(byte[] conteudo, String nomeArquivo) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.inline().filename(nomeArquivo).build());
        headers.setContentLength(conteudo.length);
        return new ResponseEntity<>(conteudo, headers, HttpStatus.OK);
    }

}