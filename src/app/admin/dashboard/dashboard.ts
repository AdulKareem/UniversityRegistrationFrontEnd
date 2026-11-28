import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private dashboard = inject(DashboardService);
  readonly stats = this.dashboard.summary;
  readonly error = this.dashboard.error;

  readonly bars = computed(() => {
    const rows = this.dashboard.byDepartment();
    const max = Math.max(1, ...rows.map((r) => r.registrationcount));
    return rows.map((r) => ({
      name: r.departmentname,
      count: r.registrationcount,
      percent: Math.round((r.registrationcount / max) * 100),
    }));
  });

  ngOnInit() {
    this.dashboard.load();
  }
}
