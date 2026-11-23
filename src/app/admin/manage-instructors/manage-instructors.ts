import { Component, OnInit, computed, inject, linkedSignal, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { apiError } from '../../core/config/api';
import { Instructor } from '../../core/models/models';
import { ConfirmService } from '../../core/services/confirm';
import { DepartmentService } from '../../core/services/department';
import { InstructorService } from '../../core/services/instructor';
import { SectionService } from '../../core/services/section';
import { ToastService } from '../../core/services/toast';
import { Pagination } from '../../shared/pagination/pagination';

@Component({
  selector: 'app-manage-instructors',
  imports: [ReactiveFormsModule, Pagination],
  templateUrl: './manage-instructors.html',
})
export class ManageInstructors implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  readonly instructorService = inject(InstructorService);
  readonly departmentService = inject(DepartmentService);
  private sectionService = inject(SectionService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly editing = signal<number | null>(null);
  readonly formOpen = signal(false);
  readonly submitted = signal(false);
  readonly saving = signal(false);

  // search + pagination (the page returns to 1 whenever the search text changes)
  readonly q = signal('');
  readonly pageSize = 10;
  readonly page = linkedSignal(() => {
    this.q();
    return 1;
  });

  readonly filtered = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.instructorService.instructors().filter(
      (i) =>
        !q ||
        i.fullname.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        this.departmentName(i).toLowerCase().includes(q),
    );
  });
  readonly current = computed(() => Math.min(this.page(), Math.max(1, Math.ceil(this.filtered().length / this.pageSize))));
  readonly paged = computed(() => {
    const start = (this.current() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  readonly form = this.fb.group({
    fullname: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    departmentid: [0, [Validators.required, Validators.min(1)]],
  });

  ngOnInit() {
    this.instructorService.loadInstructors();
    this.departmentService.loadDepartments();
    this.sectionService.loadSections();
  }

  departmentName(i: Instructor) {
    return i.departmentname ?? this.departmentService.nameOf(i.departmentid);
  }

  sectionCount(i: Instructor) {
    if (i.sectioncount !== undefined) return i.sectioncount;
    // by id, or by name when the sections API only sends INSTRUCTORNAME
    return this.sectionService
      .sections()
      .filter((s) => (s.instructorid != null ? s.instructorid === i.instructorid : s.instructorname === i.fullname)).length;
  }

  invalid(name: 'fullname' | 'email' | 'departmentid') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  /** the email is already used by another instructor */
  emailTaken() {
    const email = this.form.controls.email.value;
    return !!email && this.instructorService.emailTaken(email, this.editing() ?? undefined);
  }

  openNew() {
    this.editing.set(null);
    this.form.reset({ fullname: '', email: '', departmentid: 0 });
    this.submitted.set(false);
    this.formOpen.set(true);
  }

  openEdit(i: Instructor) {
    this.editing.set(i.instructorid);
    this.form.reset({ fullname: i.fullname, email: i.email, departmentid: i.departmentid });
    this.submitted.set(false);
    this.formOpen.set(true);
  }

  close() {
    this.formOpen.set(false);
  }

  save() {
    this.submitted.set(true);
    if (this.form.invalid || this.emailTaken()) {
      this.form.markAllAsTouched();
      return;
    }
    const id = this.editing();
    const value = this.form.getRawValue();
    this.saving.set(true);
    const request: Observable<unknown> = id
      ? this.instructorService.updateInstructor(id, value)
      : this.instructorService.createInstructor(value);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(id ? 'Instructor updated.' : 'Instructor added.');
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(apiError(err, 'Could not save the instructor.'));
      },
    });
  }

  async remove(i: Instructor) {
    const ok = await this.confirmService.ask(`Delete the instructor "${i.fullname}"?`, {
      title: 'Delete instructor',
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    this.instructorService.deleteInstructor(i.instructorid).subscribe({
      next: () => this.toast.success('Instructor deleted.'),
      // the database refuses while the instructor still teaches a section
      error: (err) => this.toast.error(apiError(err, 'Could not delete the instructor.')),
    });
  }
}
