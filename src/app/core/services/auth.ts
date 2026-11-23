import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import { API_URL } from '../config/api';
import { LoginResponse } from '../models/models';

const TOKEN_KEY = 'ucr.token';
const NAME_KEY = 'ucr.username';

/**
 * Admin login against the USERS table. The API (USER_PACKAGE.GetUserForLogin)
 * checks the password hash and returns a token that is sent on every request.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly token = signal<string | null>(this.read(TOKEN_KEY));
  readonly username = signal(this.read(NAME_KEY) ?? 'admin');
  readonly isLoggedIn = computed(() => !!this.token());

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
      /* storage blocked */
    }
  }

  login(usernameOrEmail: string, password: string) {
    return this.http
      .post<LoginResponse>(`${API_URL}/Auth/login`, { usernameOrEmail: usernameOrEmail.trim(), password })
      .pipe(
        map((res) => {
          this.token.set(res.token);
          this.username.set(res.user?.username ?? usernameOrEmail);
          this.write(TOKEN_KEY, res.token);
          this.write(NAME_KEY, this.username());
          return res;
        }),
      );
  }

  logout() {
    this.token.set(null);
    this.write(TOKEN_KEY, null);
    this.write(NAME_KEY, null);
    this.router.navigate(['/admin/login']);
  }
}
