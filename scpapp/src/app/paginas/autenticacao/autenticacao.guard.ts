import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LoginService } from '../compartilhado/login/login.service';
import { normalizarTipoUsuario, obterBasePainelPorTipo } from '../compartilhado/usuarios/tipo-usuario.utils';

export const autenticacaoGuard: CanActivateFn = (route, state) => {
  const servicoLogin = inject(LoginService);
  const router = inject(Router);

  if (!servicoLogin.isUsuarioAutenticado()) {
    servicoLogin.logout();
    return router.createUrlTree(['/login']);
  }

  const tipoUsuario = normalizarTipoUsuario(servicoLogin.usuarioAutenticado().tipo);
  const tiposExigidos = Array.isArray(route.data['tipos'])
    ? route.data['tipos']
        .map((tipo: string) => normalizarTipoUsuario(tipo))
        .filter(Boolean)
    : [normalizarTipoUsuario(route.data['tipo'])]
        .filter(Boolean);

  if (!tiposExigidos.length || tiposExigidos.includes(tipoUsuario)) {
    return true;
  }

  const rotaPadrao = tipoUsuario ? obterBasePainelPorTipo(tipoUsuario) : '/login';

  return router.createUrlTree([rotaPadrao]);
};
