import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import { API_URL } from '../config/api';
import { AuthUser, LoginRequest, LoginResponse } from '../models/models';

const TOKEN_KEY = 'ucr.token';
const USER_KEY = 'ucr.user';

/** ROLES.ROLENAME that may open /admin (compared case-insensitively). */
export const ADMIN_ROLE = 'Admin';

/** Milliseconds timestamp of a JWT's `exp` claim, or null when the token is not a readable JWT. */
function tokenExpiry(token: string): number | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))) as { exp?: unknown };
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

/**
 * Admin sign-in against POST api/User/login (USER_PACKAGE.GetUserForLogin on the server).
 * The token and the user are kept in localStorage; the interceptor sends the token on every API call.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly token = signal<string | null>(null);
  readonly user = signal<AuthUser | null>(null);

  readonly username = computed(() => this.user()?.username ?? '');
  readonly isAdmin = computed(
    () => !!this.token() && this.user()?.rolename?.toLowerCase() === ADMIN_ROLE.toLowerCase(),
  );

  constructor() {
    this.restore();
  }

  /** True when a token exists and has not expired. Call it when deciding (guards), not in templates. */
  isAuthenticated(): boolean {
    const token = this.token();
    if (!token) return false;
    const exp = tokenExpiry(token);
    if (exp !== null && exp <= Date.now()) {
      this.clearSession();
      return false;
    }
    return true;
  }

  login(usernameOrEmail: string, password: string) {
    const body: LoginRequest = { usernameOrEmail: usernameOrEmail.trim(), password };
    return this.http.post<LoginResponse>(`${API_URL}/User/login`, body).pipe(
      map((res) => {
        if (!res?.token || !res.user) {
          throw new Error('Unexpected login response from the server.');
        }
        this.token.set(res.token);
        this.user.set(res.user);
        this.write(TOKEN_KEY, res.token);
        this.write(USER_KEY, JSON.stringify(res.user));
        return res;
      }),
    );
  }

  /** User-initiated sign out. */
  logout() {
    this.clearSession();
    void this.router.navigate(['/admin/login']);
  }

  /** The server rejected the token (401): drop it and, inside /admin, go back to the login page. */
  expireSession() {
    this.clearSession();
    if (this.router.url.startsWith('/admin') && !this.router.url.startsWith('/admin/login')) {
      void this.router.navigate(['/admin/login'], {
        queryParams: { returnUrl: this.router.url, expired: 1 },
      });
    }
  }

  clearSession() {
    this.token.set(null);
    this.user.set(null);
    this.write(TOKEN_KEY, null);
    this.write(USER_KEY, null);
  }

  private restore() {
    const token = this.read(TOKEN_KEY);
    const rawUser = this.read(USER_KEY);
    if (!token || !rawUser) {
      this.clearSession();
      return;
    }
    try {
      this.user.set(JSON.parse(rawUser) as AuthUser);
      this.token.set(token);
      this.isAuthenticated(); // drops an expired token right away
    } catch {
      this.clearSession();
    }
  }

  private read(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private write(key: string, value: string | null) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch {
      /* storage blocked: the session just will not survive a reload */
    }
  }
}
