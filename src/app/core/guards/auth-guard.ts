import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth';

/**
 * Protects every /admin page (used as both canActivate and canActivateChild):
 * the visitor must be signed in AND have the admin role.
 *  - not signed in             -> login page (remembering where they wanted to go)
 *  - signed in, not an admin   -> back to the public site
 */
export const adminGuard = (_route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/admin/login'], { queryParams: { returnUrl: state.url } });
  }
  return auth.isAdmin() ? true : router.createUrlTree(['/']);
};
