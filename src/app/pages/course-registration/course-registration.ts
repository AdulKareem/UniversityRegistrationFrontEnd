import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { apiError } from '../../core/config/api';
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
  private registrations = inject(RegistrationService);
  private toast = inject(ToastService);
  readonly sectionService = inject(SectionService);
  readonly students = inject(StudentService);

  private params = toSignal(
    this.route.paramMap.pipe(map((p) => ({ course: Number(p.get('courseId')), section: Number(p.get('sectionId')) }))),
    { initialValue: { course: Number(this.route.snapshot.paramMap.get('courseId')), section: Number(this.route.snapshot.paramMap.get('sectionId')) } },
  );

  readonly section = computed(() => {
    const s = this.sectionService.byId(this.params().section);
    return s && s.courseid === this.params().course ? s : undefined;
  });
  readonly seatsLeft = computed(() => {
    const s = this.section();
    return s ? this.sectionService.seatsLeft(s) : 0;
  });
  readonly returnUrl = computed(() => `/register-course/${this.params().course}/${this.params().section}`);

  readonly busy = signal(false);
  readonly success = signal(false);
  readonly error = signal('');

  constructor() {
    this.sectionService.loadSections();
  }

  confirm() {
    const student = this.students.current();
    const section = this.section();
    if (!student || !section) return;
    this.busy.set(true);
    this.error.set('');
    this.registrations.register({ studentid: student.studentid, sectionid: section.sectionid }).subscribe({
      next: () => {
        this.busy.set(false);
        this.success.set(true);
        this.sectionService.loadSections(); // refresh seats
        this.toast.success('You are registered. Good luck with the course!');
      },
      error: (err) => {
        this.busy.set(false);
        const message = apiError(err, 'Unable to register for this course. Please try again later.');
        this.error.set(message);
        this.toast.error(message);
      },
    });
  }

  goToCourse() {
    this.router.navigate(['/courses', this.params().course]);
  }
}
