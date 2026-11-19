import { AfterViewInit, Directive, ElementRef, OnDestroy, inject, input } from '@angular/core';

/** Counts a number up from 0 when it scrolls into view: <b [appCountUp]="120" suffix="+"></b> */
@Directive({ selector: '[appCountUp]' })
export class CountUp implements AfterViewInit, OnDestroy {
  readonly appCountUp = input.required<number>();
  readonly suffix = input('');

  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private io?: IntersectionObserver;
  private frame = 0;

  ngAfterViewInit() {
    const to = this.appCountUp();
    const sfx = this.suffix();
    const final = to.toLocaleString() + sfx;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      this.el.textContent = final;
      return;
    }
    this.el.textContent = '0' + sfx;
    this.io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        this.io?.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 1200);
          const eased = 1 - Math.pow(1 - p, 3);
          this.el.textContent = Math.round(to * eased).toLocaleString() + sfx;
          if (p < 1) this.frame = requestAnimationFrame(tick);
        };
        this.frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    this.io.observe(this.el);
  }

  ngOnDestroy() {
    this.io?.disconnect();
    cancelAnimationFrame(this.frame);
  }
}
