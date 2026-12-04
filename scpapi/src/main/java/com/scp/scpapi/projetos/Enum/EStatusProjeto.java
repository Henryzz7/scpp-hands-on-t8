package com.scp.scpapi.projetos.Enum;

public enum EStatusProjeto {

    CANCELADO, // coordenador cancelou

    // PPGs

    REPROVADO_CONSELHO_PROGRAMA, // reprovado pelo conselho do PPG
    VALIDADO_CONSELHO_PROGRAMA, // aprovado pelo conselho do PPG
    AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA, // aguardando avaliacao do conselho apos ser submetido

    // Centro

    REPROVADO_CONSELHO_CENTRO, // reprovado pelo conselho do centro
    VALIDADO_CONSELHO_CENTRO, // aprovado pelo conselho do centro
    AGUARDANDO_VALIDACAO_CONSELHO_CENTRO, // aguardando avaliacao do conselho apos ser submetido

    // Legado: presente em registros antigos no banco.
    AGUARDANDO_APROVACAO,

    // PROPEG

    APROVADO, // projeto aprovado pelo gestor
    REPROVADO, // projeto reprovado pelo gestor

    AGUARDANDO_VALIDACAO, // aguardando avaliacao do gestor apos ser validado pelo conselho

    CONCLUIDO, // projeto ja chegou ao fim
    EM_ANDAMENTO, // projeto no periodo de execucao apos inicio com o coordenador
}

