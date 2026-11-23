import { Injectable, signal } from '@angular/core';

export interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  danger: boolean;
}

/** Opens the app-wide confirm dialog and resolves with the user's choice. */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly state = signal<ConfirmState | null>(null);
  private resolver: ((value: boolean) => void) | null = null;

  ask(message: string, options: Partial<ConfirmState> = {}): Promise<boolean> {
    this.resolver?.(false);
    this.state.set({
      title: options.title ?? 'Are you sure?',
      message,
      confirmLabel: options.confirmLabel ?? 'Yes, continue',
      danger: options.danger ?? true,
    });
    return new Promise<boolean>((resolve) => (this.resolver = resolve));
  }

  answer(value: boolean) {
    this.state.set(null);
    this.resolver?.(value);
    this.resolver = null;
  }
}
