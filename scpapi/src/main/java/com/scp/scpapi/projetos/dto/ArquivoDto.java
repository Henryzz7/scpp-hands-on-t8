package com.scp.scpapi.projetos.dto;

import com.scp.scpapi.projetos.arquivos.ETipoArquivo;

public record ArquivoDto(
        Long id,
        String url,
        ETipoArquivo tipo) {
}

