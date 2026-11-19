import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DepartmentService } from '../../core/services/department';
import { StudentService } from '../../core/services/student';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-student-registration',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './student-registration.html',
  styleUrl: './student-registration.css',
})
export class StudentRegistration {
  private fb = inject(NonNullableFormBuilder);
  private students = inject(StudentService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  readonly departments = inject(DepartmentService);

  readonly error = signal('');
  readonly done = signal(false);
  readonly submitted = signal(false);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    universityId: ['', [Validators.required, Validators.pattern(/^[0-9]{6,12}$/)]],
    email: ['', [Validators.required, Validators.email]],
    major: ['', Validators.required],
  });

  invalid(name: 'name' | 'universityId' | 'email' | 'major') {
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
    const result = this.students.register(this.form.getRawValue());
    if (!result.ok) {
      this.error.set(result.message);
      this.toast.error(result.message);
      return;
    }
    this.toast.success('Registration completed successfully.');
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (returnUrl && returnUrl.startsWith('/')) {
      this.router.navigateByUrl(returnUrl);
      return;
    }
    this.done.set(true);
  }
}
