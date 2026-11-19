import { Component, computed, inject, signal } from '@angular/core';
import { ConfirmService } from '../../core/services/confirm';
import { CourseService } from '../../core/services/course';
import { RegistrationService } from '../../core/services/registration';
import { SectionService } from '../../core/services/section';
import { StudentService } from '../../core/services/student';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-manage-registrations',
  templateUrl: './manage-registrations.html',
  styleUrl: './manage-registrations.css',
})
export class ManageRegistrations {
  private registrationService = inject(RegistrationService);
  private students = inject(StudentService);
  private courses = inject(CourseService);
  private sections = inject(SectionService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly status = signal('');

  readonly rows = computed(() => {
    const wanted = this.status();
    return this.registrationService
      .registrations()
      .filter((r) => !wanted || r.status === wanted)
      .map((r) => {
        const section = this.sections.byId(r.sectionId);
        return {
          reg: r,
          student: this.students.byId(r.studentId),
          section,
          course: section ? this.courses.byId(section.courseId) : undefined,
        };
      })
      .sort((a, b) => b.reg.id - a.reg.id);
  });

  async cancel(id: number, label: string) {
    const ok = await this.confirmService.ask(`Cancel the registration of ${label}? The seat will be released.`, {
      title: 'Cancel registration',
      confirmLabel: 'Cancel registration',
    });
    if (!ok) return;
    const r = this.registrationService.cancel(id);
    r.ok ? this.toast.success(r.message) : this.toast.error(r.message);
  }

  restore(id: number) {
    const r = this.registrationService.restore(id);
    r.ok ? this.toast.success(r.message) : this.toast.error(r.message);
  }
}
