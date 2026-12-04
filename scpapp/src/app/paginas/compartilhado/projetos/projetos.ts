// Enums sincronizados com o pacote com.scp.scpapi.projetos.Enum
export enum ETipoProjeto {
    POS_GRADUACAO = 'POS_GRADUACAO',
    INSTITUCIONAL = 'INSTITUCIONAL'
}

export enum EStatusProjeto {
    CANCELADO = 'CANCELADO',
    AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA = 'AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA',
    REPROVADO_CONSELHO_PROGRAMA = 'REPROVADO_CONSELHO_PROGRAMA',
    VALIDADO_CONSELHO_PROGRAMA = 'VALIDADO_CONSELHO_PROGRAMA',
    REPROVADO_CONSELHO_CENTRO = 'REPROVADO_CONSELHO_CENTRO',
    VALIDADO_CONSELHO_CENTRO = 'VALIDADO_CONSELHO_CENTRO',

    // Legado: presente em registros antigos no banco.
    AGUARDANDO_APROVACAO = 'AGUARDANDO_APROVACAO',

    AGUARDANDO_VALIDACAO_CONSELHO_CENTRO = 'AGUARDANDO_VALIDACAO_CONSELHO_CENTRO',

    APROVADO = 'APROVADO',
    REPROVADO = 'REPROVADO',

    AGUARDANDO_VALIDACAO = 'AGUARDANDO_VALIDACAO',

    CONCLUIDO = 'CONCLUIDO',
    EM_ANDAMENTO = 'EM_ANDAMENTO',
}

export enum EFinanciamento {
    COM_FINANCIAMENTO = 'COM_FINANCIAMENTO',
    SEM_FINANCIAMENTO = 'SEM_FINANCIAMENTO'
}

export enum StatusRascunho {
    RASCUNHO = 'RASCUNHO',
    PUBLICADO = 'PUBLICADO'
}

export enum ETipoArquivo {
    ANEXO_EXTRA = 'ANEXO_EXTRA',
    AGENCIA_FOMENTO = 'AGENCIA_FOMENTO',
    COMITE_ETICA = 'COMITE_ETICA',
    ATA_APROVACAO_CENTRO = 'ATA_APROVACAO_CENTRO',
}

export interface ArquivoProjeto {
    id?: number;
    url: string;
    tipo: ETipoArquivo;
}

export interface Com_financiamento {
    id?: number
    resumo?: string
    agenciaFinanciadora?: string
    valorFinanciamento?: number
    documentoAgencia?: string
    palavrasChave?: string[]
}

export interface Sem_financiamento {
    id?: number
    resumo?: string
    introducao?: string
    objetivos?: string
    metodologia?: string
    resultados?: string
    parcerias?: string
    referencias?: string
    palavrasChave?: string[]
}

export interface Ods {
    id: number
}

export enum EFuncaoMembro {
    MONITOR = 'MONITOR',
    BOLSISTA = 'BOLSISTA',
    VOLUNTARIO = 'VOLUNTARIO',
    PESQUISADOR = 'PESQUISADOR',
    ORIENTADOR = 'ORIENTADOR',
    ESTAGIARIO = 'ESTAGIARIO'
}

export interface Membro {
    id?: number
    usuarioId: number
    cargaHoraria: number
    valorBolsa?: number
    perfil: EFuncaoMembro
}

// Interface principal baseada no ProjetoDto.java
export interface Projeto {
    id?: number
    titulo: string

    // java.sql.Date costuma chegar como string YYYY-MM-DD
    dataInicio: string
    dataFim: string

    centroLotacao: string
    programaPos?: string | null
    coordenadorId: number

    tipo: ETipoProjeto
    status?: EStatusProjeto
    tipoFinanciamento: EFinanciamento

    feedback?: string
    projetoPaiId?: number

    dadosComFinanciamento?: Com_financiamento | null
    dadosSemFinanciamento?: Sem_financiamento | null

    ods?: Ods[]
    membros?: Membro[]
    arquivos?: ArquivoProjeto[]


    incluiPcd: boolean;
}
