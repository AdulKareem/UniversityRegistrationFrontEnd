import { Directive, ElementRef, OnDestroy, inject, input } from '@angular/core';
import { fxEnabled } from './fx-support';

/**
 * 3D tilt toward the cursor:  <article appTilt> or <article [appTilt]="8">
 * Writes --rx / --ry on the host; the .ui-tilt class (ui-kit.css) turns them into a transform.
 */
@Directive({
  selector: '[appTilt]',
  host: {
    class: 'ui-tilt',
    '(pointerenter)': 'enter($event)',
    '(pointermove)': 'move($event)',
    '(pointerleave)': 'leave()',
  },
})
export class Tilt implements OnDestroy {
  /** maximum rotation in degrees (a bare `appTilt` attribute uses 6) */
  readonly appTilt = input<number | string>(6);

  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private enabled = fxEnabled();
  private frame = 0;

  enter(e: PointerEvent) {
    if (this.enabled && e.pointerType === 'mouse') this.el.classList.add('is-tilting');
  }

  move(e: PointerEvent) {
    if (!this.enabled || e.pointerType !== 'mouse') return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      const max = Number(this.appTilt()) || 6;
      const r = this.el.getBoundingClientRect();
      const px = (clientX - r.left) / r.width - 0.5;
      const py = (clientY - r.top) / r.height - 0.5;
      this.el.style.setProperty('--ry', `${(px * 2 * max).toFixed(2)}deg`);
      this.el.style.setProperty('--rx', `${(-py * 2 * max).toFixed(2)}deg`);
    });
  }

  leave() {
    cancelAnimationFrame(this.frame);
    this.el.classList.remove('is-tilting');
    this.el.style.removeProperty('--rx');
    this.el.style.removeProperty('--ry');
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.frame);
  }
}
