import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { CountUp } from '../../shared/count-up/count-up';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-about',
  imports: [RouterLink, CountUp, Icon],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements OnInit {
  readonly site = SITE;
  readonly courses = inject(CourseService);
  readonly departments = inject(DepartmentService);

  readonly faqOpen = signal<number | null>(0);
  readonly faqs = [
    { q: 'Do I need an account to browse courses?', a: 'No. Anyone can browse departments and courses. You only need a student record to register in a section.' },
    { q: 'Can I cancel a registration?', a: 'Yes. Open My courses, choose the registration and cancel it. The seat is released immediately.' },
    { q: 'What happens when a section is full?', a: 'Full sections cannot be selected. Choose another section of the same course.' },
  ];

  toggleFaq(index: number) {
    this.faqOpen.update((current) => (current === index ? null : index));
  }

  ngOnInit() {
    this.courses.loadCourses();
    this.departments.loadDepartments();
  }
}
