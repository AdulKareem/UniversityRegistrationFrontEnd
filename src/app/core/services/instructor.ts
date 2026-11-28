import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Instructor, InstructorInput } from '../models/models';

/** Instructors: read (also used by the section form) plus create / update / delete for the admin page. */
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
    this.http.get<Instructor[]>(this.apiUrl).subscribe({
      next: (list) => {
        this.instructors.set(list);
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
