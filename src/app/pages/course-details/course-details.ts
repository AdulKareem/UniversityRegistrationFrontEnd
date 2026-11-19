import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { CourseService } from '../../core/services/course';
import { SectionService } from '../../core/services/section';
import { Section } from '../../core/models/models';

@Component({
  selector: 'app-course-details',
  imports: [RouterLink],
  templateUrl: './course-details.html',
  styleUrl: './course-details.css',
})
export class CourseDetails {
  private route = inject(ActivatedRoute);
  private courses = inject(CourseService);
  readonly sectionService = inject(SectionService);

  private id = toSignal(this.route.paramMap.pipe(map((p) => Number(p.get('id')))), {
    initialValue: Number(this.route.snapshot.paramMap.get('id')),
  });

  // readonly course = computed(() => this.courses.byId(this.id()));
  // readonly department = computed(() => {
  //   const c = this.course();
  //   return c ? this.courses.departmentName(c) : '';
  // });
  // readonly sections = computed(() => this.sectionService.forCourse(this.id()));

  // percent(s: Section) {
  //   return s.capacity ? Math.round((s.enrolled / s.capacity) * 100) : 0;
  // }

  // seatClass(s: Section) {
  //   const left = this.sectionService.seatsLeft(s);
  //   return left === 0 ? 'none' : left <= 5 ? 'low' : '';
  // }
}
