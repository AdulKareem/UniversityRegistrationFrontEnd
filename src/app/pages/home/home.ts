import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { SectionService } from '../../core/services/section';
import { CourseCard } from '../../shared/course-card/course-card';
import { CountUp } from '../../shared/count-up/count-up';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CourseCard, CountUp],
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
  readonly departments = computed(() => this.departmentService.departments().slice(0, 6));
  readonly featured = computed(() => this.courseService.featured().slice(0, 3));
  readonly courseCount = computed(() => this.courseService.courses().length);
  readonly departmentCount = computed(() => this.departmentService.departments().length);
  readonly seatsOpen = computed(() =>
    this.sectionService.sections().reduce((sum, s) => sum + this.sectionService.seatsLeft(s), 0),
  );

  /** Four sample courses for the hero composition. */
  readonly slabs = computed(() => this.courseService.courses().slice(0, 4));
  readonly dots = ['var(--sky)', 'var(--coral)', 'var(--jade)', '#F0C980'];

  readonly spotlight = computed(() => {
    const course = this.courseService.featured()[0] ?? this.courseService.courses()[0];
    if (!course) return null;
    const sections = this.sectionService.forCourse(course.courseid); // كان course.id
    const capacity = sections.reduce((n, s) => n + s.capacity, 0);
    const enrolled = sections.reduce((n, s) => n + s.enrolled, 0);
    return {
      course,
      capacity,
      enrolled,
      percent: capacity ? Math.round((enrolled / capacity) * 100) : 0,
      seats: Math.max(0, capacity - enrolled),
    };
  });

  readonly query = signal('');
  readonly active = signal(0);
  readonly faqOpen = signal<number | null>(0);

  // steps و faqs كما هي بدون تغيير

  ngOnInit() {
    this.courseService.loadCourses();
    // إذا حوّلت هذين السيرفسين إلى API أيضاً، فعّل السطرين:
    // this.departmentService.loadDepartments();
    // this.sectionService.loadSections();
  }

  search(event: Event) {
    event.preventDefault();
    const q = this.query().trim();
    this.router.navigate(['/courses'], { queryParams: q ? { q } : {} });
  }

  toggleFaq(index: number) {
    this.faqOpen.update((current) => (current === index ? null : index));
  }

  count(departmentId: number) {
    return this.courseService.countInDepartment(departmentId);
  }
}