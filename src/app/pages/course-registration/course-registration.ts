import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { CourseService } from '../../core/services/course';
import { RegistrationService } from '../../core/services/registration';
import { SectionService } from '../../core/services/section';
import { StudentService } from '../../core/services/student';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-course-registration',
  imports: [RouterLink],
  templateUrl: './course-registration.html',
  styleUrl: './course-registration.css',
})
export class CourseRegistration {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private courses = inject(CourseService);
  private sections = inject(SectionService);
  private registrations = inject(RegistrationService);
  private toast = inject(ToastService);
  readonly students = inject(StudentService);

  private params = toSignal(
    this.route.paramMap.pipe(map((p) => ({ course: Number(p.get('courseId')), section: Number(p.get('sectionId')) }))),
    { initialValue: { course: Number(this.route.snapshot.paramMap.get('courseId')), section: Number(this.route.snapshot.paramMap.get('sectionId')) } },
  );

  // readonly course = computed(() => this.courses.byId(this.params().course));
  readonly section = computed(() => {
    const s = this.sections.byId(this.params().section);
    return s && s.courseId === this.params().course ? s : undefined;
  });
  readonly seatsLeft = computed(() => {
    const s = this.section();
    return s ? this.sections.seatsLeft(s) : 0;
  });
  readonly returnUrl = computed(() => `/register-course/${this.params().course}/${this.params().section}`);

  readonly busy = signal(false);
  readonly success = signal(false);
  readonly error = signal('');

  confirm() {
    const student = this.students.current();
    const section = this.section();
    if (!student || !section) return;
    this.busy.set(true);
    this.error.set('');
    const result = this.registrations.register(student.id, section.id);
    this.busy.set(false);
    if (result.ok) {
      this.success.set(true);
      this.toast.success(result.message);
    } else {
      this.error.set(result.message);
      this.toast.error(result.message);
    }
  }

  goToCourse() {
    this.router.navigate(['/courses', this.params().course]);
  }
}
