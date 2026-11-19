import { Component, HostListener, inject } from '@angular/core';
import { ConfirmService } from '../../core/services/confirm';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css',
})
export class ConfirmDialog {
  readonly service = inject(ConfirmService);

  @HostListener('document:keydown.escape')
  onEsc() {
    if (this.service.state()) this.service.answer(false);
  }
}
