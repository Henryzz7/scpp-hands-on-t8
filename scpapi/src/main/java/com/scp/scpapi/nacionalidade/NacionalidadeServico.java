package com.scp.scpapi.nacionalidade;

import org.springframework.stereotype.Service;

import com.scp.scpapi.usuarios.enums.ENacionalidade;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NacionalidadeServico {
    
    private final BrRepositorio brRepo;
    private final BrRepositorio estRepo;

    public Object consultar(Long id, ENacionalidade nacionalidade) {
        if (nacionalidade == ENacionalidade.BRASILEIRO) {
            return brRepo.findById(id);
        }
        else {
            return estRepo.findById(id);
        }
    }


}
