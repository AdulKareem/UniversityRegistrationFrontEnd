import { Injectable } from '@angular/core';

/**
 * Scroll-reveal for every element with class "rv" (the template's fade-up animation).
 * Works for all pages automatically: no directive to import anywhere.
 */
@Injectable({ providedIn: 'root' })
export class RevealService {
  private started = false;

  start() {
    if (this.started || typeof document === 'undefined') return;
    this.started = true;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scan = () => {
      document.querySelectorAll<HTMLElement>('.rv:not(.in)').forEach((el) => {
        if (reduce || !('IntersectionObserver' in window)) el.classList.add('in');
        else io?.observe(el);
      });
    };

    const io =
      !reduce && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              for (const e of entries) {
                if (e.isIntersecting) {
                  e.target.classList.add('in');
                  io?.unobserve(e.target);
                }
              }
            },
            { threshold: 0, rootMargin: '0px 0px -8% 0px' },
          )
        : undefined;

    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  }
}
