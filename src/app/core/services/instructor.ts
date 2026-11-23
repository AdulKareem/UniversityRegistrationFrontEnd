import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Instructor, InstructorInput } from '../models/models';

/**
 * Instructors: read (used by the section form too) plus create / update / delete
 * for the admin page. Same pattern as DepartmentService and CourseService.
 */
/** Reads the first key that exists, ignoring upper / lower case (Oracle may send FULLNAME). */
function pick(raw: Record<string, unknown>, ...names: string[]): unknown {
  const keys = Object.keys(raw);
  for (const name of names) {
    const key = keys.find((k) => k.toLowerCase() === name);
    if (key !== undefined && raw[key] != null) return raw[key];
  }
  return undefined;
}

/**
 * ONE place that maps the API's JSON to the Instructor model.
 * If your API uses another field name, add it to the list for that field.
 */
function toInstructor(raw: Record<string, unknown>): Instructor {
  // EF can send the department as a nested object (department: { departmentname }) instead of a text field
  const dept = pick(raw, 'department');
  const deptName =
    pick(raw, 'departmentname') ??
    (dept && typeof dept === 'object' ? pick(dept as Record<string, unknown>, 'departmentname') : undefined);
  const sections = pick(raw, 'sections');
  return {
    instructorid: Number(pick(raw, 'instructorid', 'id')),
    fullname: String(pick(raw, 'fullname', 'instructorname', 'name', 'full_name') ?? ''),
    email: String(pick(raw, 'email', 'instructoremail') ?? ''),
    departmentid: Number(pick(raw, 'departmentid', 'deptid')),
    departmentname: typeof deptName === 'string' ? deptName : undefined,
    sectioncount: Array.isArray(sections) ? sections.length : undefined,
  };
}

@Injectable({ providedIn: 'root' })
export class InstructorService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/Instructor`;

  readonly instructors = signal<Instructor[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  loadInstructors() {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<Record<string, unknown>[]>(this.apiUrl).subscribe({
      next: (list) => {
        this.instructors.set(list.map(toInstructor));
        this.loading.set(false);
      },
      error: () => {
        this.instructors.set([]);
        this.error.set('Could not load instructors. Make sure the API is running.');
        this.loading.set(false);
      },
    });
  }

  byId(id: number) {
    return this.instructors().find((i) => i.instructorid === id);
  }

  forDepartment(departmentId: number) {
    return this.instructors().filter((i) => i.departmentid === departmentId);
  }

  /** Client-side duplicate check; the database stays the final judge. */
  emailTaken(email: string, exceptId?: number) {
    const wanted = email.trim().toLowerCase();
    return this.instructors().some((i) => i.email.toLowerCase() === wanted && i.instructorid !== exceptId);
  }

  createInstructor(value: InstructorInput) {
    return this.http.post<Instructor>(this.apiUrl, value).pipe(tap(() => this.loadInstructors()));
  }

  updateInstructor(id: number, value: InstructorInput) {
    return this.http
      .put<void>(`${this.apiUrl}/${id}`, { instructorid: id, ...value })
      .pipe(tap(() => this.loadInstructors()));
  }

  deleteInstructor(id: number) {
    return this.http
      .delete<void>(`${this.apiUrl}/${id}`)
      .pipe(tap(() => this.instructors.update((list) => list.filter((i) => i.instructorid !== id))));
  }
}
