import { Directive, ElementRef, OnDestroy, inject, input } from '@angular/core';
import { fxEnabled } from './fx-support';

/**
 * Button that leans toward the cursor:  <a class="btn" appMagnetic>
 * Writes --mx / --my (px); .btn.ui-magnetic (ui-kit.css) applies them.
 */
@Directive({
  selector: '[appMagnetic]',
  host: {
    class: 'ui-magnetic',
    '(pointermove)': 'move($event)',
    '(pointerleave)': 'leave()',
    '(blur)': 'leave()',
  },
})
export class Magnetic implements OnDestroy {
  /** share of the cursor offset the button follows (a bare attribute uses 0.3) */
  readonly appMagnetic = input<number | string>(0.3);

  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private enabled = fxEnabled();
  private frame = 0;

  move(e: PointerEvent) {
    if (!this.enabled || e.pointerType !== 'mouse') return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      const k = Number(this.appMagnetic()) || 0.3;
      const r = this.el.getBoundingClientRect();
      const dx = (clientX - (r.left + r.width / 2)) * k;
      const dy = (clientY - (r.top + r.height / 2)) * k;
      const clamp = (n: number) => Math.max(-10, Math.min(10, n));
      this.el.style.setProperty('--mx', `${clamp(dx).toFixed(1)}px`);
      this.el.style.setProperty('--my', `${clamp(dy).toFixed(1)}px`);
    });
  }

  leave() {
    cancelAnimationFrame(this.frame);
    this.el.style.removeProperty('--mx');
    this.el.style.removeProperty('--my');
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.frame);
  }
}
