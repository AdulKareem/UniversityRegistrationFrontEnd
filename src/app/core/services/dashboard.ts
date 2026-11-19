import { Service, computed, inject } from '@angular/core';
import { CourseService } from './course';
import { DepartmentService } from './department';
import { RegistrationService } from './registration';
import { SectionService } from './section';
import { StudentService } from './student';

@Service()
export class DashboardService {
  private courses = inject(CourseService);
  private departments = inject(DepartmentService);
  private sections = inject(SectionService);
  private students = inject(StudentService);
  private registrations = inject(RegistrationService);

  readonly stats = computed(() => {
    const sections = this.sections.sections();
    const full = sections.filter((s) => s.enrolled >= s.capacity).length;
    return {
      students: this.students.students().length,
      courses: this.courses.courses().length,
      sections: sections.length,
      registrations: this.registrations.activeCount(),
      withSeats: sections.length - full,
      full,
    };
  });

  /** Active registrations grouped by department (for the dashboard chart). */
  readonly byDepartment = computed(() => {
    const counts = new Map<number, number>();
    for (const r of this.registrations.registrations()) {
      if (r.status !== 'Active') continue;
      const courseId = this.sections.byId(r.sectionId)?.courseId;
      const deptId = courseId ? this.courses.byId(courseId)?.departmentId : undefined;
      if (deptId) counts.set(deptId, (counts.get(deptId) ?? 0) + 1);
    }
    const rows = this.departments.departments().map((d) => ({ name: d.name, count: counts.get(d.id) ?? 0 }));
    const max = Math.max(1, ...rows.map((r) => r.count));
    return rows.map((r) => ({ ...r, percent: Math.round((r.count / max) * 100) }));
  });
}
