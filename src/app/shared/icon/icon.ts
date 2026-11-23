import { Component, computed, input } from '@angular/core';

/** One hand-drawn line-icon set for the whole site. Every icon is a list of SVG path strings. */
const ICONS: Record<string, string[]> = {
  home: ['M3 11.5l9-8 9 8', 'M5.5 10v10h4.5v-6h4v6h4.5V10'],
  book: ['M2.5 5.5c3.2-1.2 6.2-.8 9.5 1.8 3.3-2.6 6.3-3 9.5-1.8v13c-3.2-1.2-6.2-.8-9.5 1.8-3.3-2.6-6.3-3-9.5-1.8z', 'M12 7.3v13'],
  institution: ['M3 9.5l9-6 9 6', 'M5 10.5v7.5', 'M9.7 10.5v7.5', 'M14.3 10.5v7.5', 'M19 10.5v7.5', 'M3 21h18'],
  cap: ['M2 9.5l10-5 10 5-10 5z', 'M6 11.7V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.3', 'M22 9.5V15'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 11v5.2', 'M12 7.6v.01'],
  mail: ['M3.5 6h17v12h-17z', 'M3.5 7l8.5 6.2L20.5 7'],
  'user-plus': ['M15 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20', 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M19 8v6', 'M16 11h6'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4-4'],
  'arrow-right': ['M5 12h14', 'M13 6l6 6-6 6'],
  'arrow-left': ['M19 12H5', 'M11 6l-6 6 6 6'],
  'chevron-left': ['M15 6l-6 6 6 6'],
  'chevron-right': ['M9 6l6 6-6 6'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'],
  pin: ['M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z', 'M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
  users: ['M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20', 'M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M17 5.5a3.5 3.5 0 0 1 0 6.5', 'M21 20v-1.5a3.5 3.5 0 0 0-2.5-3.3'],
  quill: ['M20.5 3.5c-6 0-11 3-12.5 9L6 18l4-1c6-1.5 9.5-6.5 10.5-13.5z', 'M6 20l6-6'],
  award: ['M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z', 'M8.5 14L7 21l5-3 5 3-1.5-7'],
  star: ['M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.2 6.5 20.2l1-6.2L3 9.6l6.2-.9z'],
  check: ['M5 12.5l4.5 4.5L19 7'],
  lock: ['M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
  eye: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  calendar: ['M4 6h16v14H4z', 'M4 10.5h16', 'M8 3v4', 'M16 3v4'],
  sparkle: ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z'],
  code: ['M8 8l-4 4 4 4', 'M16 8l4 4-4 4', 'M13.5 5l-3 14'],
  scroll: ['M7 4h11a2 2 0 0 1 2 2v2h-3', 'M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8', 'M9 9h6', 'M9 13h6'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
  list: ['M8 6h12', 'M8 12h12', 'M8 18h12', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
};

/** <app-icon name="book" /> : inherits the text colour and scales with the font size. */
@Component({
  selector: 'app-icon',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg class="ic" viewBox="0 0 24 24" focusable="false">
      @for (d of paths(); track $index) {
        <path [attr.d]="d" />
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<string>();
  readonly paths = computed(() => ICONS[this.name()] ?? ICONS['sparkle']);
}
