import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

const KEY = 'unicourse-theme';
export type Theme = 'light' | 'dark';

/** Light / dark mode. The first value is set by a tiny script in index.html (no flash). */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private doc = inject(DOCUMENT);

  readonly theme = signal<Theme>(this.doc.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  readonly isDark = computed(() => this.theme() === 'dark');

  toggle() {
    this.set(this.isDark() ? 'light' : 'dark');
  }

  set(theme: Theme) {
    this.theme.set(theme);
    this.doc.documentElement.setAttribute('data-theme', theme);
    this.doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#16110B' : '#F3EAD0');
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* private mode: the choice just will not persist */
    }
  }
}
