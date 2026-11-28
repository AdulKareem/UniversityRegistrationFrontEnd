import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, of, tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Section, SectionInput, SectionSchedule, SectionScheduleInput } from '../models/models';

@Injectable({ providedIn: 'root' })
export class SectionService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/Sections`;

  readonly sections = signal<Section[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  loadSections() {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<Section[]>(this.apiUrl).subscribe({
      next: (list) => {
        this.sections.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load sections. Make sure the API is running.');
        this.loading.set(false);
      },
    });
  }

  byId(id: number) {
    return this.sections().find((s) => s.sectionid === id);
  }

  forCourse(courseId: number) {
    return this.sections().filter((s) => s.courseid === courseId);
  }

  /** Meeting times of one section: GET api/SectionSchedules/section/{sectionId}. */
  schedulesForSection(sectionId: number): Observable<SectionSchedule[]> {
    return this.http.get<SectionSchedule[]>(`${API_URL}/SectionSchedules/section/${sectionId}`);
  }

  /** Meeting times of several sections (one request per section, merged). A failing section yields no times. */
  schedulesForSections(sectionIds: number[]): Observable<SectionSchedule[]> {
    if (!sectionIds.length) return of([]);
    return forkJoin(
      sectionIds.map((id) => this.schedulesForSection(id).pipe(catchError(() => of([] as SectionSchedule[])))),
    ).pipe(map((lists) => lists.flat()));
  }

  createSchedule(value: SectionScheduleInput) {
    return this.http.post<SectionSchedule>(`${API_URL}/SectionSchedules`, value);
  }

  deleteSchedule(id: number) {
    return this.http.delete<void>(`${API_URL}/SectionSchedules/${id}`);
  }

  /** The database already computes AVAILABLESEATS; fall back to capacity - registered. */
  seatsLeft(s: Section) {
    return Math.max(0, s.availableseats ?? s.capacity - (s.registeredcount ?? 0));
  }

  seatsLeftForCourse(courseId: number) {
    return this.forCourse(courseId).reduce((sum, s) => sum + this.seatsLeft(s), 0);
  }

  createSection(value: SectionInput) {
    return this.http.post<Section>(this.apiUrl, value).pipe(tap(() => this.loadSections()));
  }

  updateSection(id: number, value: SectionInput) {
    return this.http
      .put<void>(`${this.apiUrl}/${id}`, { sectionid: id, ...value })
      .pipe(tap(() => this.loadSections()));
  }

  deleteSection(id: number) {
    return this.http
      .delete<void>(`${this.apiUrl}/${id}`)
      .pipe(tap(() => this.sections.update((l) => l.filter((s) => s.sectionid !== id))));
  }
}
