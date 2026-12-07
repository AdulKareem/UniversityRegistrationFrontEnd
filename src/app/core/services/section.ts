import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, of, tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Section, SectionInput, SectionSchedule, SectionScheduleInput } from '../models/models';
import { CourseService } from './course';
import { InstructorService } from './instructor';

@Injectable({ providedIn: 'root' })
export class SectionService {
  private http = inject(HttpClient);
  private courseService = inject(CourseService);
  private instructorService = inject(InstructorService);
  private apiUrl = `${API_URL}/Sections`;

  private rawSections = signal<Section[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  /** Sections joined with course and instructor names. */
  readonly sections = computed<Section[]>(() => {
    const courses = this.courseService.courses();
    const instructors = this.instructorService.instructors();

    return this.rawSections().map((s) => {
      const course = courses.find((c) => c.courseid === s.courseid);
      const instructor = instructors.find((i) => i.instructorid === s.instructorid);
      return {
        ...s,
        coursecode: course?.coursecode ?? s.coursecode,
        coursename: course?.coursename ?? s.coursename,
        instructorname: instructor?.fullname ?? s.instructorname,
      };
    });
  });

  loadSections() {
    // names come from these two lists, so load them for any page that shows sections
    this.courseService.loadCourses();
    this.instructorService.loadInstructors();

    this.loading.set(true);
    this.error.set(null);
    this.http.get<Section[]>(this.apiUrl).subscribe({
      next: (list) => {
        this.rawSections.set(list);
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
      .pipe(tap(() => this.rawSections.update((l) => l.filter((s) => s.sectionid !== id))));
  }
}