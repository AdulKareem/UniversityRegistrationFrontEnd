import { Component, DestroyRef, HostListener, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DOCUMENT } from '@angular/common';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SITE } from '../../core/config/site';
import { Icon } from '../icon/icon';
import { Magnetic } from '../fx/magnetic';
import { Ripple } from '../fx/ripple';
import { ThemeToggle } from '../theme-toggle/theme-toggle';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, ThemeToggle, Magnetic, Ripple, Icon],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit, OnDestroy {
  private doc = inject(DOCUMENT);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  readonly site = SITE;
  readonly stuck = signal(false);
  readonly open = signal(false);
  /** true while a lazy route is loading: drives the thin progress bar */
  readonly routing = signal(false);
// this.router.navigate(['/courses'], { skipLocationChange: true });
  ngOnInit() {
    this.onScroll();
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((e) => {
      if (e instanceof NavigationStart) this.routing.set(true);
      else if (e instanceof NavigationEnd) {
        this.routing.set(false);
        this.setOpen(false);
      } else if (e instanceof NavigationCancel || e instanceof NavigationError) this.routing.set(false);
    });
  }

  ngOnDestroy() {
    this.doc.body.classList.remove('lock');
  }

  @HostListener('window:scroll')
  onScroll() {
    this.stuck.set(window.scrollY > 12);
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    this.setOpen(false);
  }

  setOpen(value: boolean) {
    this.open.set(value);
    this.doc.body.classList.toggle('lock', value);
  }
}
