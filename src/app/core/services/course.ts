import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { Course, CourseInput } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7199/api/Course';

  readonly courses = signal<Course[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
 readonly featured = computed(() => this.courses().filter((c) => c.isfeatured === 1));

//
// private loaded = false;

// loadCourses(force = false) {
//   if (this.loaded && !force) return;
//   this.loaded = true;
//   this.loading.set(true);
//   this.error.set(null);
//   this.http.get<Course[]>(this.apiUrl).subscribe({
//     next: (list) => { this.courses.set(list); this.loading.set(false); },
//     error: () => {
//       this.loaded = false; // ليعيد المحاولة في المرة القادمة
//       this.error.set('تعذر تحميل المقررات، تأكد من تشغيل الـ API');
//       this.loading.set(false);
//     },
//   });
// }
  loadCourses() {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<Course[]>(this.apiUrl).subscribe({
      next: (list) => {
        this.courses.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('تعذر تحميل المقررات، تأكد من تشغيل الـ API');
        this.loading.set(false);
      },
    });
  }

  getCourseById(id: number) {
    return this.http.get<Course>(`${this.apiUrl}/${id}`);
  }

  createCourse(course: CourseInput) {
    return this.http.post<Course>(this.apiUrl, course).pipe(tap(() => this.loadCourses()));
  }

 updateCourse(id: number, course: CourseInput) {
  return this.http
    .put<void>(`${this.apiUrl}/${id}`, { courseid: id, ...course })
    .pipe(tap(() => this.loadCourses()));
}

  deleteCourse(id: number) {
    return this.http
      .delete<void>(`${this.apiUrl}/${id}`)
     .pipe(tap(() => this.courses.update((list) => list.filter((c) => c.courseid !== id))));
  }
  countInDepartment(departmentId: number) {
  return this.courses().filter((c) => c.departmentid === departmentId).length;
}
codeTaken(code: string, exceptId?: number) {
  return this.courses().some(
    (c) => c.coursecode.toLowerCase() === code.trim().toLowerCase() && c.courseid !== exceptId,
  );
}




}