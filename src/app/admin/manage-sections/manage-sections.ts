import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, catchError, of } from 'rxjs';
import { apiError } from '../../core/config/api';
import { DayOfWeek, Section, SectionSchedule } from '../../core/models/models';
import { ConfirmService } from '../../core/services/confirm';
import { CourseService } from '../../core/services/course';
import { InstructorService } from '../../core/services/instructor';
import { SectionService } from '../../core/services/section';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-manage-sections',
  imports: [ReactiveFormsModule],
  templateUrl: './manage-sections.html',
  styleUrl: './manage-sections.css',
})
export class ManageSections implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  readonly sectionService = inject(SectionService);
  readonly courseService = inject(CourseService);
  readonly instructorService = inject(InstructorService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly editing = signal<Section | null>(null);
  readonly formOpen = signal(false);
  readonly submitted = signal(false);
  readonly saving = signal(false);
  readonly filter = signal('');

  readonly rows = computed(() => {
    const f = Number(this.filter());
    return this.sectionService.sections().filter((s) => !f || s.courseid === f);
  });

  readonly form = this.fb.group({
    courseid: [0, [Validators.required, Validators.min(1)]],
    // the database column is a byte (0 to 255)
    sectionnumber: [1, [Validators.required, Validators.min(1), Validators.max(255)]],
    capacity: [30, [Validators.required, Validators.min(1), Validators.max(255)]],
    instructorid: [0, [Validators.required, Validators.min(1)]],
  });

  // ---- meeting times (SECTIONSCHEDULE) of one section ----
  readonly days: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  readonly scheduleFor = signal<Section | null>(null);
  readonly schedules = signal<SectionSchedule[]>([]);
  readonly scheduleSubmitted = signal(false);
  readonly scheduleForm = this.fb.group({
    dayofweek: ['Sunday' as DayOfWeek, [Validators.required]],
    starttime: ['08:00', [Validators.required]],
    endtime: ['09:30', [Validators.required]],
    roomnumber: ['', [Validators.required, Validators.maxLength(20)]],
  });

  openSchedule(s: Section) {
    this.scheduleFor.set(s);
    this.scheduleSubmitted.set(false);
    this.scheduleForm.reset({ dayofweek: 'Sunday', starttime: '08:00', endtime: '09:30', roomnumber: '' });
    this.loadSchedules();
  }

  closeSchedule() {
    this.scheduleFor.set(null);
  }

  private loadSchedules() {
    const s = this.scheduleFor();
    if (!s) return;
    this.sectionService
      .schedulesForCourse(s.courseid)
      .pipe(catchError(() => of([] as SectionSchedule[])))
      .subscribe((list) => this.schedules.set(list.filter((x) => Number(x.sectionid) === s.sectionid)));
  }

  timesInvalid() {
    const { starttime, endtime } = this.scheduleForm.getRawValue();
    return !!starttime && !!endtime && endtime <= starttime;
  }

  addSchedule() {
    const s = this.scheduleFor();
    this.scheduleSubmitted.set(true);
    if (!s || this.scheduleForm.invalid || this.timesInvalid()) {
      this.scheduleForm.markAllAsTouched();
      return;
    }
    this.sectionService.createSchedule({ sectionid: s.sectionid, ...this.scheduleForm.getRawValue() }).subscribe({
      next: () => {
        this.toast.success('Meeting time added.');
        this.scheduleSubmitted.set(false);
        this.scheduleForm.controls.roomnumber.reset('');
        this.loadSchedules();
      },
      error: (err) => this.toast.error(apiError(err, 'Could not add the meeting time.')),
    });
  }

  removeSchedule(x: SectionSchedule) {
    this.sectionService.deleteSchedule(x.scheduleid).subscribe({
      next: () => {
        this.toast.success('Meeting time removed.');
        this.loadSchedules();
      },
      error: (err) => this.toast.error(apiError(err, 'Could not remove the meeting time.')),
    });
  }

  ngOnInit() {
    this.sectionService.loadSections();
    this.courseService.loadCourses();
    this.instructorService.loadInstructors();
  }

  invalid(name: 'courseid' | 'sectionnumber' | 'capacity' | 'instructorid') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  openNew() {
    this.editing.set(null);
    this.form.reset({ courseid: 0, sectionnumber: 1, capacity: 30, instructorid: 0 });
    this.form.controls.courseid.enable();
    this.submitted.set(false);
    this.formOpen.set(true);
  }

  openEdit(s: Section) {
    this.editing.set(s);
    this.form.reset({ courseid: s.courseid, sectionnumber: s.sectionnumber, capacity: s.capacity, instructorid: s.instructorid });
    this.form.controls.courseid.disable(); // a section cannot move to another course
    this.submitted.set(false);
    this.formOpen.set(true);
  }

  close() {
    this.formOpen.set(false);
  }

  save() {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const current = this.editing();
    this.saving.set(true);
    const request: Observable<unknown> = current
      ? this.sectionService.updateSection(current.sectionid, value)
      : this.sectionService.createSection(value);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(current ? 'Section updated.' : 'Section added.');
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(apiError(err, 'Could not save the section.'));
      },
    });
  }

  async remove(s: Section) {
    const ok = await this.confirmService.ask(`Delete section ${s.sectionnumber} of ${s.coursecode}?`, {
      title: 'Delete section',
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    this.sectionService.deleteSection(s.sectionid).subscribe({
      next: () => this.toast.success('Section deleted.'),
      error: (err) => this.toast.error(apiError(err, 'Could not delete the section.')),
    });
  }
}
