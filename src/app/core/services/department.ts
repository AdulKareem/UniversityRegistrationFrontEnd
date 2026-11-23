import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Department, DepartmentInput } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/Department`;

  readonly departments = signal<Department[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  loadDepartments() {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<Department[]>(this.apiUrl).subscribe({
      next: (list) => {
        this.departments.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load departments. Make sure the API is running.');
        this.loading.set(false);
      },
    });
  }

  byId(id: number) {
    return this.departments().find((d) => d.departmentid === id);
  }

  nameOf(id: number) {
    return this.byId(id)?.departmentname ?? '';
  }

  createDepartment(value: DepartmentInput) {
    return this.http.post<Department>(this.apiUrl, value).pipe(tap(() => this.loadDepartments()));
  }

  updateDepartment(id: number, value: DepartmentInput) {
    return this.http
      .put<void>(`${this.apiUrl}/${id}`, { departmentid: id, ...value })
      .pipe(tap(() => this.loadDepartments()));
  }

  deleteDepartment(id: number) {
    return this.http
      .delete<void>(`${this.apiUrl}/${id}`)
      .pipe(tap(() => this.departments.update((l) => l.filter((d) => d.departmentid !== id))));
  }
}
