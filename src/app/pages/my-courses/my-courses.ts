import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfirmService } from '../../core/services/confirm';
import { CourseService } from '../../core/services/course';
import { RegistrationService } from '../../core/services/registration';
import { SectionService } from '../../core/services/section';
import { StudentService } from '../../core/services/student';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-my-courses',
  imports: [RouterLink],
  templateUrl: './my-courses.html',
  styleUrl: './my-courses.css',
})
export class MyCourses {
  readonly students = inject(StudentService);
  private registrations = inject(RegistrationService);
  private courses = inject(CourseService);
  private sections = inject(SectionService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly lookupError = signal('');
  readonly expanded = signal<number | null>(null);

  readonly rows = computed(() => {
    const student = this.students.current();
    if (!student) return [];
    return this.registrations
      .forStudent(student.id)
      .map((r) => {
        const section = this.sections.byId(r.sectionId);
        const course = section ? this.courses.byId(section.courseId) : undefined;
        return { reg: r, section, course };
      })
      .filter((x) => x.section && x.course)
      .sort((a, b) => b.reg.id - a.reg.id);
  });

  readonly activeCredits = computed(() =>
    this.rows()
      .filter((r) => r.reg.status === 'Active')
      .reduce((sum, r) => sum + (r.course?.creditHours ?? 0), 0),
  );

  lookup(event: Event, input: HTMLInputElement) {
    event.preventDefault();
    const found = this.students.findByUniversityId(input.value);
    if (!found) {
      this.lookupError.set('No student found with this university ID.');
      return;
    }
    this.lookupError.set('');
    this.students.setCurrent(found.id);
  }

  switchStudent() {
    this.students.setCurrent(null);
    this.expanded.set(null);
  }

  toggle(id: number) {
    this.expanded.update((current) => (current === id ? null : id));
  }

  async cancel(registrationId: number, courseName: string) {
    const ok = await this.confirmService.ask(`Cancel your registration in ${courseName}? Your seat will be released.`, {
      title: 'Cancel registration',
      confirmLabel: 'Cancel registration',
    });
    if (!ok) return;
    const result = this.registrations.cancel(registrationId);
    if (result.ok) this.toast.success(result.message);
    else this.toast.error(result.message);
  }
}
