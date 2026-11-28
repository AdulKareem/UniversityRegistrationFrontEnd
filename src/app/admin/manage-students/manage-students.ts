import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { apiError } from '../../core/config/api';
import { Student } from '../../core/models/models';
import { ConfirmService } from '../../core/services/confirm';
import { DepartmentService } from '../../core/services/department';
import { StudentService } from '../../core/services/student';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-manage-students',
  imports: [ReactiveFormsModule],
  templateUrl: './manage-students.html',
  styleUrl: './manage-students.css',
})
export class ManageStudents implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  readonly studentService = inject(StudentService);
  readonly departments = inject(DepartmentService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly q = signal('');
  readonly editing = signal<number | null>(null);
  readonly formOpen = signal(false);
  readonly submitted = signal(false);
  readonly saving = signal(false);

  readonly rows = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.studentService
      .students()
      .filter((s) => !q || s.fullname.toLowerCase().includes(q) || s.universityid.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
  });

  readonly form = this.fb.group({
    fullname: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    universityid: ['', [Validators.required, Validators.maxLength(20)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    departmentid: [0, [Validators.required, Validators.min(1)]],
  });

  ngOnInit() {
    this.studentService.loadStudents();
    this.departments.loadDepartments();
  }

  invalid(name: 'fullname' | 'universityid' | 'email' | 'departmentid') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  openNew() {
    this.editing.set(null);
    this.submitted.set(false);
    this.form.reset({ fullname: '', universityid: '', email: '', departmentid: 0 });
    this.formOpen.set(true);
  }

  openEdit(s: Student) {
    this.editing.set(s.studentid);
    this.submitted.set(false);
    this.form.reset({ fullname: s.fullname, universityid: s.universityid, email: s.email, departmentid: s.departmentid });
    this.formOpen.set(true);
  }

  close() {
    this.editing.set(null);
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
    const request: Observable<unknown> = id !== null ? this.studentService.update(id, value) : this.studentService.create(value);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(id !== null ? 'Student updated.' : 'Student added.');
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(apiError(err, 'Could not save the student.'));
      },
    });
  }

  async remove(s: Student) {
    const ok = await this.confirmService.ask(`Delete ${s.fullname}?`, { title: 'Delete student', confirmLabel: 'Delete' });
    if (!ok) return;
    this.studentService.remove(s.studentid).subscribe({
      next: () => {
        this.toast.success('Student deleted.');
        if (this.editing() === s.studentid) this.close();
      },
      // the database refuses when the student still has registrations
      error: (err) => this.toast.error(apiError(err, 'Could not delete the student.')),
    });
  }
}
