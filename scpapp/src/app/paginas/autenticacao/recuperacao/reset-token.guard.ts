import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { RecuperacaoService } from './recuperacao.service';

export const resetTokenGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const recuperacaoService = inject(RecuperacaoService);

  const token = route.queryParamMap.get('token');
  if (!token) {
    router.navigate(['/login']);
    return false;
  }

  return recuperacaoService.validarToken(token).pipe(
    map(() => true),
    catchError(() => {
      router.navigate(['/login']);
      return of(false);
    })
  );
};
