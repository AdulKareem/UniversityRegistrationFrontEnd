import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Student, StudentInput } from '../models/models';

const CURRENT_KEY = 'ucr.currentStudent';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/Student`;

  /** Admin list. */
  readonly students = signal<Student[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  /** The student using the public site (kept in the browser, loaded from the API). */
  readonly current = signal<Student | null>(null);
  readonly currentId = computed(() => this.current()?.studentid ?? null);

  constructor() {
    const id = this.readSavedId();
    if (id) this.restore(id);
  }

  private readSavedId(): number | null {
    try {
      const raw = localStorage.getItem(CURRENT_KEY);
      return raw ? Number(raw) : null;
    } catch {
      return null;
    }
  }

  private restore(id: number) {
    this.http.get<Student>(`${this.apiUrl}/${id}`).subscribe({
      next: (s) => this.current.set(s),
      error: () => this.setCurrent(null),
    });
  }

  setCurrent(student: Student | null) {
    this.current.set(student);
    try {
      if (student) localStorage.setItem(CURRENT_KEY, String(student.studentid));
      else localStorage.removeItem(CURRENT_KEY);
    } catch {
      /* storage blocked */
    }
  }

// // Load the list of students for the admin page.
  private normalize(raw: any): Student {
  const lower: any = {};
  for (const key of Object.keys(raw)) lower[key.toLowerCase()] = raw[key];
  return lower as Student;
}
// // Load the list of students for the admin page.
  loadStudents() {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<Student[]>(this.apiUrl).subscribe({
     next: (list) => {
  this.students.set(list.map((s) => this.normalize(s)));
  this.loading.set(false);
},
      error: () => {
        this.error.set('Could not load students. Make sure the API is running.');
        this.loading.set(false);
      },
    });
  }

  /** STUDENT_PACKAGE.GetStudentByUniversityID */
  findByUniversityId(universityId: string) {
    return this.http.get<Student>(`${this.apiUrl}/university/${encodeURIComponent(universityId.trim())}`);
  }

  /** Self-registration (STUDENT_PACKAGE.AddStudent). */
  register(value: StudentInput) {
    return this.http.post<Student>(this.apiUrl, value).pipe(tap((s) => this.setCurrent(s)));
  }

  update(id: number, value: StudentInput) {
    return this.http
      .put<void>(`${this.apiUrl}/${id}`, { studentid: id, ...value })
      .pipe(tap(() => this.loadStudents()));
  }

  remove(id: number) {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.students.update((l) => l.filter((s) => s.studentid !== id));
        if (this.currentId() === id) this.setCurrent(null);
      }),
    );
  }
}
