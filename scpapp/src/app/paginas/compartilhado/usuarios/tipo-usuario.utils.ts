import { ETipoUsuario } from './usuario';

export function normalizarTipoUsuario(tipo?: string | null): string {
  return String(tipo ?? '').trim().toUpperCase();
}

export function ehPerfilCentro(tipo?: string | null): boolean {
  const tipoNormalizado = normalizarTipoUsuario(tipo);
  return tipoNormalizado === ETipoUsuario.CENTRO_LOTACAO || tipoNormalizado === 'CENTRO';
}

export function ehPerfilPosGraduacao(tipo?: string | null): boolean {
  return normalizarTipoUsuario(tipo) === ETipoUsuario.PROGRAMA_POS;
}

export function ehPerfilCentroOuPrograma(tipo?: string | null): boolean {
  return ehPerfilCentro(tipo) || ehPerfilPosGraduacao(tipo);
}

export function obterBasePainelPorTipo(tipo?: string | null): string {
  const tipoNormalizado = normalizarTipoUsuario(tipo);

  if (ehPerfilCentro(tipoNormalizado)) return '/painel/centro';
  if (ehPerfilPosGraduacao(tipoNormalizado)) return '/painel/programa-pos';
  if (tipoNormalizado === ETipoUsuario.COORDENADOR) return '/painel/coordenador';
  if (tipoNormalizado === ETipoUsuario.GESTOR) return '/painel/gestor';
  if (tipoNormalizado === ETipoUsuario.COLABORADOR) return '/painel/colaborador';

  return '/painel';
}

export function obterDescricaoTipoUsuario(tipo?: string | null): string {
  const tipoNormalizado = normalizarTipoUsuario(tipo);

  switch (tipoNormalizado) {
    case ETipoUsuario.CENTRO_LOTACAO:
      return 'Centro';
    case ETipoUsuario.POS_GRADUACAO:
      return 'Programa de Pós-Graduação';
    case ETipoUsuario.COLABORADOR:
      return 'Colaborador';
    case ETipoUsuario.COORDENADOR:
      return 'Coordenador';
    case ETipoUsuario.GESTOR:
      return 'Gestor';
    default:
      return tipoNormalizado ? tipoNormalizado.replaceAll('_', ' ') : '-';
  }
}

