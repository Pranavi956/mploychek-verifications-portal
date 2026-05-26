import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <header class="topbar" *ngIf="auth.isAuthenticated()">
      <div class="brand">
        <span class="brand-mark">MC</span>
        <span class="brand-name">MPloyChek</span>
        <span class="brand-divider">|</span>
        <span class="brand-tag">Verifications Portal</span>
      </div>
      <nav class="nav-links">
        <a routerLink="/dashboard">Dashboard</a>
        <a *ngIf="auth.isAdmin()" routerLink="/admin/users">Manage Users</a>
      </nav>
      <div class="user-block">
        <div class="user-info">
          <span class="user-name">{{ auth.user()?.fullName }}</span>
          <span class="user-role">{{ auth.user()?.role }}</span>
        </div>
        <button class="ghost-btn" (click)="logout()">Logout</button>
      </div>
    </header>

    <main class="page-body">
      <router-outlet />
    </main>
  `,
  styleUrl: './app.component.scss',
})
export class AppComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
  }
}
