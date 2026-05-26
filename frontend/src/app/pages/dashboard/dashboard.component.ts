import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { RecordService } from '../../services/record.service';
import { BgvRecord } from '../../models/user.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly records = inject(RecordService);

  readonly loading = signal(true);
  readonly errorMsg = signal<string | null>(null);
  readonly data = signal<BgvRecord[]>([]);
  readonly delayMs = signal(environment.dashboardLoadDelayMs);

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.errorMsg.set(null);
    // The dashboard intentionally calls the API with a configurable delay
    // so we can showcase async/loading UX on first paint.
    this.records.list(this.delayMs()).subscribe({
      next: (rows) => {
        this.data.set(rows);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Could not load records.');
        this.loading.set(false);
      },
    });
  }

  setDelay(ms: number): void {
    this.delayMs.set(ms);
    this.fetch();
  }

  statusClass(s: BgvRecord['status']): string {
    switch (s) {
      case 'Verified':    return 'pill pill-green';
      case 'In Progress': return 'pill pill-blue';
      case 'Pending':     return 'pill pill-amber';
      case 'Discrepant':  return 'pill pill-red';
    }
  }

  countByStatus(s: BgvRecord['status']): number {
    return this.data().filter((r) => r.status === s).length;
  }
}
