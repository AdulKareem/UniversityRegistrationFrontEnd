import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_URL } from '../config/api';
import { AuthService } from './auth';

/**
 * Adds the bearer token to API requests only (never to other hosts) and signs the admin out
 * when the API answers 401 to a request that carried a token.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();
  const toApi = req.url.startsWith(API_URL);
  const outgoing = toApi && token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(outgoing).pipe(
    catchError((err: unknown) => {
      const isLogin = req.url.endsWith('/User/login');
      if (err instanceof HttpErrorResponse && err.status === 401 && toApi && !!token && !isLogin) {
        auth.expireSession();
      }
      return throwError(() => err);
    }),
  );
};
