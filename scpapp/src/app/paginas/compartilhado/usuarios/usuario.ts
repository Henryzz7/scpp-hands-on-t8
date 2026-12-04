// Enums sincronizados com o Backend (com/scp/scpapi/usuarios/enums)
export enum ETipoUsuario {
  CENTRO_LOTACAO = 'CENTRO_LOTACAO',
  POS_GRADUACAO = 'POS_GRADUACAO',
  PROGRAMA_POS = 'PROGRAMA_POS',
  COLABORADOR = 'COLABORADOR',
  COORDENADOR = 'COORDENADOR',
  GESTOR = 'GESTOR',
}

export enum EStatus {
  ATIVO = 'ATIVO',
  INATIVO = 'INATIVO',
  PENDENTE = 'PENDENTE'
}

export enum ENacionalidade {
  BRASILEIRO = 'BRASILEIRO',
  ESTRANGEIRO = 'ESTRANGEIRO'
}

export enum ERelacaoUfacUsuario {
  INTERNO = 'INTERNO',
  EXTERNO = 'EXTERNO'
}

export enum EVinculo {
  CENTRO_LOTACAO = 'CENTRO_LOTACAO',
  DOCENTE = 'DOCENTE',
  DISCENTE = 'DISCENTE',
  TECNICO_ADMINISTRATIVO = 'TECNICO_ADMINISTRATIVO'
}

export enum ENivelTitulacaoMaxima {
  GRADUACAO = 'GRADUACAO',
  ESPECIALIZACAO = 'ESPECIALIZACAO',
  MESTRADO = 'MESTRADO',
  DOUTORADO = 'DOUTORADO',
  POS_DOUTORADO = 'POS_DOUTORADO'
}

export enum ENivelCursoMatricula {
  GRADUACAO = 'GRADUACAO',
  POS_GRADUACAO = 'POS_GRADUACAO'
}

// Interfaces de Extensão
export interface BrasileiroUsuario {
  id?: number;
  cpf: string;
}

export interface EstrangeiroUsuario {
  id?: number;
  paisEmissor: string;
  numeroPassaporte: string;
  dataValidadePassaporte: string; // YYYY-MM-DD
}

export interface TitulacaoMaximaUsuario {
  id?: number;
  nivelTitulo: ENivelTitulacaoMaxima;
  nomeCurso: string;
  descricaoTitulacaoMaxima?: string;
}

export interface MatriculaUsuario {
  id?: number;
  nivelCurso: ENivelCursoMatricula;
  nomeCurso: string;
  faculdade?: string;
  matriculaOrientador?: string;
}
export interface DadosAcademicos {
  id?: number;
  nivelCurso: ENivelCursoMatricula; // GRADUACAO ou POS_GRADUACAO
  nomeCurso: string;
  faculdade: string;
}

export enum EDeficiencia {
  PESSOA_SEM_DEFICIENCIA = "PESSOA_SEM_DEFICIENCIA",
  PESSOA_COM_DEFICIENCIA = "PESSOA_COM_DEFICIENCIA"
}
// Interface Principal (Baseada no UsuarioDto.java)
export type Usuario = {
  id?: number;
  idPublico?: string;
  nome: string;
  email: string;
  senha?: string;
  cpf?: string,
  tipo: ETipoUsuario;
  status: EStatus;
  dataNascimento: string; // YYYY-MM-DD
  nacionalidade: ENacionalidade;
  relacaoUfac: ERelacaoUfacUsuario;

  deficiencia: EDeficiencia;
  descricaoDeficiencia: string;

  vinculo?: EVinculo;
  centroLotacao?: string;

  // Relacionamentos
  brasileiro?: BrasileiroUsuario | null;
  estrangeiro?: EstrangeiroUsuario | null;
  // dadosAcademicos?: DadosAcademicos | null;
  titulacaoMaxima?: TitulacaoMaximaUsuario | null;
  matricula?: MatriculaUsuario | null;
};

// Interface para auxiliar no Login
export interface Login {
  email?: string;
  cpf?: string,
  login?: string,
  senha: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  size: number;
  number: number;
}
