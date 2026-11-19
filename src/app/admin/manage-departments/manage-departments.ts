import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmService } from '../../core/services/confirm';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { ToastService } from '../../core/services/toast';
import { Department } from '../../core/models/models';

@Component({
  selector: 'app-manage-departments',
  imports: [ReactiveFormsModule],
  templateUrl: './manage-departments.html',
  styleUrl: './manage-departments.css',
})
export class ManageDepartments {
  private fb = inject(NonNullableFormBuilder);
  readonly departmentService = inject(DepartmentService);
  private courses = inject(CourseService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly editing = signal<number | null>(null);
  readonly formOpen = signal(false);
  readonly submitted = signal(false);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
  });

  count(id: number) {
    return this.courses.countInDepartment(id);
  }

  invalid(name: 'name' | 'description') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  openNew() {
    this.editing.set(null);
    this.form.reset({ name: '', description: '' });
    this.submitted.set(false);
    this.formOpen.set(true);
  }

  openEdit(d: Department) {
    this.editing.set(d.id);
    this.form.reset({ name: d.name, description: d.description });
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
    const id = this.editing() ?? undefined;
    this.departmentService.save(this.form.getRawValue(), id);
    this.toast.success(id ? 'Department updated.' : 'Department added.');
    this.close();
  }

  async remove(d: Department) {
    if (this.count(d.id) > 0) {
      this.toast.error(`${d.name} still has courses. Move or delete them first.`);
      return;
    }
    const ok = await this.confirmService.ask(`Delete the department "${d.name}"?`, { title: 'Delete department', confirmLabel: 'Delete' });
    if (!ok) return;
    this.departmentService.remove(d.id);
    this.toast.success('Department deleted.');
  }
}
