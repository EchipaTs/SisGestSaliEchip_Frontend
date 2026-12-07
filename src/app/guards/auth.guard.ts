// Protecția rutelor: autentificare și roluri
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { USER_ROLE, UserRole } from '../models/enums';
import { AuthService } from '../services/auth.service';

export const DEFAULT_AUTHENTICATED_ROUTE = '/rooms';
export const ADMIN_ROUTE = '/admin';

// Secretariatul și adminul încep la panoul de administrare, ceilalți la săli
export function getHomeRoute(role: UserRole | null): string {
  return role === USER_ROLE.SECRETARIAT || role === USER_ROLE.ADMIN
    ? ADMIN_ROUTE
    : DEFAULT_AUTHENTICATED_ROUTE;
}

// Fiecare gardă reia întâi sesiunea salvată, ca rolul să fie cel de pe server
export const authGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  return inject(AuthService)
    .restoreSession()
    .pipe(
      map((user) =>
        user !== null
          ? true
          : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }),
      ),
    );
};

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService)
    .restoreSession()
    .pipe(map((user) => (user !== null ? router.parseUrl(getHomeRoute(user.role)) : true)));
};

// Adresa "/" duce fiecare rol la pagina lui de start
export const homeGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService)
    .restoreSession()
    .pipe(map((user) => router.parseUrl(getHomeRoute(user?.role ?? null))));
};

export function roleGuard(...allowedRoles: UserRole[]): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    return authService
      .restoreSession()
      .pipe(
        map(() =>
          authService.hasRole(...allowedRoles)
            ? true
            : router.parseUrl(DEFAULT_AUTHENTICATED_ROUTE),
        ),
      );
  };
}
