import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfirmService } from '../../core/services/confirm';
import { CourseService } from '../../core/services/course';
import { SectionService } from '../../core/services/section';
import { ToastService } from '../../core/services/toast';
import { Course } from '../../core/models/models';

@Component({
  selector: 'app-manage-courses',
  imports: [RouterLink],
  // templateUrl: './manage-courses.html',
  styleUrl: './manage-courses.css',
})
export class ManageCourses {
  readonly courseService = inject(CourseService);
  private sections = inject(SectionService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

//   readonly q = signal('');
//   readonly rows = computed(() => {
//     const q = this.q().trim().toLowerCase();
//     return this.courseService
//       .courses()
//       .filter((c) => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q));
//   });

//   async remove(course: Course) {
//     const hasSections = this.sections.forCourse(course.id).length > 0;
//     const ok = await this.confirmService.ask(
//       hasSections
//         ? `Delete ${course.code}? Its sections will be deleted too.`
//         : `Delete ${course.code} - ${course.name}?`,
//       { title: 'Delete course', confirmLabel: 'Delete' },
//     );
//     if (!ok) return;
//     for (const s of this.sections.forCourse(course.id)) this.sections.remove(s.id);
//     this.courseService.remove(course.id);
//     this.toast.success('Course deleted.');
//   }
// }
}
