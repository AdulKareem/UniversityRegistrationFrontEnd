import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { departmentStyle } from '../../core/config/department-style';
import { CourseService } from '../../core/services/course';
import { DepartmentService } from '../../core/services/department';

@Component({
  selector: 'app-departments',
  imports: [RouterLink],
  templateUrl: './departments.html',
  styleUrl: './departments.css',
})
export class Departments implements OnInit {
  readonly departmentService = inject(DepartmentService);
  private courses = inject(CourseService);
  readonly style = departmentStyle;

  ngOnInit() {
    this.departmentService.loadDepartments();
    this.courses.loadCourses();
  }

  count(id: number) {
    return this.courses.countInDepartment(id);
  }
}
