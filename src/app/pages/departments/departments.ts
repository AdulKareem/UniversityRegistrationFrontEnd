import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';

@Component({
  selector: 'app-departments',
  imports: [RouterLink],
  templateUrl: './departments.html',
  styleUrl: './departments.css',
})
export class Departments {
  readonly departmentService = inject(DepartmentService);
  private courses = inject(CourseService);

  count(id: number) {
    return this.courses.countInDepartment(id);
  }
}
