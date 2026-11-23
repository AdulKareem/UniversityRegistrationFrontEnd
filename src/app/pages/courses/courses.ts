import { Component, OnInit, computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { CourseCard } from '../../shared/course-card/course-card';
import { Icon } from '../../shared/icon/icon';
import { Pagination } from '../../shared/pagination/pagination';

@Component({
  selector: 'app-courses',
  imports: [CourseCard, Pagination, Icon],
  templateUrl: './courses.html',
  styleUrl: './courses.css',
})
export class Courses implements OnInit {
  private route = inject(ActivatedRoute);
  private courseService = inject(CourseService);
  readonly departmentService = inject(DepartmentService);

  readonly loading = this.courseService.loading;
  readonly error = this.courseService.error;

  private params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

  // filters start from the URL (?department=2&q=cs) and can be changed locally
  readonly q = linkedSignal(() => this.params().get('q') ?? '');
  readonly department = linkedSignal(() => this.params().get('department') ?? '');
  readonly credits = linkedSignal(() => this.params().get('credits') ?? '');
  readonly sort = linkedSignal(() => this.params().get('sort') ?? 'name');

  readonly results = computed(() => {
    const q = this.q().trim().toLowerCase();
    const dept = this.department();
    const credits = this.credits();
    let list = this.courseService.courses().filter((c) => {
      const matchesText =
        !q || c.coursename.toLowerCase().includes(q) || c.coursecode.toLowerCase().includes(q);
      const matchesDept = !dept || c.departmentid === Number(dept);
      const matchesCredits = !credits || c.credithours === Number(credits);
      return matchesText && matchesDept && matchesCredits;
    });
    list = [...list].sort((a, b) =>
      this.sort() === 'code'
        ? a.coursecode.localeCompare(b.coursecode)
        : a.coursename.localeCompare(b.coursename),
    );
    return list;
  });

  /** 8 cards per page = two tidy rows of four; the page goes back to 1 whenever a filter changes */
  readonly pageSize = 8;
  readonly page = linkedSignal(() => {
    this.q();
    this.department();
    this.credits();
    this.sort();
    return 1;
  });
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.results().length / this.pageSize)));
  readonly current = computed(() => Math.min(this.page(), this.pageCount()));
  readonly paged = computed(() => {
    const start = (this.current() - 1) * this.pageSize;
    return this.results().slice(start, start + this.pageSize);
  });

  readonly creditOptions = computed(() =>
    [...new Set(this.courseService.courses().map((c) => c.credithours))].sort((a, b) => a - b),
  );

  readonly activeDepartment = computed(() => {
    const id = Number(this.department());
    return id ? this.departmentService.byId(id) : undefined;
  });

  ngOnInit() {
    this.courseService.loadCourses();
    this.departmentService.loadDepartments();
  }

  value(event: Event) {
    return (event.target as HTMLInputElement).value;
  }

  go(page: number) {
    this.page.set(page);
    document.getElementById('course-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  clear() {
    this.q.set('');
    this.department.set('');
    this.credits.set('');
    this.sort.set('name');
  }
}