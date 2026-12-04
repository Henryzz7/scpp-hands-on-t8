function normalizarUrl(url?: string | null): string {
  return String(url ?? '')
    .split('?')[0]
    .split('#')[0]
    .trim()
    .toLowerCase();
}

const secoesPainel: Array<{ trecho: string; secao: string }> = [
  { trecho: '/editar-perfil', secao: 'perfil' },
  { trecho: '/perfil', secao: 'perfil' },
  { trecho: '/notificacoes', secao: 'notificacoes' },
  { trecho: '/relatorios', secao: 'relatorios' },
  { trecho: '/usuarios', secao: 'usuarios' },
  { trecho: '/cadastrar-projeto', secao: 'cadastrar-projeto' },
  { trecho: '/anexar-ata/', secao: 'projetos' },
  { trecho: '/anexos/', secao: 'projetos' },
  { trecho: '/anexar/', secao: 'projetos' },
  { trecho: '/detalhes/', secao: 'projetos' },
  { trecho: '/meus-projetos', secao: 'projetos' },
  { trecho: '/projetos', secao: 'projetos' },
  { trecho: '/painel', secao: 'painel' },
  { trecho: '/home', secao: 'home' },
];

export function obterSecaoPainel(url?: string | null): string {
  const urlNormalizada = normalizarUrl(url);
  if (!urlNormalizada) return '';

  const correspondencia = secoesPainel.find((item) => urlNormalizada.includes(item.trecho));
  return correspondencia?.secao ?? urlNormalizada;
}

export function rotaPainelEstaAtiva(link?: string | null, currentUrl?: string | null): boolean {
  const linkNormalizado = normalizarUrl(link);
  const rotaAtual = normalizarUrl(currentUrl);

  if (!linkNormalizado || !rotaAtual) return false;

  return obterSecaoPainel(linkNormalizado) === obterSecaoPainel(rotaAtual);
}
