import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { departmentStyle } from '../../core/config/department-style';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { SectionService } from '../../core/services/section';
import { CountUp } from '../../shared/count-up/count-up';
import { CourseCard } from '../../shared/course-card/course-card';
import { Magnetic } from '../../shared/fx/magnetic';
import { Icon } from '../../shared/icon/icon';
import { Ripple } from '../../shared/fx/ripple';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CourseCard, CountUp, Magnetic, Ripple, Icon],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private router = inject(Router);
  private courseService = inject(CourseService);
  private sectionService = inject(SectionService);
  private departmentService = inject(DepartmentService);

  readonly loading = this.courseService.loading;
  readonly error = this.courseService.error;
  readonly style = departmentStyle;

  readonly departments = computed(() => this.departmentService.departments().slice(0, 6));
  readonly featured = computed(() => this.courseService.featured().slice(0, 4));
  readonly courseCount = computed(() => this.courseService.courses().length);
  readonly departmentCount = computed(() => this.departmentService.departments().length);
  readonly seatsOpen = computed(() =>
    this.sectionService.sections().reduce((sum, s) => sum + this.sectionService.seatsLeft(s), 0),
  );

  readonly query = signal('');

  readonly steps = [
    { n: 1, tone: 't-jade', icon: 'search', title: 'Browse', text: 'Search by name or code, filter by department.' },
    { n: 2, tone: 't-coral', icon: 'list', title: 'Pick a section', text: 'Compare instructors, times and seats left.' },
    { n: 3, tone: 't-sky', icon: 'check', title: 'Confirm', text: 'Create your record once, then register in clicks.' },
  ];

  /** Decorative words that drift down the hero like loose pages (aria-hidden in the template). */
  readonly falling = [
    { t: 'Learn', x: '4%', s: '1.9rem', d: '26s', dl: '-3s', c: 'var(--ink)', r0: '-8deg', r1: '10deg' },
    { t: 'SQL', x: '13%', s: '1.4rem', d: '21s', dl: '-14s', c: 'var(--primary-2)', r0: '6deg', r1: '-9deg' },
    { t: 'Aa', x: '22%', s: '2.3rem', d: '30s', dl: '-9s', c: 'var(--accent)', r0: '-4deg', r1: '12deg' },
    { t: 'Read', x: '31%', s: '1.6rem', d: '24s', dl: '-19s', c: 'var(--ink)', r0: '8deg', r1: '-6deg' },
    { t: '∑', x: '40%', s: '2.1rem', d: '28s', dl: '-6s', c: 'var(--primary-2)', r0: '-10deg', r1: '8deg' },
    { t: 'Write', x: '49%', s: '1.8rem', d: '23s', dl: '-16s', c: 'var(--accent)', r0: '5deg', r1: '-12deg' },
    { t: '{ code }', x: '57%', s: '1.4rem', d: '27s', dl: '-1s', c: 'var(--ink)', r0: '-6deg', r1: '9deg' },
    { t: 'Think', x: '65%', s: '2rem', d: '25s', dl: '-12s', c: 'var(--primary-2)', r0: '9deg', r1: '-7deg' },
    { t: 'Data', x: '73%', s: '1.5rem', d: '29s', dl: '-22s', c: 'var(--ink)', r0: '-7deg', r1: '11deg' },
    { t: 'π', x: '81%', s: '2.2rem', d: '22s', dl: '-8s', c: 'var(--accent)', r0: '4deg', r1: '-10deg' },
    { t: 'Design', x: '88%', s: '1.7rem', d: '26s', dl: '-17s', c: 'var(--primary-2)', r0: '-9deg', r1: '7deg' },
    { t: 'Law', x: '94%', s: '1.5rem', d: '31s', dl: '-5s', c: 'var(--ink)', r0: '7deg', r1: '-8deg' },
    { t: 'Art', x: '9%', s: '1.5rem', d: '33s', dl: '-25s', c: 'var(--accent)', r0: '-5deg', r1: '9deg' },
    { t: 'Logic', x: '36%', s: '1.5rem', d: '32s', dl: '-28s', c: 'var(--primary-2)', r0: '6deg', r1: '-9deg' },
    { t: 'Ideas', x: '62%', s: '1.6rem', d: '34s', dl: '-20s', c: 'var(--ink)', r0: '-8deg', r1: '6deg' },
    { t: '42', x: '77%', s: '1.7rem', d: '30s', dl: '-13s', c: 'var(--primary-2)', r0: '5deg', r1: '-11deg' },
  ];

  ngOnInit() {
    this.courseService.loadCourses();
    this.departmentService.loadDepartments();
    this.sectionService.loadSections();
  }

  search(event: Event) {
    event.preventDefault();
    const q = this.query().trim();
    this.router.navigate(['/courses'], { queryParams: q ? { q } : {} });
  }

  count(departmentId: number) {
    return this.courseService.countInDepartment(departmentId);
  }
}
