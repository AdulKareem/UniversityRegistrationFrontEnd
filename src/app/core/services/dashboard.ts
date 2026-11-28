import { Injectable, computed, inject } from '@angular/core';
import { CourseService } from './course';
import { DepartmentService } from './department';
import { InstructorService } from './instructor';
import { RegistrationService } from './registration';
import { SectionService } from './section';
import { StudentService } from './student';
import { DashboardSummary, DepartmentRegistrations } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private courses = inject(CourseService);
  private departments = inject(DepartmentService);
  private instructors = inject(InstructorService);
  private sections = inject(SectionService);
  private students = inject(StudentService);
  private registrations = inject(RegistrationService);

  readonly error = computed(
    () =>
      this.courses.error() ??
      this.students.error() ??
      this.sections.error() ??
      this.registrations.error() ??
      this.departments.error() ??
      this.instructors.error(),
  );

  readonly summary = computed<DashboardSummary>(() => {
    const sections = this.sections.sections();
    const full = sections.filter((s) => this.sections.seatsLeft(s) === 0).length;
    return {
      totalstudents: this.students.students().length,
      totalcourses: this.courses.courses().length,
      totalsections: sections.length,
      totalregistrations: this.registrations.activeCount(),
      sectionswithavailableseats: sections.length - full,
      fullsections: full,
      totaldepartments: this.departments.departments().length,
      totalinstructors: this.instructors.instructors().length,
    };
  });

  readonly byDepartment = computed<DepartmentRegistrations[]>(() => {
    const counts = new Map<string, number>();
    for (const r of this.registrations.registrations()) {
      if (r.registrationstatus !== 'Registered') continue;
      counts.set(r.departmentname, (counts.get(r.departmentname) ?? 0) + 1);
    }
    return this.departments.departments().map((d) => ({
      departmentid: d.departmentid,
      departmentname: d.departmentname,
      registrationcount: counts.get(d.departmentname) ?? 0,
    }));
  });

  load() {
    this.courses.loadCourses();
    this.students.loadStudents();
    this.sections.loadSections();
    this.registrations.loadAll();
    this.departments.loadDepartments();
    this.instructors.loadInstructors();
  }
}
