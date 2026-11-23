import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { apiError } from '../../core/config/api';
import { Department } from '../../core/models/models';
import { ConfirmService } from '../../core/services/confirm';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-manage-departments',
  imports: [ReactiveFormsModule],
  templateUrl: './manage-departments.html',
  styleUrl: './manage-departments.css',
})
export class ManageDepartments implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  readonly departmentService = inject(DepartmentService);
  private courses = inject(CourseService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly editing = signal<number | null>(null);
  readonly formOpen = signal(false);
  readonly submitted = signal(false);
  readonly saving = signal(false);

  readonly form = this.fb.group({
    departmentname: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
  });

  ngOnInit() {
    this.departmentService.loadDepartments();
    this.courses.loadCourses();
  }

  count(d: Department) {
    return d.coursecount ?? this.courses.countInDepartment(d.departmentid);
  }

  invalid(name: 'departmentname') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  openNew() {
    this.editing.set(null);
    this.form.reset({ departmentname: '' });
    this.submitted.set(false);
    this.formOpen.set(true);
  }

  openEdit(d: Department) {
    this.editing.set(d.departmentid);
    this.form.reset({ departmentname: d.departmentname });
    this.submitted.set(false);
    this.formOpen.set(true);
  }

  close() {
    this.formOpen.set(false);
  }

  save() {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const id = this.editing();
    const value = this.form.getRawValue();
    this.saving.set(true);
    const request: Observable<unknown> = id
      ? this.departmentService.updateDepartment(id, value)
      : this.departmentService.createDepartment(value);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(id ? 'Department updated.' : 'Department added.');
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(apiError(err, 'Could not save the department.'));
      },
    });
  }

  async remove(d: Department) {
    const ok = await this.confirmService.ask(`Delete the department "${d.departmentname}"?`, {
      title: 'Delete department',
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    this.departmentService.deleteDepartment(d.departmentid).subscribe({
      next: () => this.toast.success('Department deleted.'),
      // the database refuses when it still has courses, instructors or students
      error: (err) => this.toast.error(apiError(err, 'Could not delete the department.')),
    });
  }
}
