import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { apiError } from '../../core/config/api';
import { ConfirmService } from '../../core/services/confirm';
import { RegistrationService } from '../../core/services/registration';
import { StudentService } from '../../core/services/student';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-my-courses',
  imports: [RouterLink, DatePipe],
  templateUrl: './my-courses.html',
  styleUrl: './my-courses.css',
})
export class MyCourses {
  readonly students = inject(StudentService);
  private registrationService = inject(RegistrationService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly loading = this.registrationService.loading;
  readonly lookupError = signal('');
  readonly expanded = signal<number | null>(null);

  readonly rows = computed(() => this.registrationService.registrations());

  readonly activeCredits = computed(() =>
    this.rows()
      .filter((r) => r.registrationstatus === 'Registered')
      .reduce((sum, r) => sum + (r.credithours ?? 0), 0),
  );

  constructor() {
    // load the registrations whenever the current student becomes known
    effect(() => {
      const id = this.students.currentId();
      // untracked: only currentId may re-run this effect, not signals read while loading
      if (id) untracked(() => this.registrationService.loadForStudent(id));
    });
  }

  lookup(event: Event, input: HTMLInputElement) {
    event.preventDefault();
    const uid = input.value.trim();
    if (!uid) {
      this.lookupError.set('Enter your university ID.');
      return;
    }
    this.students.findByUniversityId(uid).subscribe({
      next: (student) => {
        this.lookupError.set('');
        this.students.setCurrent(student);
      },
      error: () => this.lookupError.set('No student found with this university ID.'),
    });
  }

  switchStudent() {
    this.students.setCurrent(null);
    this.registrationService.clear();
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
    this.registrationService.cancel(registrationId).subscribe({
      next: () => this.toast.success('Registration cancelled.'),
      error: (err) => this.toast.error(apiError(err, 'Could not cancel the registration.')),
    });
  }
}