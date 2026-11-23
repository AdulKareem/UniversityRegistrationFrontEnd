import { Component, inject } from '@angular/core';
import { ThemeService } from '../../core/services/theme';

@Component({
  selector: 'app-theme-toggle',
  host: { class: 'ui-tip ui-tip--bottom', '[attr.data-tip]': "theme.isDark() ? 'Light mode' : 'Dark mode'" },
  template: `
    <button
      class="tbtn"
      type="button"
      [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
      [attr.aria-pressed]="theme.isDark()"
      (click)="theme.toggle()"
    >
      <svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
      <svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
    </button>
  `,
})
export class ThemeToggle {
  readonly theme = inject(ThemeService);
}
