import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Registration, RegistrationRequest } from '../models/models';
import { CourseService } from './course';
import { SectionService } from './section';
import { StudentService } from './student';

/**
 * All the business rules (seat check, duplicate course, cancel) live in
 * REGISTRATION_PACKAGE; the API returns their error message when a rule fails.
 */
@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private http = inject(HttpClient);
  private courseService = inject(CourseService);
  private sectionService = inject(SectionService);
  private studentService = inject(StudentService);
  private apiUrl = `${API_URL}/Registrations`;

  private rawRegistrations = signal<Registration[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  /** Registrations joined with student, section and course data. */
  readonly registrations = computed<Registration[]>(() => {
    const sections = this.sectionService.sections();
    const courses = this.courseService.courses();
    const students = this.studentService.students();
    const current = this.studentService.current();

    return this.rawRegistrations().map((r) => {
      const section = sections.find((s) => s.sectionid === r.sectionid);
      const course = courses.find((c) => c.courseid === section?.courseid);
      const student =
        students.find((s) => s.studentid === r.studentid) ??
        (current?.studentid === r.studentid ? current : undefined);

      return {
        ...r,
        studentname: student?.fullname ?? r.studentname,
        universityid: student?.universityid ?? r.universityid,
        sectionnumber: section?.sectionnumber ?? r.sectionnumber,
        courseid: section?.courseid ?? r.courseid,
        coursecode: course?.coursecode ?? r.coursecode,
        coursename: course?.coursename ?? r.coursename,
        credithours: course?.credithours ?? r.credithours,
        departmentname: course?.departmentname ?? r.departmentname,
        instructorname: section?.instructorname ?? r.instructorname,
      };
    });
  });

  readonly activeCount = computed(
    () => this.registrations().filter((r) => r.registrationstatus === 'Registered').length,
  );

  /** Admin: every registration. */
  loadAll() {
    this.studentService.loadStudents();
    this.fetch(this.apiUrl);
  }

  /** Public: the registrations of one student. */
  loadForStudent(studentId: number) {
    this.fetch(`${this.apiUrl}/Student/${studentId}`);
  }

  /** Empty the shared list. */
  clear() {
    this.rawRegistrations.set([]);
  }

  private fetch(url: string) {
    // also loads courses and instructors
    this.sectionService.loadSections();

    this.loading.set(true);
    this.error.set(null);
    this.clear(); // the admin list and one student's list share this signal: never show the other's rows
    this.http.get<Registration[]>(url).subscribe({
      next: (list) => {
        this.rawRegistrations.set(list);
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
        this.rawRegistrations.update((l) =>
          l.map((r) => (r.registrationid === registrationId ? { ...r, registrationstatus: 'Cancelled' } : r)),
        ),
      ),
    );
  }
}