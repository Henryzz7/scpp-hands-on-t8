package com.scp.scpapi.centroLotacao;
import com.scp.scpapi.projetos.ProjetoServico;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.scp.scpapi.compartilhado.notificacoes.NotificacaoService;

@RestController
@RequestMapping("/centro-lotacao")
public class CentroLotacaoControlador {

    private final ProjetoServico projetoServico;
    
    private final CentroLotacaoService _centroLotacaoService;
    private final NotificacaoService notificacaoService;

    public CentroLotacaoControlador(CentroLotacaoService centroLotacaoService, NotificacaoService notificacaoService, ProjetoServico projetoServico) {
        this._centroLotacaoService = centroLotacaoService;
        this.notificacaoService = notificacaoService;
        this.projetoServico = projetoServico;
    }
    
    @PostMapping("/avaliar/{id}")
    public ResponseEntity<Object> avaliarProjeto(@PathVariable Long id) {
        try {
            var response = _centroLotacaoService.avaliarProjeto(id);
            notificacaoService.enviarDecisaoProjetoCentro(id);
            if(projetoServico.consultarId(id).status().toString() == "AGUARDANDO_VALIDACAO")
                notificacaoService.enviarProjetoGestor(id);
            return ResponseEntity.status(HttpStatus.OK).body(response);
        } // 
        catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}
