import { Service, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Result } from '../models/models';

const KEY = 'ucr.v1.adminToken';

/**
 * DEMO authentication (no backend yet): admin / Admin@123.
 * Replace login() with a call to the Web API and store the returned JWT.
 */
@Service()
export class AuthService {
  private router = inject(Router);
  private readonly token = signal<string | null>(this.read());
  readonly isLoggedIn = computed(() => !!this.token());
  readonly username = signal('admin');

  private read(): string | null {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  }

  login(user: string, password: string): Result {
    const name = user.trim().toLowerCase();
    if ((name === 'admin' || name === 'admin@university.edu') && password === 'Admin@123') {
      this.token.set('demo-token');
      try {
        localStorage.setItem(KEY, 'demo-token');
      } catch {
        /* ignore */
      }
      return { ok: true, message: 'Welcome back.' };
    }
    return { ok: false, message: 'Invalid username or password.' };
  }

  logout() {
    this.token.set(null);
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    this.router.navigate(['/admin/login']);
  }
}
