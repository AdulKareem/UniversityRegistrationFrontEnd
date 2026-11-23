import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { ToastService } from '../../core/services/toast';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiError } from '../../core/config/api';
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
    coursecode: ['', [Validators.required, Validators.maxLength(20)]],
    coursename: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    departmentid: [0, [Validators.required, Validators.min(1)]],
    credithours: [3, [Validators.required, Validators.min(1), Validators.max(6)]],
    coursedescription: ['', [Validators.maxLength(1000)]], // optional in the database
    isfeatured: [false],
  });

  constructor() {
    // the course list is needed so codeTaken() can check it; departments fill the dropdown
    this.courses.loadCourses();
    this.departments.loadDepartments();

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
      coursedescription: raw.coursedescription.trim() || null,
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
    this.error.set(apiError(err, 'Could not save the course. Please try again.'));
  },
});
  }
}