package com.scp.scpapi.compartilhado.pdf;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Objects;
import java.util.Set; // IMPORTANTE: Set importado
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.Image;
import com.itextpdf.text.PageSize;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.pdf.BaseFont;
import com.itextpdf.text.pdf.ColumnText;
import com.itextpdf.text.pdf.PdfWriter;
import com.scp.scpapi.membros.Membros;
import com.scp.scpapi.projetos.ProjetoModelo;
import com.scp.scpapi.projetos.tipos_projeto.ComFinanciamento;
import com.scp.scpapi.projetos.tipos_projeto.SemFinanciamento;
import com.scp.scpapi.usuarios.UsuarioServico;

@Service
public class PdfService {

    private final UsuarioServico usuarioServico;
    public PdfService(UsuarioServico usuarioServico) {
        this.usuarioServico = usuarioServico;
    }

    // Definição de margens e constantes
    private static final float CM_TO_PT = 28.3464567f;
    private static final float MARGIN_LEFT = 3f * CM_TO_PT;
    private static final float MARGIN_RIGHT = 2f * CM_TO_PT;
    private static final float MARGIN_TOP = 3f * CM_TO_PT;
    private static final float MARGIN_BOTTOM = 2f * CM_TO_PT;
    private static final float PARAGRAPH_INDENT = 1.25f * CM_TO_PT;
    private static final float LINE_SPACING_MULTIPLIER = 1.5f;
    private static final float PARAGRAPH_SPACING_PT = 0f;
    private static final String NOT_AVAILABLE = "Nao informado";

    private static final String SYSTEM_ARIAL = "C:/Windows/Fonts/arial.ttf";
    private static final String ARIAL_RESOURCE = "/fonts/arial/arialceb.ttf";

    private static BaseFont loadArial() {
        try {
            if (Files.exists(Path.of(SYSTEM_ARIAL))) {
                var ttf = Files.readAllBytes(Path.of(SYSTEM_ARIAL));
                return BaseFont.createFont("arial.ttf", BaseFont.IDENTITY_H, BaseFont.EMBEDDED, true, ttf, null);
            }
            try (var is = PdfService.class.getResourceAsStream(ARIAL_RESOURCE)) {
                if (is == null) {
                    throw new IllegalStateException("Fonte Arial nao encontrada em " + ARIAL_RESOURCE);
                }
                var ttf = is.readAllBytes();
                return BaseFont.createFont("arial.ttf", BaseFont.IDENTITY_H, BaseFont.EMBEDDED, true, ttf, null);
            }
        } catch (IOException | DocumentException e) {
            throw new IllegalStateException("Falha ao carregar fonte Arial", e);
        }
    }

    private final BaseFont bfArial = loadArial();
    private final Font titleFont = new Font(bfArial, 16, Font.BOLD, BaseColor.BLACK);
    private final Font labelFont = new Font(bfArial, 12, Font.BOLD, BaseColor.BLACK);
    private final Font bodyFont = new Font(bfArial, 12, Font.NORMAL, BaseColor.BLACK);
    private final Font blockFont = new Font(bfArial, 11, Font.NORMAL, BaseColor.BLACK);
    private final DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private float tituloEspacamento() {
        return bodyFont.getSize() * LINE_SPACING_MULTIPLIER;
    }

    private static class AbntPageEvent extends com.itextpdf.text.pdf.PdfPageEventHelper {
        private static final int COVER_PAGE = 1;
        private final Font pageNumberFont;
        private int introductionPage = -1;

        AbntPageEvent(Font baseFont) {
            this.pageNumberFont = new Font(baseFont);
            this.pageNumberFont.setSize(10f);
        }

        void markIntroductionPage(int currentPage) {
            if (this.introductionPage == -1) {
                this.introductionPage = currentPage;
            }
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            if (introductionPage == -1) return;
            int currentPage = writer.getPageNumber();
            if (currentPage < introductionPage) return;

            int countedNumber = currentPage - COVER_PAGE;
            Phrase pagePhrase = new Phrase(String.valueOf(countedNumber), pageNumberFont);
            float x = document.right();
            float y = document.bottom() - 12f;
            ColumnText.showTextAligned(writer.getDirectContent(), Element.ALIGN_RIGHT, pagePhrase, x, y, 0);
        }
    }

    public byte[] gerarPdfProjeto(ProjetoModelo projeto) throws IOException {
        Objects.requireNonNull(projeto, "Projeto nao pode ser nulo");

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, MARGIN_LEFT, MARGIN_RIGHT, MARGIN_TOP, MARGIN_BOTTOM);
            AbntPageEvent pageEvent = new AbntPageEvent(bodyFont);
            PdfWriter writer = PdfWriter.getInstance(document, baos);
            writer.setPageEvent(pageEvent);
            document.open();

            adicionarCapa(document, projeto);
            document.newPage(); 
            adicionarSecaoDadosGerais(document, projeto);
            adicionarSecaoFinanciamento(document, projeto.getComFinanciamento(), projeto.getSemFinanciamento(), pageEvent);
            adicionarSecaoEquipe(document, projeto);
            adicionarFeedback(document, projeto.getFeedback(), pageEvent);

            document.close();
            return baos.toByteArray();
        } catch (DocumentException e) {
            throw new IllegalStateException("Falha ao gerar PDF do projeto", e);
        }
    }

    // public byte[] gerarPdfRelatorio(RelatorioModelo projeto) throws IOException {
    //     try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
    //         Document document = new Document(PageSize.A4, MARGIN_LEFT, MARGIN_RIGHT, MARGIN_TOP, MARGIN_BOTTOM);
    //         AbntPageEvent pageEvent = new AbntPageEvent(bodyFont);
    //         PdfWriter writer = PdfWriter.getInstance(document, baos);
    //         document.open();

    //         adicionarCapa(document, projeto);
    //         document.newPage();
    //         adicionarSecaoDadosGerais(document, projeto);

    //     }
    // }

    // public byte[] gerarPdfRelatorio(RelatorioModelo relatorio) throws Exception {
    //     try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
    //         Document document = new Document(PageSize.A4, MARGIN_LEFT, MARGIN_RIGHT, MARGIN_TOP, MARGIN_BOTTOM);
    //         AbntPageEvent pageEvent = new AbntPageEvent(bodyFont);
    //         PdfWriter writer = PdfWriter.getInstance(document, baos);
    //         writer.setPageEvent(pageEvent);
    //         document.open();

    //     } catch (Exception e) {
    //         System.err.println("Erro ao gerar relatório: " + e.getMessage());
    //     }
    // }

    private void adicionarImagem(Document document, String caminhoImagem, Float larguraMaxima, 
            Float alturaMaxima, int alinhamento, float espacamentoAntes, float espacamentoDepois) 
            throws DocumentException {
        try {
            Image imagem;
            if (Files.exists(Path.of(caminhoImagem))) {
                imagem = Image.getInstance(caminhoImagem);
            } else {
                String resourcePath = caminhoImagem.startsWith("/") ? caminhoImagem : "/" + caminhoImagem;
                try (var is = getClass().getResourceAsStream(resourcePath)) {
                    if (is == null) {
                        System.err.println("Aviso: Imagem não encontrada: " + caminhoImagem);
                        return;
                    }
                    imagem = Image.getInstance(is.readAllBytes());
                }
            }
            
            if (larguraMaxima != null || alturaMaxima != null) {
                float largura = larguraMaxima != null ? larguraMaxima : imagem.getWidth();
                float altura = alturaMaxima != null ? alturaMaxima : imagem.getHeight();
                imagem.scaleToFit(largura, altura);
            }
            
            imagem.setAlignment(alinhamento);
            imagem.setSpacingBefore(espacamentoAntes);
            imagem.setSpacingAfter(espacamentoDepois);
            document.add(imagem);
        } catch (IOException e) {
            System.err.println("Erro ao carregar imagem " + caminhoImagem + ": " + e.getMessage());
        }
    }

    private void adicionarCapa(Document document, ProjetoModelo projeto) throws DocumentException {
        // Tente adicionar imagem, se falhar não quebra o PDF
        adicionarImagem(document, "ufac-brasao.png", 70f, 70f, Element.ALIGN_CENTER, 0f, 15f);

        Font cabecalhoFont = new Font(titleFont);
        cabecalhoFont.setSize(14);

        Paragraph cabecalhoUniversidade = new Paragraph("UNIVERSIDADE FEDERAL DO ACRE", cabecalhoFont);
        Paragraph cabecalhoPropeg = new Paragraph("PRÓ-REITORIA DE PESQUISA E PÓS-GRADUAÇÃO - PROPEG", cabecalhoFont);

        cabecalhoUniversidade.setAlignment(Element.ALIGN_CENTER);
        cabecalhoPropeg.setAlignment(Element.ALIGN_CENTER);

        document.add(cabecalhoUniversidade);
        document.add(cabecalhoPropeg);

        adicionarTitulo(document, projeto);

        String nomeCoordenador = "Coordenador não identificado";
        try {
             if(projeto.getCoordenadorId() != null)
                nomeCoordenador = usuarioServico.consultar(projeto.getCoordenadorId()).getNome();
        } catch(Exception e) {
            // Ignora erro de busca de usuario
        }

        Paragraph coordenador = new Paragraph(nomeCoordenador, bodyFont);
        coordenador.setAlignment(Element.ALIGN_CENTER);
        coordenador.setSpacingBefore(40f);
        coordenador.setSpacingAfter(200f);
        document.add(coordenador);

        Paragraph local = new Paragraph("Rio Branco, Acre", bodyFont);
        int localYear = LocalDate.now().getYear();
        Paragraph ano = new Paragraph(String.valueOf(localYear));
        local.setAlignment(Element.ALIGN_CENTER);
        ano.setAlignment(Element.ALIGN_CENTER);
        document.add(local);
        document.add(ano);
    }

    private void adicionarTitulo(Document document, ProjetoModelo projeto) throws DocumentException {
        String titulo = projeto.getTitulo() != null ? projeto.getTitulo() : "Projeto";
        Paragraph tituloParagrafo = new Paragraph(titulo, titleFont);
        tituloParagrafo.setAlignment(Element.ALIGN_CENTER);
        tituloParagrafo.setSpacingBefore(180f);
        tituloParagrafo.setSpacingAfter(60f);
        document.add(tituloParagrafo);
    }

    private void adicionarSecaoDadosGerais(Document document, ProjetoModelo projeto) throws DocumentException {
        adicionarCabecalho(document, "1. INFORMAÇÕES GERAIS");

        String nomeCoord = "N/A";
        try {
            if(projeto.getCoordenadorId() != null)
                nomeCoord = usuarioServico.consultar(projeto.getCoordenadorId()).getNome();
        } catch(Exception e) {}

        adicionarParagrafoRotulado(document, "Título do projeto", projeto.getTitulo());
        adicionarParagrafoRotulado(document, "Coordenador(a)", nomeCoord);
        adicionarParagrafoRotulado(document, "Vigência", montarPeriodo(projeto));
        adicionarParagrafoRotulado(document, "Centro de lotação", projeto.getCentroLotacao());
        adicionarParagrafoRotulado(document, "Possui financiamento?", valorOuNao(projeto.getTipoFinanciamento()));
        adicionarParagrafoRotulado(document, "Edital", valorOuNao(projeto.getEdital()));

        if (projeto.getProjetoPai() != null && projeto.getProjetoPai().getId() != null) {
            adicionarParagrafoRotulado(document, "Projeto pai", valorOuNao(projeto.getProjetoPai().getId()));
        }

        if (projeto.getOds() != null && !projeto.getOds().isEmpty()) {
            String odsDescricoes = projeto.getOds().stream()
                    .map(ods -> ods.getTipoOds() != null ? ods.getTipoOds() : valorOuNao(ods.getId()))
                    .collect(Collectors.joining(", "));
            adicionarParagrafoRotulado(document, "ODS", odsDescricoes);
        }
    }

    private void adicionarSecaoFinanciamento(Document document, ComFinanciamento com, SemFinanciamento sem,
            AbntPageEvent pageEvent) throws DocumentException {
        adicionarCabecalho(document, "2. DETALHES DO PROJETO");

        if (com != null) {
            adicionarBlocoCitado(document, "Resumo", com.getResumo(), pageEvent);
            adicionarParagrafoPalavrasChave(document, juntarLista(com.getPalavrasChave()));
            adicionarParagrafoRotulado(document, "Agência financiadora", com.getAgenciaFinanciadora());
            adicionarParagrafoRotulado(document, "Valor do fomento", valorOuNao(com.getValorFomento()));
            // CORREÇÃO: Passando o Set corretamente
            
        }

        if (sem != null) {
            adicionarBlocoCitado(document, "Resumo", sem.getResumo(), pageEvent);
            
            // CORREÇÃO: Passando o Set corretamente
            adicionarParagrafoPalavrasChave(document, juntarLista(sem.getPalavrasChave()));
            
            adicionarBlocoCitado(document, "Introdução", sem.getIntroducao(), pageEvent);
            adicionarBlocoCitado(document, "Objetivos", sem.getObjetivos(), pageEvent);
            adicionarBlocoCitado(document, "Metodologia", sem.getMetodologia(), pageEvent);
            adicionarBlocoCitado(document, "Resultados", sem.getResultados(), pageEvent);
            adicionarBlocoCitado(document, "Parcerias", sem.getParceria(), pageEvent);
            adicionarBlocoCitado(document, "Referências", sem.getReferencia(), pageEvent);
        }
    }

    private void adicionarSecaoEquipe(Document document, ProjetoModelo projeto) throws DocumentException{
        adicionarCabecalho(document, "3. EQUIPE DE TRABALHO");

        if (projeto.getMembros() != null && !projeto.getMembros().isEmpty()) {
            for (Object membroObj : projeto.getMembros()) {
                Membros membro = (Membros) membroObj;
                
                String nomeMembro = membro.getUsuario() != null ? membro.getUsuario().getNome() : NOT_AVAILABLE;
                String cargaHoraria = membro.getCargaHoraria() != null ? membro.getCargaHoraria().toString() + " horas" : NOT_AVAILABLE;
                
                // CORREÇÃO: Usando 'getFuncao' em vez de getPerfil se a entidade usar 'funcao'
                String funcao = membro.getFuncao() != null ? membro.getFuncao().toString() : NOT_AVAILABLE;
                
                String infoMembro = "(Carga horária: " + cargaHoraria + ") | Função: " + funcao;
                adicionarParagrafoRotulado(document, nomeMembro, infoMembro);
            }
        }
    }

    private void adicionarFeedback(Document document, String feedback, AbntPageEvent pageEvent) throws DocumentException {
        if (feedback == null || feedback.isBlank()) return;
        adicionarCabecalho(document, "Feedback da avaliacao");
        adicionarBlocoCitado(document, "Feedback", feedback, pageEvent);
    }

    private void adicionarCabecalho(Document document, String titulo) throws DocumentException {
        Font cabecalhoFont = new Font(labelFont);
        cabecalhoFont.setSize(14);
        Paragraph cabecalho = new Paragraph(titulo, cabecalhoFont);
        float espacamentoTitulo = tituloEspacamento();
        cabecalho.setSpacingBefore(espacamentoTitulo);
        cabecalho.setSpacingAfter(espacamentoTitulo);
        document.add(cabecalho);
    }

    private void adicionarParagrafoRotulado(Document document, String rotulo, Object valor) throws DocumentException {
        String conteudo = valor != null && !valor.toString().isBlank() ? valor.toString() : NOT_AVAILABLE;
        Phrase phrase = new Phrase();
        phrase.add(new Phrase("• " + rotulo + ": ", labelFont));
        phrase.add(new Phrase(conteudo, bodyFont));
        Paragraph paragrafo = new Paragraph(phrase);
        paragrafo.setAlignment(Element.ALIGN_JUSTIFIED);
        paragrafo.setFirstLineIndent(PARAGRAPH_INDENT);
        paragrafo.setMultipliedLeading(LINE_SPACING_MULTIPLIER);
        paragrafo.setSpacingBefore(bodyFont.getSize() * LINE_SPACING_MULTIPLIER);
        paragrafo.setSpacingAfter(PARAGRAPH_SPACING_PT);
        document.add(paragrafo);
    }

    private void adicionarParagrafoPalavrasChave(Document document, String texto) throws DocumentException {
        if (texto == null || texto.isBlank() || NOT_AVAILABLE.equals(texto)) return;
        Phrase phrase = new Phrase();
        phrase.add(new Phrase("Palavras-chave: ", labelFont));
        phrase.add(new Phrase(texto, bodyFont));
        Paragraph paragrafo = new Paragraph(phrase);
        paragrafo.setAlignment(Element.ALIGN_JUSTIFIED);
        paragrafo.setFirstLineIndent(PARAGRAPH_INDENT);
        paragrafo.setMultipliedLeading(LINE_SPACING_MULTIPLIER);
        paragrafo.setSpacingBefore(bodyFont.getSize() * LINE_SPACING_MULTIPLIER);
        paragrafo.setSpacingAfter(PARAGRAPH_SPACING_PT);
        document.add(paragrafo);
    }

    private void adicionarBlocoCitado(Document document, String rotulo, String texto, AbntPageEvent pageEvent) throws DocumentException {
        if (texto == null || texto.isBlank()) return;
        Paragraph rotuloParagrafo = new Paragraph(rotulo, labelFont);
        float espacamentoTitulo = tituloEspacamento();
        rotuloParagrafo.setSpacingBefore(espacamentoTitulo);
        rotuloParagrafo.setSpacingAfter(espacamentoTitulo);
        document.add(rotuloParagrafo);

        if ("Introdução".equalsIgnoreCase(rotulo)) {
            pageEvent.markIntroductionPage(document.getPageNumber());
        }

        Paragraph bloco = new Paragraph(texto, blockFont);
        bloco.setAlignment(Element.ALIGN_JUSTIFIED);
        bloco.setFirstLineIndent(PARAGRAPH_INDENT);
        bloco.setMultipliedLeading(LINE_SPACING_MULTIPLIER);
        bloco.setSpacingBefore(PARAGRAPH_SPACING_PT);
        bloco.setSpacingAfter(PARAGRAPH_SPACING_PT);
        document.add(bloco);
    }

    private String montarPeriodo(ProjetoModelo projeto) {
        String inicio = projeto.getDataInicio() != null ? projeto.getDataInicio().format(dateFormatter) : null;
        String fim = projeto.getDataFim() != null ? projeto.getDataFim().format(dateFormatter) : null;
        if (inicio == null && fim == null) return NOT_AVAILABLE;
        if (inicio != null && fim != null) return inicio + " até " + fim;
        return inicio != null ? "A partir de " + inicio : "Até " + fim;
    }

    // CORREÇÃO CRÍTICA: Aceita Set<String>
    private String juntarLista(Set<String> valores) {
        if (valores == null || valores.isEmpty()) return NOT_AVAILABLE;
        return valores.stream()
                .filter(v -> v != null && !v.isBlank())
                .collect(Collectors.joining(", "));
    }

    private String valorOuNao(Object valor) {
        return valor != null ? valor.toString() : NOT_AVAILABLE;
    }
}