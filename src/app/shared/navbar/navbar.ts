import { Component, DestroyRef, HostListener, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DOCUMENT } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SITE } from '../../core/config/site';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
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

  ngOnInit() {
    this.onScroll();
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((e) => {
      if (e instanceof NavigationEnd) this.setOpen(false);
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
