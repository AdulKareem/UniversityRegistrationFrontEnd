import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Course } from '../../core/models/models';
import { CourseService } from '../../core/services/course';
import { SectionService } from '../../core/services/section';

@Component({
  selector: 'app-course-card',
  imports: [RouterLink],
  templateUrl: './course-card.html',
  styleUrl: './course-card.css',
})
export class CourseCard {
  private courses = inject(CourseService);
  private sections = inject(SectionService);

  readonly course = input.required<Course>();
  // readonly department = computed(() => this.courses.departmentName(this.course()));
  // readonly seats = computed(() => this.sections.seatsLeftForCourse(this.course().id));
}
