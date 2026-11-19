import { Service, computed, signal } from '@angular/core';
import { STUDENTS } from '../data/mock-data';
import { nextId, persisted } from '../data/persisted';
import { Result, Student } from '../models/models';

const CURRENT_KEY = 'ucr.v1.currentStudent';

@Service()
export class StudentService {
  readonly students = persisted<Student>('students', STUDENTS);
  private readonly currentId = signal<number | null>(this.readCurrent());
  readonly current = computed(() => this.students().find((s) => s.id === this.currentId()) ?? null);

  private readCurrent(): number | null {
    try {
      const raw = localStorage.getItem(CURRENT_KEY);
      return raw ? Number(raw) : null;
    } catch {
      return null;
    }
  }

  setCurrent(id: number | null) {
    this.currentId.set(id);
    try {
      if (id === null) localStorage.removeItem(CURRENT_KEY);
      else localStorage.setItem(CURRENT_KEY, String(id));
    } catch {
      /* ignore */
    }
  }

  byId(id: number) {
    return this.students().find((s) => s.id === id);
  }

  findByUniversityId(universityId: string) {
    return this.students().find((s) => s.universityId === universityId.trim());
  }

  idTaken(universityId: string, exceptId?: number) {
    return this.students().some((s) => s.universityId === universityId.trim() && s.id !== exceptId);
  }

  /** Student self-registration. Rejects duplicate university IDs. */
  register(value: Omit<Student, 'id'>): Result & { student?: Student } {
    if (this.idTaken(value.universityId)) {
      return { ok: false, message: 'This university ID is already registered.' };
    }
    const student: Student = { id: nextId(this.students()), ...value, universityId: value.universityId.trim() };
    this.students.update((l) => [...l, student]);
    this.setCurrent(student.id);
    return { ok: true, message: 'Registration completed successfully.', student };
  }

  update(id: number, value: Omit<Student, 'id'>): Result {
    if (this.idTaken(value.universityId, id)) {
      return { ok: false, message: 'Another student already uses this university ID.' };
    }
    this.students.update((l) => l.map((s) => (s.id === id ? { ...s, ...value } : s)));
    return { ok: true, message: 'Student updated.' };
  }

  remove(id: number) {
    this.students.update((l) => l.filter((s) => s.id !== id));
    if (this.currentId() === id) this.setCurrent(null);
  }
}
