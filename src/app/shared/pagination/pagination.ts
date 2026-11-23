import { Component, computed, input, output } from '@angular/core';
import { Icon } from '../icon/icon';

/** Page numbers with prev / next and "…" gaps. Purely presentational: the parent owns the page. */
@Component({
  selector: 'app-pagination',
  imports: [Icon],
  templateUrl: './pagination.html',
})
export class Pagination {
  readonly total = input.required<number>();
  readonly size = input(8);
  readonly page = input(1);
  /** the noun in "Showing 1–8 of 46 courses" */
  readonly label = input('courses');
  readonly pageChange = output<number>();

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.size())));
  readonly from = computed(() => (this.total() === 0 ? 0 : (this.page() - 1) * this.size() + 1));
  readonly to = computed(() => Math.min(this.total(), this.page() * this.size()));

  /** e.g. 1 … 4 5 6 … 12 */
  readonly items = computed<(number | null)[]>(() => {
    const n = this.pageCount();
    const p = this.page();
    if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1);
    const out: (number | null)[] = [1];
    const start = Math.max(2, p - 1);
    const end = Math.min(n - 1, p + 1);
    if (start > 2) out.push(null);
    for (let i = start; i <= end; i++) out.push(i);
    if (end < n - 1) out.push(null);
    out.push(n);
    return out;
  });

  go(n: number) {
    if (n < 1 || n > this.pageCount() || n === this.page()) return;
    this.pageChange.emit(n);
  }
}
