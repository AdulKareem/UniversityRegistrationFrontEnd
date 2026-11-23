import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { apiError } from '../../core/config/api';
import { Registration } from '../../core/models/models';
import { ConfirmService } from '../../core/services/confirm';
import { RegistrationService } from '../../core/services/registration';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-manage-registrations',
  imports: [DatePipe],
  templateUrl: './manage-registrations.html',
  styleUrl: './manage-registrations.css',
})
export class ManageRegistrations implements OnInit {
  private registrationService = inject(RegistrationService);
  private confirmService = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly status = signal('');

  readonly rows = computed(() => {
    const wanted = this.status();
    return this.registrationService.registrations().filter((r) => !wanted || r.registrationstatus === wanted);
  });

  ngOnInit() {
    this.registrationService.loadAll();
  }

  async cancel(r: Registration) {
    const ok = await this.confirmService.ask(`Cancel the registration of ${r.studentname}? The seat will be released.`, {
      title: 'Cancel registration',
      confirmLabel: 'Cancel registration',
    });
    if (!ok) return;
    this.registrationService.cancel(r.registrationid).subscribe({
      next: () => this.toast.success('Registration cancelled.'),
      error: (err) => this.toast.error(apiError(err, 'Could not cancel the registration.')),
    });
  }

  /** REGISTRATION_PACKAGE re-activates a cancelled registration when the same student registers again. */
  restore(r: Registration) {
    this.registrationService.register({ studentid: r.studentid, sectionid: r.sectionid }).subscribe({
      next: () => {
        this.toast.success('Registration restored.');
        this.registrationService.loadAll();
      },
      error: (err) => this.toast.error(apiError(err, 'Could not restore the registration.')),
    });
  }
}
