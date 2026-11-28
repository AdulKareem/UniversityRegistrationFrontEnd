import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiError } from '../../core/config/api';
import { SITE } from '../../core/config/site';
import { AuthService } from '../../core/services/auth';
import { ToastService } from '../../core/services/toast';
import { Ripple } from '../../shared/fx/ripple';
import { ThemeToggle } from '../../shared/theme-toggle/theme-toggle';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, ThemeToggle, Ripple],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(NonNullableFormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  readonly site = SITE;
  readonly error = signal('');
  readonly showPassword = signal(false);
  readonly submitted = signal(false);
  readonly busy = signal(false);

  readonly form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  constructor() {
    if (this.route.snapshot.queryParamMap.has('expired')) {
      this.error.set('Your session has expired. Please sign in again.');
    }
  }

  invalid(name: 'username' | 'password') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  submit() {
    this.submitted.set(true);
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { username, password } = this.form.getRawValue();
    this.busy.set(true);
    this.auth.login(username, password).subscribe({
      next: () => {
        this.busy.set(false);
        if (!this.auth.isAdmin()) {
          // valid account, but not an administrator: do not keep the session
          this.auth.clearSession();
          this.error.set('This account does not have administrator access.');
          return;
        }
        this.toast.success('Signed in successfully.');
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        this.router.navigateByUrl(returnUrl && returnUrl.startsWith('/admin') ? returnUrl : '/admin');
      },
      error: (err: unknown) => {
        this.busy.set(false);
        this.error.set(err instanceof Error ? err.message : apiError(err, 'Invalid username or password.'));
      },
    });
  }
}
