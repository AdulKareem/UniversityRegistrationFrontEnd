import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { ToastService } from '../../core/services/toast';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
@Component({
  selector: 'app-course-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './course-form.html',
  styleUrl: './course-form.css',
})
export class CourseForm {
  private fb = inject(NonNullableFormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private courses = inject(CourseService);
  private toast = inject(ToastService);
  readonly departments = inject(DepartmentService);

  readonly editId = Number(this.route.snapshot.paramMap.get('id')) || undefined;
  readonly submitted = signal(false);
  readonly saving = signal(false);
  readonly loadingCourse = signal(false);
  readonly error = signal('');
  readonly missing = signal(false);

  readonly form = this.fb.group({
    coursecode: ['', [Validators.required, Validators.maxLength(12)]],
    coursename: ['', [Validators.required, Validators.minLength(3)]],
    departmentid: [0, [Validators.required, Validators.min(1)]],
    credithours: [3, [Validators.required, Validators.min(1), Validators.max(6)]],
    coursedescription: ['', [Validators.required, Validators.minLength(10)]],
    isfeatured: [false],
  });

  constructor() {
    // needed so codeTaken() can check against the loaded list
    this.courses.loadCourses();

    if (this.editId) {
      this.loadingCourse.set(true);
      this.courses.getCourseById(this.editId).subscribe({
        next: (course) => {
          this.form.patchValue({
            coursecode: course.coursecode,
            coursename: course.coursename,
            departmentid: course.departmentid,
            credithours: course.credithours,
            coursedescription: course.coursedescription ?? '',
            isfeatured: course.isfeatured === 1,
          });
          this.loadingCourse.set(false);
        },
        error: () => {
          this.missing.set(true);
          this.loadingCourse.set(false);
        },
      });
    }
  }

  invalid(name: 'coursecode' | 'coursename' | 'departmentid' | 'credithours' | 'coursedescription') {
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

    const raw = this.form.getRawValue();
    if (this.courses.codeTaken(raw.coursecode, this.editId)) {
      this.error.set('Another course already uses this code.');
      return;
    }

    const value = {
      ...raw,
      coursecode: raw.coursecode.trim().toUpperCase(),
      isfeatured: raw.isfeatured ? 1 : 0, // the API stores 0/1, not true/false
    };

   this.saving.set(true);
const request: Observable<unknown> = this.editId
  ? this.courses.updateCourse(this.editId, value)
  : this.courses.createCourse(value);

request.subscribe({
  next: () => {
    this.saving.set(false);
    this.toast.success(this.editId ? 'Course updated.' : 'Course added.');
    this.router.navigate(['/admin/courses']);
  },
  error: (err: HttpErrorResponse) => {
    this.saving.set(false);
    this.error.set(
      err.error?.message ?? err.error?.title ?? 'Could not save the course. Please try again.',
    );
  },
});
  }
}