import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmService } from '../../core/services/confirm';
import { CourseService } from '../../core/services/course';
import { SectionService } from '../../core/services/section';
import { ToastService } from '../../core/services/toast';
import { Section } from '../../core/models/models';

@Component({
  selector: 'app-manage-sections',
  imports: [ReactiveFormsModule],
  templateUrl: './manage-sections.html',
  styleUrl: './manage-sections.css',
})
export class ManageSections {
  private fb = inject(NonNullableFormBuilder);
  readonly sectionService = inject(SectionService);
  readonly courseService = inject(CourseService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly editing = signal<Section | null>(null);
  readonly formOpen = signal(false);
  readonly submitted = signal(false);
  readonly filter = signal('');

  readonly rows = computed(() => {
    const f = Number(this.filter());
    return this.sectionService
      .sections()
      .filter((s) => !f || s.courseId === f)
      .map((s) => ({ section: s, course: this.courseService.byId(s.courseId) }));
  });

  readonly form = this.fb.group({
    courseId: [0, [Validators.required, Validators.min(1)]],
    name: ['', Validators.required],
    instructor: ['', [Validators.required, Validators.minLength(3)]],
    schedule: ['', Validators.required],
    capacity: [30, [Validators.required, Validators.min(1), Validators.max(500)]],
  });

  invalid(name: 'courseId' | 'name' | 'instructor' | 'schedule' | 'capacity') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  openNew() {
    this.editing.set(null);
    this.form.reset({ courseId: 0, name: '', instructor: '', schedule: '', capacity: 30 });
    this.submitted.set(false);
    this.formOpen.set(true);
  }

  openEdit(s: Section) {
    this.editing.set(s);
    this.form.reset({ courseId: s.courseId, name: s.name, instructor: s.instructor, schedule: s.schedule, capacity: s.capacity });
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
    const value = this.form.getRawValue();
    const current = this.editing();
    if (current && value.capacity < current.enrolled) {
      this.toast.error(`Capacity cannot be lower than the ${current.enrolled} students already enrolled.`);
      return;
    }
    this.sectionService.save(value, current?.id);
    this.toast.success(current ? 'Section updated.' : 'Section added.');
    this.close();
  }

  async remove(s: Section) {
    if (s.enrolled > 0) {
      this.toast.error('This section has registered students. Cancel their registrations first.');
      return;
    }
    const ok = await this.confirmService.ask(`Delete ${s.name}?`, { title: 'Delete section', confirmLabel: 'Delete' });
    if (!ok) return;
    this.sectionService.remove(s.id);
    this.toast.success('Section deleted.');
  }
}
