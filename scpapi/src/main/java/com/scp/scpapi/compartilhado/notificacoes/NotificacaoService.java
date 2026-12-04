package com.scp.scpapi.compartilhado.notificacoes;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

import static org.springframework.http.HttpStatus.NOT_FOUND;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.scp.scpapi.projetos.Enum.EStatusProjeto;
import com.scp.scpapi.projetos.ProjetoServico;
import com.scp.scpapi.usuarios.UsuarioRepositorio;
import com.scp.scpapi.usuarios.enums.ETipoUsuario;

@Service
public class NotificacaoService {

    private final SimpMessagingTemplate messagingTemplate;
    private final NotificacaoRepository notificacaoRepository;
    private final UsuarioRepositorio usuarioRepositorio;
    private final ProjetoServico projetoServico;

    public NotificacaoService(
        SimpMessagingTemplate messagingTemplate,
        NotificacaoRepository notificacaoRepository,
        UsuarioRepositorio usuarioRepositorio,
        ProjetoServico projetoServico
    ) {
        this.messagingTemplate = messagingTemplate;
        this.notificacaoRepository = notificacaoRepository;
        this.usuarioRepositorio = usuarioRepositorio;
        this.projetoServico = projetoServico;
    }

    public List<Notificacao> listarPorStatus(Long usuarioId, NotificacaoStatus status) {
        return notificacaoRepository.findByUsuarioIdAndStatusOrderByCriadoEmDesc(usuarioId, status);
    }
    
    // Pra mandar uma notificação genérica
    @Transactional
    public void enviarGenerica(Long userId, String titulo, String texto) {
        var notificacao = salvarNotificacao(userId, titulo, texto);
        enviarParaUsuario(notificacao);
    }

    // ------------------- Notificações gerais ------------------- 

    @Transactional
    public void enviarCadastroUsuarioAprovado(Long usuarioId) {
        var notificacao = salvarNotificacao(usuarioId, "Cadastro aprovado!", "Parabéns, " + usuarioRepositorio.consultarPorId(usuarioId).getNome() + " seu cadastro acaba de ser aprovado pelo gestor. Em caso de dúvidas, acesse o portal de ajuda ou entre em contato com propeg@ufac.br");
        enviarParaUsuario(notificacao);
    }

    // ------------------- Notificações do coordenador ------------------- 

    // Pra enviar quando o projeto for aprovado pelo centro
    @Transactional
    public void enviarDecisaoProjetoCentro(Long projetoId) {
        var projeto = projetoServico.consultarId(projetoId);
        Notificacao notificacao = new Notificacao();
        // O enum VALIDADO_CONSELHO não é usado, passa direto pra AGUARDANDO_VALIDACAO
        if (projeto.status() == EStatusProjeto.AGUARDANDO_VALIDACAO) {
            notificacao = salvarNotificacao(
                projeto.coordenadorId(),
                "Projeto aprovado pelo centro de lotação",
                "O projeto '" + projeto.titulo() + "' foi aprovado pelo " + projeto.centroLotacao() + ". O projeto foi encaminhado para a PROPEG."
            );
        } else {
            notificacao = salvarNotificacao(
                projeto.coordenadorId(),
                "Projeto reprovado pelo centro de lotação",
                "O projeto '" + projeto.titulo() + "' foi reprovado pelo " + projeto.centroLotacao() + ". Se possível, envie novamente o projeto com as devidas correções."
                    + montarFeedback(projeto.feedback())
            );
        }

        enviarParaUsuario(notificacao);
    }

    @Transactional
    // Enviado para o coordenador quando o projeto é aprovado ou reprovado pelo PPG
    public void enviarDecisaoProjetoPrograma(Long projetoId) {
        var projeto = projetoServico.consultarId(projetoId);
        Notificacao notificacao = new Notificacao();
        if (projeto.status() == EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO) {
            notificacao = salvarNotificacao(
                projeto.coordenadorId(),
                "Projeto aprovado pelo programa de pós-graduação",
                "O projeto '" + projeto.titulo() + "' foi aprovado pelo " + projeto.programaPos() + ". O projeto foi encaminhado para o centro de lotação."
            );
        } else {
            notificacao = salvarNotificacao(
                projeto.coordenadorId(),
                "Projeto reprovado pelo programa de pós-graduação",
                "O projeto '" + projeto.titulo() + "' foi reprovado pelo " + projeto.programaPos() + ". Se possível, envie novamente o projeto com as devidas correções."
                    + montarFeedback(projeto.feedback())
            );
        }

        enviarParaUsuario(notificacao);
    }

    @Transactional
    // Pra enviar quando o projeto for aprovado pelo gestor do sistemas
    public void enviarDecisaoProjetoGestor(Long projetoId, String feedback) {
        var projeto = projetoServico.consultarId(projetoId);
        Notificacao notificacao = new Notificacao();
        if (projeto.status() == EStatusProjeto.APROVADO) {
            notificacao = salvarNotificacao(projeto.coordenadorId(), "Projeto aprovado pela PROPEG.", "Seu projeto acaba de ser aprovado pela PROPEG, a partir de agora você pode dar início ao seu projeto.");
        } else {
            notificacao = salvarNotificacao(projeto.coordenadorId(), "Projeto reprovado pela PROPEG.", "Infelizmente, seu projeto foi reprovado pela PROPEG. Se possível, envie novamente o projeto com as devidas correções." 
                + montarFeedback(projeto.feedback())
            );
        }
        enviarParaUsuario(notificacao);
    }

    @Transactional
    // Falta implementar uma função que envia regularmente esse lembrete
    public void enviarLembreteRelatorio(Long projetoId) {
        var projeto = projetoServico.consultarId(projetoId);
        long dias = ChronoUnit.DAYS.between(LocalDate.now(), projeto.dataFim());
        var notificacao = salvarNotificacao(projeto.coordenadorId(), "Lembrete de envio do relatório", "Olá, " + usuarioRepositorio.consultarPorId(projeto.coordenadorId()).getNome() + " passando para lembrar de enviar o seu relatório do projeto " + projeto.titulo() + " em até " + dias + " dias.");
        enviarParaUsuario(notificacao);
    }

    // ------------------- Notificações dos centros ------------------- 


    // Essa notificação será para avisar ao centro da chegada de um novo projeto
    // @Transactional
    // public void enviarProjetoCentro(Long projetoId) {
    //     var projeto = projetoServico.consultarId(projetoId);
    //     var notificacao = salvarNotificacao(, null, null);
    // }

    @Transactional
    // Vai enviar a notificação de que o projeto foi aprovado pelo centro e manda o gestor analisar para aprovar/reprovar
    public void enviarProjetoGestor(Long projetoId) {
        var projeto = projetoServico.consultarId(projetoId);
        enviarParaTipoUsuario(
            ETipoUsuario.GESTOR,
            "O projeto " + projeto.titulo() + " foi aprovado pelo " + projeto.centroLotacao(),
            "O projeto " + projeto.titulo() + " foi aprovado pelo centro de lotação, clique para ver os detalhes do projeto."
        );
    }



    @Transactional
    // Atualiza o status da notificação para lida
    public Notificacao marcarComoLida(Long notificacaoId, Long usuarioId) {
        var notificacao = notificacaoRepository.findByIdAndUsuarioId(notificacaoId, usuarioId)
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Notificação não encontrada"));
        if (notificacao.getStatus() != NotificacaoStatus.READ) {
            notificacao.setStatus(NotificacaoStatus.READ);
            notificacaoRepository.save(notificacao);
        }
        return notificacao;
    }

    private Notificacao salvarNotificacao(Long usuarioId, String titulo, String texto) {
        var usuario = usuarioRepositorio.findById(usuarioId)
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Usuário não encontrado para notificação"));

        Notificacao notificacao = new Notificacao();
        notificacao.setUsuario(usuario);
        notificacao.setTitulo(titulo);
        notificacao.setTexto(texto);
        notificacao.setStatus(NotificacaoStatus.UNREAD);
        return notificacaoRepository.save(notificacao);
    }

    private String montarFeedback(String feedback) {
        if (feedback == null || feedback.isBlank()) {
            return "";
        }

        return " Feedback: " + feedback.trim();
    }

    // ------------------- Métodos de envio ------------------- 

    // Usuários de tipos específicos podem precisar receber uma notificação geral
    // O método pega o tipo de usuário e a mensagem, cria a notificação e envia pra todos do mesmo tipo  
    private void enviarParaTipoUsuario(ETipoUsuario tipo, String titulo, String texto) {
        var usuarios = usuarioRepositorio.consultarPorTipo(tipo);
        if (usuarios.isEmpty()) {
            return;
        }

        var notificacoes = usuarios.stream().map(usuario -> {
            Notificacao notificacao = new Notificacao();
            notificacao.setUsuario(usuario);
            notificacao.setTitulo(titulo);
            notificacao.setTexto(texto);
            notificacao.setStatus(NotificacaoStatus.UNREAD);
            return notificacao;
        }).toList();

        var notificacoesSalvas = notificacaoRepository.saveAll(notificacoes);
        notificacoesSalvas.forEach(this::enviarParaUsuario);
    }

    // Pega a notificação e envia para o usuario que foi passado no objeto
    private void enviarParaUsuario(Notificacao notificacao) {
        var dto = NotificacaoDto.fromModel(notificacao);
        messagingTemplate.convertAndSendToUser(notificacao.getUsuario().getId().toString(), "/queue/notifs", dto);
    }

}
