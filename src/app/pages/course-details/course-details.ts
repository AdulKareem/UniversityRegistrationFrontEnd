import { Component, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { departmentStyle } from '../../core/config/department-style';
import { Course, Section, SectionSchedule } from '../../core/models/models';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { SectionService } from '../../core/services/section';
import { Ripple } from '../../shared/fx/ripple';
import { Spotlight } from '../../shared/fx/spotlight';

@Component({
  selector: 'app-course-details',
  imports: [RouterLink, Spotlight, Ripple],
  templateUrl: './course-details.html',
  styleUrl: './course-details.css',
})
export class CourseDetails {
  private route = inject(ActivatedRoute);
  private courses = inject(CourseService);
  private departments = inject(DepartmentService);
  readonly sectionService = inject(SectionService);

  private id = toSignal(this.route.paramMap.pipe(map((p) => Number(p.get('id')))), {
    initialValue: Number(this.route.snapshot.paramMap.get('id')),
  });

  /** undefined = still loading, null = not found, Course = loaded */
  readonly course = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) =>
        this.courses.getCourseById(id).pipe(
          map((c): Course | null | undefined => c),
          catchError(() => of(null as Course | null | undefined)),
        ),
      ),
    ),
    { initialValue: undefined },
  );

  /** Meeting times of all sections of this course (empty if the API has none). */
  private schedules = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) => this.sectionService.schedulesForCourse(id).pipe(catchError(() => of([] as SectionSchedule[])))),
    ),
    { initialValue: [] as SectionSchedule[] },
  );

  readonly department = computed(() => {
    const c = this.course();
    return c ? (c.departmentname ?? this.departments.nameOf(c.departmentid)) : '';
  });

  readonly sections = computed(() => this.sectionService.forCourse(this.id()));

  // display-only summaries for the hero and the sticky enroll card
  readonly look = computed(() => departmentStyle(this.course()?.departmentid ?? 0));
  readonly seatsLeftTotal = computed(() => this.sections().reduce((n, s) => n + this.sectionService.seatsLeft(s), 0));
  readonly instructors = computed(() => [...new Set(this.sections().map((s) => s.instructorname).filter(Boolean))]);

  constructor() {
    this.sectionService.loadSections();
  }

  scheduleOf(s: Section) {
    return this.schedules()
      .filter((x) => x.sectionid === s.sectionid)
      .map((x) => `${x.dayofweek.slice(0, 3)} ${x.starttime}-${x.endtime} (Room ${x.roomnumber})`)
      .join(', ');
  }

  percent(s: Section) {
    return s.capacity ? Math.round(((s.registeredcount ?? 0) / s.capacity) * 100) : 0;
  }

  seatClass(s: Section) {
    const left = this.sectionService.seatsLeft(s);
    return left === 0 ? 'none' : left <= 5 ? 'low' : '';
  }
}
