import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmService } from '../../core/services/confirm';
import { DepartmentService } from '../../core/services/department';
import { RegistrationService } from '../../core/services/registration';
import { StudentService } from '../../core/services/student';
import { ToastService } from '../../core/services/toast';
import { Student } from '../../core/models/models';

@Component({
  selector: 'app-manage-students',
  imports: [ReactiveFormsModule],
  templateUrl: './manage-students.html',
  styleUrl: './manage-students.css',
})
export class ManageStudents {
  private fb = inject(NonNullableFormBuilder);
  readonly studentService = inject(StudentService);
  readonly departments = inject(DepartmentService);
  private registrations = inject(RegistrationService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly q = signal('');
  readonly editing = signal<number | null>(null);
  readonly submitted = signal(false);

  readonly rows = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.studentService
      .students()
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.universityId.includes(q) || s.email.toLowerCase().includes(q));
  });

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

  openEdit(s: Student) {
    this.editing.set(s.id);
    this.submitted.set(false);
    this.form.reset({ name: s.name, universityId: s.universityId, email: s.email, major: s.major });
  }

  close() {
    this.editing.set(null);
  }

  save() {
    this.submitted.set(true);
    const id = this.editing();
    if (id === null) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const result = this.studentService.update(id, this.form.getRawValue());
    if (!result.ok) {
      this.toast.error(result.message);
      return;
    }
    this.toast.success(result.message);
    this.close();
  }

  async remove(s: Student) {
    const ok = await this.confirmService.ask(`Delete ${s.name} and all of their registrations?`, { title: 'Delete student', confirmLabel: 'Delete' });
    if (!ok) return;
    this.registrations.removeForStudent(s.id);
    this.studentService.remove(s.id);
    this.toast.success('Student deleted.');
    if (this.editing() === s.id) this.close();
  }
}
