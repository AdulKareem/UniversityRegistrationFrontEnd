import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SITE } from '../../core/config/site';
import { AuthService } from '../../core/services/auth';
import { ThemeToggle } from '../../shared/theme-toggle/theme-toggle';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ThemeToggle],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayout {
  readonly auth = inject(AuthService);
  private router = inject(Router);
  readonly site = SITE;
  readonly menu = signal(false);

  readonly links = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: 'M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-3H4z' },
    { path: '/admin/courses', label: 'Courses', icon: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 21V5M9 7h6' },
    { path: '/admin/departments', label: 'Departments', icon: 'M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6' },
    { path: '/admin/instructors', label: 'Instructors', icon: 'M12 3l9 4.5-9 4.5-9-4.5zM7 10.5V15c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5M21 7.5V13' },
    { path: '/admin/sections', label: 'Sections', icon: 'M3 7h18M3 12h18M3 17h11' },
    { path: '/admin/students', label: 'Students', icon: 'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 21v-2a4 4 0 0 0-3-3.9M16 4.1a3.5 3.5 0 0 1 0 6.8' },
    { path: '/admin/registrations', label: 'Registrations', icon: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h9' },
  ];

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((e) => {
      if (e instanceof NavigationEnd) this.menu.set(false);
    });
  }
}
