import { Service, computed, inject } from '@angular/core';
import { REGISTRATIONS } from '../data/mock-data';
import { nextId, persisted } from '../data/persisted';
import { Registration, Result } from '../models/models';
import { SectionService } from './section';

@Service()
export class RegistrationService {
  private sections = inject(SectionService);
  readonly registrations = persisted<Registration>('registrations', REGISTRATIONS);
  readonly activeCount = computed(() => this.registrations().filter((r) => r.status === 'Active').length);

  forStudent(studentId: number) {
    return this.registrations().filter((r) => r.studentId === studentId);
  }

  /** Validates seats and duplicates, then registers. */
  register(studentId: number, sectionId: number): Result {
    const section = this.sections.byId(sectionId);
    if (!section) return { ok: false, message: 'This section no longer exists.' };
    if (this.sections.seatsLeft(section) <= 0) {
      return { ok: false, message: 'This section is full. Please choose another section.' };
    }
    const sameCourse = this.registrations().some(
      (r) =>
        r.studentId === studentId &&
        r.status === 'Active' &&
        this.sections.byId(r.sectionId)?.courseId === section.courseId,
    );
    if (sameCourse) return { ok: false, message: 'You are already registered in a section of this course.' };

    this.registrations.update((l) => [
      ...l,
      { id: nextId(l), studentId, sectionId, date: new Date().toISOString().slice(0, 10), status: 'Active' },
    ]);
    this.sections.adjust(sectionId, +1);
    return { ok: true, message: 'You are registered. Good luck with the course!' };
  }

  cancel(id: number): Result {
    const reg = this.registrations().find((r) => r.id === id);
    if (!reg) return { ok: false, message: 'Registration not found.' };
    if (reg.status === 'Cancelled') return { ok: false, message: 'This registration is already cancelled.' };
    this.registrations.update((l) => l.map((r) => (r.id === id ? { ...r, status: 'Cancelled' } : r)));
    this.sections.adjust(reg.sectionId, -1);
    return { ok: true, message: 'Registration cancelled.' };
  }

  restore(id: number): Result {
    const reg = this.registrations().find((r) => r.id === id);
    const section = reg && this.sections.byId(reg.sectionId);
    if (!reg || !section) return { ok: false, message: 'Registration not found.' };
    if (reg.status === 'Active') return { ok: false, message: 'This registration is already active.' };
    if (this.sections.seatsLeft(section) <= 0) return { ok: false, message: 'The section is full now.' };
    this.registrations.update((l) => l.map((r) => (r.id === id ? { ...r, status: 'Active' } : r)));
    this.sections.adjust(reg.sectionId, +1);
    return { ok: true, message: 'Registration restored.' };
  }

  removeForStudent(studentId: number) {
    for (const r of this.forStudent(studentId)) {
      if (r.status === 'Active') this.sections.adjust(r.sectionId, -1);
    }
    this.registrations.update((l) => l.filter((r) => r.studentId !== studentId));
  }
}
