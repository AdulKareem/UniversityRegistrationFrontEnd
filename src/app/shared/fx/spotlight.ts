import { Directive, ElementRef, OnDestroy, inject } from '@angular/core';
import { fxEnabled } from './fx-support';

/**
 * Cursor-following spotlight border + glow:  <div appSpotlight>
 * Writes --sx / --sy (px) on the host; the .ui-spot class (ui-kit.css) paints the light.
 */
@Directive({
  selector: '[appSpotlight]',
  host: { class: 'ui-spot', '(pointermove)': 'move($event)' },
})
export class Spotlight implements OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private enabled = fxEnabled();
  private frame = 0;

  move(e: PointerEvent) {
    if (!this.enabled || e.pointerType !== 'mouse') return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      const r = this.el.getBoundingClientRect();
      this.el.style.setProperty('--sx', `${(clientX - r.left).toFixed(1)}px`);
      this.el.style.setProperty('--sy', `${(clientY - r.top).toFixed(1)}px`);
    });
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.frame);
  }
}
