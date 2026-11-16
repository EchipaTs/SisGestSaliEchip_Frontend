import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserRole } from '../models/enums';
import { AuthService } from '../services/auth.service';

export const DEFAULT_AUTHENTICATED_ROUTE = '/rooms';

/** Permite accesul doar utilizatorilor autentificați; ceilalți sunt trimiși la login. */
export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  if (authService.isLoggedIn()) {
    return true;
  }
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Pagina de login este afișată doar celor neautentificați. */
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  return authService.isLoggedIn() ? inject(Router).parseUrl(DEFAULT_AUTHENTICATED_ROUTE) : true;
};

/** Permite accesul doar rolurilor primite (de exemplu doar Secretariatului). */
export function roleGuard(...allowedRoles: UserRole[]): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    if (authService.hasRole(...allowedRoles)) {
      return true;
    }
    return inject(Router).parseUrl(DEFAULT_AUTHENTICATED_ROUTE);
  };
}
