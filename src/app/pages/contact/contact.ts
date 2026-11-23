import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SITE } from '../../core/config/site';
import { ToastService } from '../../core/services/toast';
import { Ripple } from '../../shared/fx/ripple';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, Ripple],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  private fb = inject(NonNullableFormBuilder);
  private toast = inject(ToastService);

  readonly site = SITE;
  readonly sent = signal(false);
  readonly submitted = signal(false);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  invalid(name: 'name' | 'email' | 'subject' | 'message') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  submit() {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    // TODO: send to the Web API when the endpoint exists
    this.sent.set(true);
    this.toast.success('Your message has been sent.');
    this.form.reset();
    this.submitted.set(false);
  }
}
