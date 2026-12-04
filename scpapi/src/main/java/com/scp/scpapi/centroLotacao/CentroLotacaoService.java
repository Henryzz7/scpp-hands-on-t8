package com.scp.scpapi.centroLotacao;

import java.util.Optional;

import org.springframework.stereotype.Service;

import com.scp.scpapi.projetos.ProjetoModelo;
import com.scp.scpapi.projetos.ProjetoRepositorio;
import com.scp.scpapi.projetos.Enum.EStatusProjeto;

@Service
public class CentroLotacaoService {
    final private ProjetoRepositorio projetoRepo;

    public CentroLotacaoService(ProjetoRepositorio projetoRepo) {
        this.projetoRepo = projetoRepo;
    }

    public Long avaliarProjeto(Long id) throws Exception {
        try {
            Optional<ProjetoModelo> projeto = projetoRepo.findById(id);
            if (projeto.isPresent()) {
                //
                // Centro aprovou -> encaminha para avaliação do gestor
                projeto.get().setStatus(EStatusProjeto.AGUARDANDO_VALIDACAO);
                projetoRepo.save(projeto.get()); // salva o estado do projeto
                return projeto.get().getId();
            } else {
                throw new Exception("Projeto não Encontrado!!, CL");
            }
        } catch (Exception e) {
            throw new Exception("Erro Inesperado no Sevidor!!, CL, " + e.getMessage());
        }
    }

}
