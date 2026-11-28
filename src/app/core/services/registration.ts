import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Registration, RegistrationRequest } from '../models/models';

/**
 * All the business rules (seat check, duplicate course, cancel) live in
 * REGISTRATION_PACKAGE; the API returns their error message when a rule fails.
 */
@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/Registrations`;

  readonly registrations = signal<Registration[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly activeCount = computed(
    () => this.registrations().filter((r) => r.registrationstatus === 'Registered').length,
  );

  /** Admin: every registration. */
  loadAll() {
    this.fetch(this.apiUrl);
  }

  /** Public: the registrations of one student. */
  loadForStudent(studentId: number) {
    this.fetch(`${this.apiUrl}/Student/${studentId}`);
  }

  private fetch(url: string) {
    this.loading.set(true);
    this.error.set(null);
    this.registrations.set([]); // the admin list and one student's list share this signal: never show the other's rows
    this.http.get<Registration[]>(url).subscribe({
      next: (list) => {
        this.registrations.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load registrations. Make sure the API is running.');
        this.loading.set(false);
      },
    });
  }

  register(request: RegistrationRequest) {
    return this.http.post<{ registrationid: number }>(this.apiUrl, request);
  }

  cancel(registrationId: number) {
    return this.http.put<void>(`${this.apiUrl}/${registrationId}/cancel`, {}).pipe(
      tap(() =>
        this.registrations.update((l) =>
          l.map((r) => (r.registrationid === registrationId ? { ...r, registrationstatus: 'Cancelled' } : r)),
        ),
      ),
    );
  }
}
