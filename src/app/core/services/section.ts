import { Service } from '@angular/core';
import { SECTIONS } from '../data/mock-data';
import { nextId, persisted } from '../data/persisted';
import { Section } from '../models/models';

@Service()
export class SectionService {
  readonly sections = persisted<Section>('sections', SECTIONS);

  byId(id: number) {
    return this.sections().find((s) => s.id === id);
  }

  forCourse(courseId: number) {
    return this.sections().filter((s) => s.courseId === courseId);
  }

  seatsLeft(s: Section) {
    return Math.max(0, s.capacity - s.enrolled);
  }

  seatsLeftForCourse(courseId: number) {
    return this.forCourse(courseId).reduce((sum, s) => sum + this.seatsLeft(s), 0);
  }

  /** Called by the registration service when a seat is taken (+1) or released (-1). */
  adjust(sectionId: number, delta: number) {
    this.sections.update((l) =>
      l.map((s) => (s.id === sectionId ? { ...s, enrolled: Math.max(0, s.enrolled + delta) } : s)),
    );
  }

  save(value: Omit<Section, 'id' | 'enrolled'>, id?: number) {
    if (id) {
      this.sections.update((l) => l.map((s) => (s.id === id ? { ...s, ...value } : s)));
    } else {
      this.sections.update((l) => [...l, { id: nextId(l), enrolled: 0, ...value }]);
    }
  }

  remove(id: number) {
    this.sections.update((l) => l.filter((s) => s.id !== id));
  }
}
