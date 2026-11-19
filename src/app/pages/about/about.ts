import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';
import { CountUp } from '../../shared/count-up/count-up';

@Component({
  selector: 'app-about',
  imports: [RouterLink, CountUp],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About {
  readonly site = SITE;
  readonly courses = inject(CourseService);
  readonly departments = inject(DepartmentService);
}
