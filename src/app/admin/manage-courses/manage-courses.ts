import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { apiError } from '../../core/config/api';
import { Course } from '../../core/models/models';
import { ConfirmService } from '../../core/services/confirm';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-manage-courses',
  imports: [RouterLink],
  templateUrl: './manage-courses.html',
  styleUrl: './manage-courses.css',
})
export class ManageCourses implements OnInit {
  readonly courseService = inject(CourseService);
  private departments = inject(DepartmentService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly q = signal('');
  readonly rows = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.courseService
      .courses()
      .filter((c) => !q || c.coursename.toLowerCase().includes(q) || c.coursecode.toLowerCase().includes(q));
  });

  ngOnInit() {
    this.courseService.loadCourses();
    this.departments.loadDepartments();
  }

  departmentName(c: Course) {
    return c.departmentname ?? this.departments.nameOf(c.departmentid);
  }

  async remove(course: Course) {
    const ok = await this.confirmService.ask(`Delete ${course.coursecode} - ${course.coursename}?`, {
      title: 'Delete course',
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    this.courseService.deleteCourse(course.courseid).subscribe({
      next: () => this.toast.success('Course deleted.'),
      // the database refuses when the course still has sections
      error: (err) => this.toast.error(apiError(err, 'Could not delete the course.')),
    });
  }
}
