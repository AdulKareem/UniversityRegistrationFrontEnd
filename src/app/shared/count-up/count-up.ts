import { Directive, ElementRef, OnDestroy, effect, inject, input, untracked } from '@angular/core';

/**
 * Counts a number up when it scrolls into view: <b [appCountUp]="120" suffix="+"></b>
 * Re-animates when the value changes later (e.g. after data arrives from the API).
 */
@Directive({ selector: '[appCountUp]' })
export class CountUp implements OnDestroy {
  readonly appCountUp = input.required<number>();
  readonly suffix = input('');

  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private io?: IntersectionObserver;
  private frame = 0;
  private visible = false;
  private shown = 0;
  private readonly instant =
    typeof window === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !('IntersectionObserver' in window);

  constructor() {
    if (!this.instant) {
      this.io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          this.io?.disconnect();
          this.visible = true;
          this.animate(this.appCountUp(), this.suffix());
        },
        { threshold: 0.5 },
      );
      this.io.observe(this.el);
    }

    effect(() => {
      const to = this.appCountUp();
      const sfx = this.suffix();
      untracked(() => {
        if (this.instant) this.write(to, sfx);
        else if (this.visible) this.animate(to, sfx);
        else this.write(0, sfx);
      });
    });
  }

  private write(n: number, sfx: string) {
    this.shown = n;
    this.el.textContent = n.toLocaleString() + sfx;
  }

  private animate(to: number, sfx: string) {
    cancelAnimationFrame(this.frame);
    const from = this.shown;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1200);
      const eased = 1 - Math.pow(1 - p, 3);
      this.write(Math.round(from + (to - from) * eased), sfx);
      if (p < 1) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  ngOnDestroy() {
    this.io?.disconnect();
    cancelAnimationFrame(this.frame);
  }
}
