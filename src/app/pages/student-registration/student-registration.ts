import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiError } from '../../core/config/api';
import { DepartmentService } from '../../core/services/department';
import { StudentService } from '../../core/services/student';
import { ToastService } from '../../core/services/toast';
import { Ripple } from '../../shared/fx/ripple';

@Component({
  selector: 'app-student-registration',
  imports: [ReactiveFormsModule, RouterLink, Ripple],
  templateUrl: './student-registration.html',
  styleUrl: './student-registration.css',
})
export class StudentRegistration implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  private students = inject(StudentService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  readonly departments = inject(DepartmentService);

  readonly error = signal('');
  readonly done = signal(false);
  readonly saving = signal(false);
  readonly submitted = signal(false);

  readonly form = this.fb.group({
    fullname: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    universityid: ['', [Validators.required, Validators.maxLength(20)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    departmentid: [0, [Validators.required, Validators.min(1)]], // the major
  });

  ngOnInit() {
    this.departments.loadDepartments();
  }

  invalid(name: 'fullname' | 'universityid' | 'email' | 'departmentid') {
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
    this.saving.set(true);
    this.students.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success('Registration completed successfully.');
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        if (returnUrl && returnUrl.startsWith('/')) {
          this.router.navigateByUrl(returnUrl);
          return;
        }
        this.done.set(true);
      },
      error: (err) => {
        this.saving.set(false);
        const message = apiError(err, 'Could not create your student record.');
        this.error.set(message);
        this.toast.error(message);
      },
    });
  }
}
