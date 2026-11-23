import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { departmentStyle } from '../../core/config/department-style';
import { Course } from '../../core/models/models';
import { DepartmentService } from '../../core/services/department';
import { Icon } from '../icon/icon';
import { Ripple } from '../fx/ripple';
import { Spotlight } from '../fx/spotlight';
import { Tilt } from '../fx/tilt';

@Component({
  selector: 'app-course-card',
  imports: [RouterLink, Tilt, Spotlight, Ripple, Icon],
  templateUrl: './course-card.html',
  styleUrl: './course-card.css',
})
export class CourseCard {
  private departments = inject(DepartmentService);

  readonly course = input.required<Course>();
  readonly look = computed(() => departmentStyle(this.course().departmentid));
  readonly department = computed(() => this.departments.nameOf(this.course().departmentid));
}
