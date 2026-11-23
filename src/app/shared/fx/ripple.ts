import { Directive, ElementRef, inject } from '@angular/core';
import { reducedMotion } from './fx-support';

/**
 * Material-style ripple from the press point:  <button class="btn" appRipple>
 * Adds a short-lived .ui-ripple-dot (ui-kit.css) and removes it when its animation ends.
 */
@Directive({
  selector: '[appRipple]',
  host: { class: 'ui-ripple', '(pointerdown)': 'press($event)' },
})
export class Ripple {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  press(e: PointerEvent) {
    if (reducedMotion() || e.button > 0) return;
    const r = this.el.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const dot = document.createElement('span');
    dot.className = 'ui-ripple-dot';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.width = dot.style.height = `${size}px`;
    dot.style.left = `${e.clientX - r.left - size / 2}px`;
    dot.style.top = `${e.clientY - r.top - size / 2}px`;
    dot.addEventListener('animationend', () => dot.remove(), { once: true });
    this.el.appendChild(dot);
  }
}
