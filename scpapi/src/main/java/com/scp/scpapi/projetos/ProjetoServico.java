package com.scp.scpapi.projetos;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.scp.scpapi.config.cloud.CloudinaryService;
import com.scp.scpapi.config.cloud.StoredDocument;
import com.scp.scpapi.membros.Membros;
import com.scp.scpapi.membros.MembrosDto;
import com.scp.scpapi.ods.Ods;
import com.scp.scpapi.ods.OdsRepositorio;
import com.scp.scpapi.projetos.Enum.EFinanciamento;
import com.scp.scpapi.projetos.Enum.EStatusProjeto;
import com.scp.scpapi.projetos.Enum.ETipoProjeto;
import com.scp.scpapi.projetos.Enum.StatusRascunho;
import com.scp.scpapi.projetos.arquivos.ArquivosModelo;
import com.scp.scpapi.projetos.arquivos.ETipoArquivo;
import com.scp.scpapi.projetos.dto.ProjetoDto;
import com.scp.scpapi.projetos.tipos_projeto.ComFinanciamento;
import com.scp.scpapi.projetos.tipos_projeto.SemFinanciamento;
import com.scp.scpapi.usuarios.UsuarioModelo;
import com.scp.scpapi.usuarios.UsuarioRepositorio;
import com.scp.scpapi.usuarios.enums.ETipoUsuario;
import com.scp.scpapi.usuarios.subclasses.email.EmailDto;
import com.scp.scpapi.usuarios.subclasses.email.EmailService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjetoServico {

    private final ProjetoRepositorio repositorio;
    private final UsuarioRepositorio usuarioRepositorio;
    private final OdsRepositorio odsRepositorio;
    private final ProjetoMapper mapper;
    private final CloudinaryService cloud;
    private final EmailService emailService;
    private final EmailEnvioLogRepositorio emailEnvioLogRepositorio;

    private static HashMap<Long, ProjetoModelo> projetosAEnviarNotificação = new HashMap<Long, ProjetoModelo>();

    @Transactional
    public Long salvar(ProjetoDto dto, MultipartFile arquivoComite, MultipartFile arquivoAgenciaFomento,
            List<MultipartFile> anexosExtras) throws Exception {
        usuarioRepositorio.findById(dto.coordenadorId())
                .orElseThrow(() -> new Exception("O coordenador com id '" + dto.coordenadorId() + "' não existe"));

        if (dto.id() != null && dto.projetoPaiId() != null && dto.id().equals(dto.projetoPaiId())) {
            throw new IllegalArgumentException("Um projeto não pode ser pai dele mesmo.");
        }

        ProjetoModelo modelo = mapper.toModelo(dto);
        preencherCentroVinculadoAoPrograma(modelo, true);
        modelo.setStatusRascunho(StatusRascunho.PUBLICADO);
        if (dto.incluiPcd() == true) {
            modelo.setIncluiPcd(dto.incluiPcd());
        }

        System.out.println("\n\n" + dto + "\n\n");
        System.out.println("\n\n" + modelo + "\n\n");

        if (modelo.getId() == null) {
            // Manda pro centro ou PPG
            if (modelo.getTipo() == ETipoProjeto.INSTITUCIONAL) {
                modelo.setStatus(EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO);
            } else {
                modelo.setStatus(EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA);
            }
        }

        if (dto.projetoPaiId() != null) {
            if (!repositorio.existsById(dto.projetoPaiId())) {
                throw new RuntimeException("Projeto Pai informado não encontrado.");
            }
        }

        processarMembros(dto, modelo);
        modelo = repositorio.save(modelo); // Salva para gerar ID antes do upload

        // Processamento de Arquivos na Criação
        processarUploads(modelo, arquivoComite, arquivoAgenciaFomento, anexosExtras);

        // Persiste novamente para salvar as relações dos arquivos
        modelo = repositorio.save(modelo);

        return modelo.getId();
    }

   @Transactional
    public ProjetoModelo salvarRascunho(
            ProjetoDto dto,
            MultipartFile arquivoComite,
            MultipartFile arquivoAgenciaFomento,
            List<MultipartFile> anexosExtras
    ) {
        ProjetoModelo modelo;

        if (dto.id() != null) {
            ProjetoModelo existente = repositorio.findByIdWithRelations(dto.id())
                    .orElseThrow(() -> new RuntimeException("Projeto não encontrado"));

            EStatusProjeto statusAtual = existente.getStatus();
            boolean reprovado = statusAtual == EStatusProjeto.REPROVADO
                    || statusAtual == EStatusProjeto.REPROVADO_CONSELHO_CENTRO;

            boolean foiSubmetido = existente.getStatusRascunho() == StatusRascunho.PUBLICADO
                    || (existente.getStatusRascunho() == null && statusAtual != null);

            if (foiSubmetido && !reprovado) {
                throw new IllegalStateException(
                        "Projeto já submetido. Só é possível editar após reprovação.");
            }

            modelo = existente;
        } else {
            modelo = new ProjetoModelo();
        }

        aplicarCamposRascunho(dto, modelo);

        if (modelo.getId() == null) {
            modelo = repositorio.save(modelo);
        }

        processarUploads(modelo, arquivoComite, arquivoAgenciaFomento, anexosExtras);

        modelo.setStatusRascunho(StatusRascunho.RASCUNHO);
        modelo.setDataAtualizacao(LocalDateTime.now());

        return repositorio.save(modelo);
}

    private void aplicarCamposRascunho(ProjetoDto dto, ProjetoModelo projeto) {
        if (dto.titulo() != null) {
            projeto.setTitulo(dto.titulo());
        }
        if (dto.dataInicio() != null) {
            projeto.setDataInicio(dto.dataInicio());
        }
        if (dto.dataFim() != null) {
            projeto.setDataFim(dto.dataFim());
        }
        if (dto.centroLotacao() != null) {
            projeto.setCentroLotacao(dto.centroLotacao());
        }
        if (dto.programaPos() != null) {
            projeto.setProgramaPos(dto.programaPos());
        }
        if (dto.coordenadorId() != null) {
            projeto.setCoordenadorId(dto.coordenadorId());
        }
        if (dto.tipo() != null) {
            projeto.setTipo(dto.tipo());
        }
        if (dto.edital() != null) {
            projeto.setEdital(dto.edital());
        }
        if (dto.incluiPcd()) {
            projeto.setIncluiPcd(true);
        } else {
            projeto.setIncluiPcd(false);

        }

        if (dto.projetoPaiId() != null) {
            if (projeto.getId() != null && dto.projetoPaiId().equals(projeto.getId())) {
                throw new IllegalArgumentException("Projeto nao pode ser pai de si mesmo.");
            }

            ProjetoModelo pai = repositorio.findById(dto.projetoPaiId())
                    .orElseThrow(() -> new RuntimeException("Projeto pai nao encontrado"));
            projeto.setProjetoPai(pai);
        }

        if (dto.tipoFinanciamento() != null) {
            projeto.setTipoFinanciamento(dto.tipoFinanciamento());

            if (dto.tipoFinanciamento() == EFinanciamento.COM_FINANCIAMENTO) {
                projeto.setSemFinanciamento(null);

                if (dto.dadosComFinanciamento() != null) {
                    ComFinanciamento com = projeto.getComFinanciamento();
                    if (com == null) {
                        com = new ComFinanciamento();
                        projeto.setComFinanciamento(com);
                    }

                    com.setAgenciaFinanciadora(dto.dadosComFinanciamento().agenciaFinanciadora());
                    com.setResumo(dto.dadosComFinanciamento().resumo());
                    com.setValorFomento(dto.dadosComFinanciamento().valorFinanciamento());

                    if (dto.dadosComFinanciamento().palavrasChave() != null) {
                        if (com.getPalavrasChave() == null) {
                            com.setPalavrasChave(new LinkedHashSet<>());
                        }
                        com.getPalavrasChave().clear();
                        com.getPalavrasChave().addAll(dto.dadosComFinanciamento().palavrasChave());
                    }
                }
            } else {
                projeto.setComFinanciamento(null);

                if (dto.dadosSemFinanciamento() != null) {
                    SemFinanciamento sem = projeto.getSemFinanciamento();
                    if (sem == null) {
                        sem = new SemFinanciamento();
                        projeto.setSemFinanciamento(sem);
                    }

                    sem.setResumo(dto.dadosSemFinanciamento().resumo());
                    sem.setIntroducao(dto.dadosSemFinanciamento().introducao());
                    sem.setObjetivos(dto.dadosSemFinanciamento().objetivos());
                    sem.setMetodologia(dto.dadosSemFinanciamento().metodologia());
                    sem.setResultados(dto.dadosSemFinanciamento().resultados());
                    sem.setParceria(dto.dadosSemFinanciamento().parcerias());
                    sem.setReferencia(dto.dadosSemFinanciamento().referencias());

                    if (dto.dadosSemFinanciamento().palavrasChave() != null) {
                        if (sem.getPalavrasChave() == null) {
                            sem.setPalavrasChave(new LinkedHashSet<>());
                        }
                        sem.getPalavrasChave().clear();
                        sem.getPalavrasChave().addAll(dto.dadosSemFinanciamento().palavrasChave());
                    }
                }
            }
        }

        if (dto.ods() != null) {
            projeto.getOds().clear();
            List<Ods> novasOds = dto.ods().stream()
                    .map(item -> odsRepositorio.findById(item.id()).orElse(null))
                    .filter(Objects::nonNull)
                    .toList();
            projeto.getOds().addAll(novasOds);
        }

        preencherCentroVinculadoAoPrograma(projeto, false);

        processarMembros(dto, projeto);
    }

    @Transactional
    public Long atualizar(ProjetoDto dto, MultipartFile arquivoComite, MultipartFile arquivoAgenciaFomento,
            List<MultipartFile> anexosExtras) {
        // Carrega o projeto com todas as relações para evitar LazyException e Duplicate
        // Key
        ProjetoModelo projeto = repositorio.findByIdWithRelations(dto.id())
                .orElseThrow(() -> new RuntimeException("Projeto não encontrado"));

        EStatusProjeto statusAtual = projeto.getStatus();
        boolean reprovado = statusAtual == EStatusProjeto.REPROVADO
                || statusAtual == EStatusProjeto.REPROVADO_CONSELHO_CENTRO;

        boolean foiSubmetido = projeto.getStatusRascunho() == StatusRascunho.PUBLICADO
                || (projeto.getStatusRascunho() == null && statusAtual != null);

        if (foiSubmetido && !reprovado) {
            throw new IllegalStateException(
                    "Projeto já submetido. Só é possível editar após reprovação.");
        }

        projeto.setStatusRascunho(StatusRascunho.PUBLICADO);
        if (projeto.getStatus() == null) {
            projeto.setStatus(EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO);
        }

        // Permite que um projeto reprovado seja reenviado para avaliação do centro
        if (dto.status() == EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO) {
            if (statusAtual == EStatusProjeto.REPROVADO
                    || statusAtual == EStatusProjeto.REPROVADO_CONSELHO_CENTRO) {
                projeto.setStatus(EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO);
                projeto.setFeedback(null);
            }
        }

        if (dto.projetoPaiId() != null && dto.projetoPaiId().equals(dto.id())) {
            throw new IllegalArgumentException("Projeto não pode ser pai de si mesmo.");
        }

        // Atualização dos campos básicos
        projeto.setTitulo(dto.titulo());
        projeto.setDataInicio(dto.dataInicio());
        projeto.setDataFim(dto.dataFim());
        projeto.setCentroLotacao(dto.centroLotacao());
        projeto.setProgramaPos(dto.programaPos());
        projeto.setCoordenadorId(dto.coordenadorId());
        projeto.setTipo(dto.tipo());
        projeto.setTipoFinanciamento(dto.tipoFinanciamento());
        projeto.setEdital(dto.edital());

        preencherCentroVinculadoAoPrograma(projeto, true);

        if (dto.projetoPaiId() != null) {
            ProjetoModelo pai = repositorio.findById(dto.projetoPaiId())
                    .orElseThrow(() -> new RuntimeException("Projeto Pai não encontrado"));
            projeto.setProjetoPai(pai);
        } else {
            projeto.setProjetoPai(null);
        }

        // Lógica de Financiamento
        if (dto.tipoFinanciamento() == EFinanciamento.COM_FINANCIAMENTO) {
            projeto.setSemFinanciamento(null);

            ComFinanciamento com = projeto.getComFinanciamento();
            if (com == null) {
                com = new ComFinanciamento();
                projeto.setComFinanciamento(com);
            }

            if (dto.dadosComFinanciamento() != null) {
                com.setAgenciaFinanciadora(dto.dadosComFinanciamento().agenciaFinanciadora());
                com.setResumo(dto.dadosComFinanciamento().resumo());
                com.setValorFomento(dto.dadosComFinanciamento().valorFinanciamento());

                if (dto.dadosComFinanciamento().palavrasChave() != null) {
                    if (com.getPalavrasChave() == null)
                        com.setPalavrasChave(new LinkedHashSet<>());
                    com.getPalavrasChave().clear();
                    com.getPalavrasChave().addAll(dto.dadosComFinanciamento().palavrasChave());
                }
            }
        } else {
            projeto.setComFinanciamento(null);

            SemFinanciamento sem = projeto.getSemFinanciamento();
            if (sem == null) {
                sem = new SemFinanciamento();
                projeto.setSemFinanciamento(sem);
            }

            if (dto.dadosSemFinanciamento() != null) {
                sem.setResumo(dto.dadosSemFinanciamento().resumo());
                sem.setIntroducao(dto.dadosSemFinanciamento().introducao());
                sem.setObjetivos(dto.dadosSemFinanciamento().objetivos());
                sem.setMetodologia(dto.dadosSemFinanciamento().metodologia());
                sem.setResultados(dto.dadosSemFinanciamento().resultados());
                sem.setParceria(dto.dadosSemFinanciamento().parcerias());
                sem.setReferencia(dto.dadosSemFinanciamento().referencias());

                if (dto.dadosSemFinanciamento().palavrasChave() != null) {
                    if (sem.getPalavrasChave() == null)
                        sem.setPalavrasChave(new LinkedHashSet<>());
                    sem.getPalavrasChave().clear();
                    sem.getPalavrasChave().addAll(dto.dadosSemFinanciamento().palavrasChave());
                }
            }
        }

        // Atualização de ODS
        if (dto.ods() != null) {
            projeto.getOds().clear();
            List<Ods> novasOds = dto.ods().stream()
                    .map(item -> odsRepositorio.findById(item.id()).orElse(null))
                    .filter(Objects::nonNull)
                    .toList();
            projeto.getOds().addAll(novasOds);
        }

        // Processar Membros
        processarMembros(dto, projeto);

        // Processar Uploads na Atualização
        // Importante: Só faz upload se o arquivo for enviado (diferente de null/empty)
        processarUploads(projeto, arquivoComite, arquivoAgenciaFomento, anexosExtras);

        return repositorio.saveAndFlush(projeto).getId();
    }

    private void preencherCentroVinculadoAoPrograma(ProjetoModelo projeto, boolean obrigatorio) {
        if (projeto.getTipo() != ETipoProjeto.POS_GRADUACAO) {
            return;
        }

        String nomePrograma = projeto.getProgramaPos();
        if (nomePrograma == null || nomePrograma.isBlank()) {
            if (obrigatorio) {
                throw new IllegalArgumentException("Programa de pós-graduação é obrigatório para este tipo de projeto.");
            }
            return;
        }

        UsuarioModelo programa = usuarioRepositorio.consultarPorTipo(ETipoUsuario.PROGRAMA_POS).stream()
                .filter(u -> u.getNome() != null && u.getNome().trim().equalsIgnoreCase(nomePrograma.trim()))
                .findFirst()
                .orElse(null);

        if (programa == null) {
            if (obrigatorio) {
                throw new IllegalArgumentException("Programa de pós-graduação não encontrado para vínculo com centro.");
            }
            return;
        }

        String centroVinculado = programa.getCentroLotacao();
        if (centroVinculado == null || centroVinculado.isBlank()) {
            if (obrigatorio) {
                throw new IllegalArgumentException("O programa de pós-graduação selecionado não possui centro de lotação vinculado.");
            }
            return;
        }

        projeto.setProgramaPos(programa.getNome());
        projeto.setCentroLotacao(centroVinculado.trim());
    }

    // Método auxiliar para evitar duplicação de código de upload
    private void processarUploads(ProjetoModelo modelo, MultipartFile arquivoComite,
            MultipartFile arquivoAgenciaFomento, List<MultipartFile> anexosExtras) {

        // Upload Comitê Ética
        if (arquivoComite != null && !arquivoComite.isEmpty()) {
            StoredDocument stored = cloud.uploadArquivo(
                    modelo.getId(),
                    modelo.getTitulo(),
                    arquivoComite,
                    ETipoArquivo.COMITE_ETICA);

            if (modelo.getArquivos() != null) {
                modelo.getArquivos().removeIf(a -> a.getTipo() == ETipoArquivo.COMITE_ETICA);
            }

            ArquivosModelo arq = new ArquivosModelo();
            arq.setUrl(stored.secureUrl());
            arq.setPublicId(stored.publicId());
            arq.setTipo(ETipoArquivo.COMITE_ETICA);

             modelo.adicionarArquivo(arq);
        }

        // Upload Agência Fomento
        if (arquivoAgenciaFomento != null && !arquivoAgenciaFomento.isEmpty()) {
            if (modelo.getTipoFinanciamento() != EFinanciamento.COM_FINANCIAMENTO) {
                throw new IllegalArgumentException(
                        "Arquivo de agência de fomento só é permitido para projetos COM financiamento.");
            }

            StoredDocument stored = cloud.uploadArquivo(
                    modelo.getId(),
                    modelo.getTitulo(),
                    arquivoAgenciaFomento,
                    ETipoArquivo.AGENCIA_FOMENTO);

            if (modelo.getArquivos() != null) {
                modelo.getArquivos().removeIf(a -> a.getTipo() == ETipoArquivo.AGENCIA_FOMENTO);
            }

            ArquivosModelo arq = new ArquivosModelo();
            arq.setUrl(stored.secureUrl());
            arq.setPublicId(stored.publicId());
            arq.setTipo(ETipoArquivo.AGENCIA_FOMENTO);

            modelo.adicionarArquivo(arq);
}

        // Upload Anexos Extras
        if (anexosExtras != null && !anexosExtras.isEmpty()) {
    MultipartFile primeiroValido = anexosExtras.stream()
            .filter(f -> f != null && !f.isEmpty())
            .findFirst()
            .orElse(null);

    if (primeiroValido != null) {
        StoredDocument stored = cloud.uploadArquivo(
                modelo.getId(),
                modelo.getTitulo(),
                primeiroValido,
                ETipoArquivo.ANEXO_EXTRA);

        if (modelo.getArquivos() != null) {
            modelo.getArquivos().removeIf(a -> a.getTipo() == ETipoArquivo.ANEXO_EXTRA);
        }

        ArquivosModelo arq = new ArquivosModelo();
        arq.setUrl(stored.secureUrl());
        arq.setPublicId(stored.publicId());
        arq.setTipo(ETipoArquivo.ANEXO_EXTRA);

        modelo.adicionarArquivo(arq);
    }
}
    }

    @Transactional
    public void anexarAtaCentro(Long projetoId, MultipartFile arquivoAta) {
        ProjetoModelo projeto = repositorio.findByIdWithRelations(projetoId)
                .orElseThrow(() -> new RuntimeException("Projeto não encontrado"));

        if (arquivoAta == null || arquivoAta.isEmpty()) {
            throw new IllegalArgumentException("Arquivo da ata é obrigatório.");
        }

        // Mantém apenas uma ata por projeto (substitui se já existir)
        if (projeto.getArquivos() != null) {
            projeto.getArquivos().removeIf((a) -> a.getTipo() == ETipoArquivo.ATA_APROVACAO_CENTRO);
        }

        StoredDocument stored = cloud.uploadArquivo(
                projeto.getId(),
                projeto.getTitulo(),
                arquivoAta,
                ETipoArquivo.ATA_APROVACAO_CENTRO);

        ArquivosModelo arq = new ArquivosModelo();
        arq.setUrl(stored.secureUrl());
        arq.setPublicId(stored.publicId());
        arq.setTipo(ETipoArquivo.ATA_APROVACAO_CENTRO);
        projeto.adicionarArquivo(arq);

        repositorio.save(projeto);
    }

    private void processarMembros(ProjetoDto dto, ProjetoModelo modelo) {
        if (dto.membros() != null) {
            if (modelo.getMembros() == null) {
                modelo.setMembros(new ArrayList<Membros>());
            } else {
                modelo.getMembros().clear();
            }

            // System.out.println("\n\n" + dto + "\n\n");

            for (MembrosDto membroDto : dto.membros()) {
                UsuarioModelo usuarioMembro = usuarioRepositorio.findById(membroDto.usuarioId())
                        .orElseThrow(() -> new RuntimeException(
                                "Usuário membro não encontrado: ID " + membroDto.usuarioId()));

                Membros novoMembro = new Membros();

                novoMembro.setUsuario(usuarioMembro);
                novoMembro.setProjeto(modelo);

                String perfilStr = membroDto.perfil() != null
                        ? membroDto.perfil().toString()
                        : null;
                novoMembro.setFuncao(perfilStr);

                novoMembro.setCargaHoraria(membroDto.cargaHoraria());
                novoMembro.setValorBolsa(membroDto.valorBolsa());

                modelo.adicionarMembro(novoMembro);

                // System.out.println("\n\n" + novoMembro.getUsuario() + "\n\n");
            }
            // System.out.println("\n\n" + modelo.getMembros() + "\n\n");
        }
    }

    @Transactional
    public void avaliarProjeto(Long id, EStatusProjeto novoStatus, String feedback) {
        ProjetoModelo projeto = repositorio.findById(id)
                .orElseThrow(() -> new RuntimeException("Projeto não encontrado"));

        if (novoStatus == null) {
            throw new IllegalArgumentException("Novo status é obrigatório.");
        }

        var statusAtual = projeto.getStatus();

        // Fluxo:
        // Se o programa aprovar o status deve ser AGUARDANDO_VALIDACAO_CONSELHO_CENTRO
        // vai pra o centro se o centro aprovar

        boolean statusValidoParaAvaliacao = switch (novoStatus) {
            // 1. Avaliação do CONSELHO DO PROGRAMA (PPG)
            case AGUARDANDO_VALIDACAO_CONSELHO_CENTRO, REPROVADO_CONSELHO_PROGRAMA ->
                statusAtual == EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA;

            // 2. Avaliação do CONSELHO DO CENTRO
            case AGUARDANDO_VALIDACAO, REPROVADO_CONSELHO_CENTRO ->
                statusAtual == EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO
                // statusAtual == EStatusProjeto.VALIDADO_CONSELHO_PROGRAMA || // Vindo do PPG
                // statusAtual == EStatusProjeto.AGUARDANDO_APROVACAO; // Legado
                ;

            // 3. Avaliação Final (PROPEG / Gestor)
            case APROVADO, REPROVADO ->
                statusAtual == EStatusProjeto.AGUARDANDO_VALIDACAO;

            default -> false;
        };

        if (!statusValidoParaAvaliacao) {
            throw new IllegalArgumentException("Transição de status inválida: " + statusAtual + " -> " + novoStatus);
        }

        boolean reprovacao = (novoStatus == EStatusProjeto.REPROVADO
                || novoStatus == EStatusProjeto.REPROVADO_CONSELHO_CENTRO);
        if (reprovacao) {
            if (feedback == null || feedback.isBlank()) {
                throw new IllegalArgumentException("Motivo da reprovação é obrigatório.");
            }
            projeto.setFeedback(feedback);
        } else {
            projeto.setFeedback(null);
        }

        projeto.setStatus(novoStatus);
        repositorio.save(projeto);
    }

    @Transactional(readOnly = true)
    public List<ProjetoDto> consultar(String termoBusca) {
        return repositorio.consultar(termoBusca).stream()
                .map(mapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjetoDto consultarId(Long id) {
        return repositorio.findByIdWithRelations(id)
                .map(mapper::toDto)
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public Page<Map<String, Object>> consultarPorUsuario(Long usuarioId, Pageable pageable) {
        Page<ProjetoModelo> projetos = repositorio.buscarPorMembro(usuarioId, pageable);

        return projetos.map(p -> {
            String coordenadorNome = null;
            if (p.getCoordenadorId() != null) {
                coordenadorNome = usuarioRepositorio.findById(p.getCoordenadorId())
                        .map(UsuarioModelo::getNome)
                        .orElse(null);
            }

            Double carga = p.getMembros().stream()
                    .filter(m -> m.getUsuario() != null && m.getUsuario().getId().equals(usuarioId))
                    .map(m -> m.getCargaHoraria() != null ? m.getCargaHoraria().doubleValue() : 0.0)
                    .findFirst()
                    .orElse(0.0);

            Map<String, Object> mapa = new HashMap<>();
            mapa.put("id", p.getId());
            mapa.put("titulo", p.getTitulo());
            mapa.put("coordenador", coordenadorNome);
            mapa.put("cargaHoraria", carga);
            mapa.put("status", p.getStatus());
            return mapa;
        });
    }

    @Transactional(readOnly = true)
    public List<ProjetoDto> consultarRascunhos(Long usuarioId) {
        return repositorio.buscarRascunhosPorUsuario(usuarioId).stream()
                .map(mapper::toDto)
                .toList();
    }

    public void deletar(Long id) {
        repositorio.deleteById(id);
    }

    // ============SCHEDULED====================
    // @Scheduled(fixedRate = 100000)
    @Scheduled(fixedRate = 100000)
    public void Verificar() {
        System.out.println("\n\n" + "Verificando validade dos projetos" + "\n\n");

        LocalDate now = LocalDate.now();
        List<ProjetoModelo> projetos = repositorio.consultar("");

        List<ProjetoModelo> projetosConcluidos = projetos
                .stream()
                .filter(item -> item.getDataFim() != null) // Garante que a data existe
                .filter(item -> item.getStatus() != EStatusProjeto.CONCLUIDO)
                .filter((item) -> {
                    long dias = ChronoUnit.DAYS.between(now, item.getDataFim());
                    // System.out.println("\n\n" + item.getDataFim() + " - " + now + " - " + dias +
                    // "\n\n");
                    return dias < 0;
                }).toList();
        if (projetosConcluidos.isEmpty()) {
            System.out.println("\n\n" + "Nenhum a ser concluido" + "\n\n");
        } else {
            for (ProjetoModelo projeto : projetosConcluidos) {
                projeto.setStatus(EStatusProjeto.CONCLUIDO);
                repositorio.save(projeto);
            }
        }

        List<ProjetoModelo> projetosNoFim = projetos
                .stream()
                .filter(item -> item.getDataFim() != null) // Garante que a data existe
                .filter(item -> item.getStatus() != EStatusProjeto.CONCLUIDO)
                .filter((item) -> {
                    long dias = ChronoUnit.DAYS.between(now, item.getDataFim());
                    // System.out.println("\n\n" + item.getDataFim() + " - " + now + " - " + dias +
                    // "\n\n");
                    if (projetosAEnviarNotificação.containsKey(item.getId())) {
                        if (dias <= 15) {
                            projetosAEnviarNotificação.remove(item.getId());
                        } //
                        else {
                            return false;
                        }
                    }
                    return dias >= 0 && dias <= 30;
                }).toList();

        // ENVIAR NOTIFICAÇÃO AQUI
        for (ProjetoModelo pj : projetosNoFim) {
            // NOTIFICAÇÃO
            System.out.println("Notificação para projeto: " + pj.getTitulo());
            projetosAEnviarNotificação.put(pj.getId(), pj);
        }
        for (ProjetoModelo pj : projetosNoFim) {
            long dias = ChronoUnit.DAYS.between(now, pj.getDataFim());
            if (dias == 30 || dias == 15 || dias == 7 || dias == 3) {
                // Estrutura do email
                String email = usuarioRepositorio.consultarPorId(pj.getCoordenadorId()).getEmail();
                String assunto = "Faltam " + dias + " dias para o fim do projeto";
                String texto = "O seu projeto " + pj.getTitulo()
                        + " está perto de chegar ao fim. Se ainda não enviou o relatório final, envie o mais rápido possível";
                String hashEnvio = gerarHashEnvioEmail(pj.getId(), email, assunto, texto);

                // Verifica se o email já foi enviado
                if (emailEnvioLogRepositorio.existsByHashEnvio(hashEnvio)) {
                    continue;
                }

                EmailDto mensagem = new EmailDto();
                mensagem.setDestinatario(email);
                mensagem.setRemetente("ribeiroluis789@gmail.com");
                mensagem.setAssunto(assunto);
                mensagem.setTexto(texto);
                emailService.sendEmail(mensagem);

                // Guarda o hash gerado
                EmailEnvioLog logEnvio = new EmailEnvioLog();
                logEnvio.setHashEnvio(hashEnvio);
                emailEnvioLogRepositorio.save(logEnvio);
            }
        }

        if (projetosNoFim.isEmpty()) {
            System.out.println("\n\n" + "Nenhum projeto a vencer" + "\n\n");
        }
    }

    // Pega os dados inseridos na criação do email e gera um hash único
    // O hash é armazenado no banco
    private String gerarHashEnvioEmail(Long projetoId, String destinatario, String assunto, String texto) {
        String conteudo = projetoId + "|" + destinatario + "|" + assunto + "|" + texto;
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(conteudo.getBytes(StandardCharsets.UTF_8));
            StringBuilder hashHex = new StringBuilder(hashBytes.length * 2);
            for (byte b : hashBytes) {
                hashHex.append(String.format("%02x", b));
            }
            return hashHex.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Algoritmo de hash SHA-256 não disponível", e);
        }
    }
}
