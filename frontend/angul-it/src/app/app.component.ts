import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeService } from './theme.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule],
  selector: 'app-root',
  template: `
    <header class="topbar">
      <div class="container topbar-inner">
        <div class="brand">Angul-It</div>
        <div class="actions">
          <button
            class="btn ghost theme-toggle"
            (click)="toggleTheme()"
            [attr.aria-pressed]="isDark()"
          >
            <span *ngIf="!isDark()">🌙</span>
            <span *ngIf="isDark()">☀️</span>
          </button>
        </div>
      </div>
    </header>
    <main class="container">
      <div class="route-inner">
        <router-outlet #o="outlet"></router-outlet>
      </div>
    </main>
  `,
  styles: [
    `
      .route-inner > * {
        animation: angulit-fade-in 220ms ease-out both;
      }

      @keyframes angulit-fade-in {
        from {
          opacity: 0;
          transform: translateY(6px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class AppComponent {
  constructor(private theme: ThemeService) {}

  /**
   * disable animations when the user prefers reduced motion
   */
  animationsDisabled =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  toggleTheme() {
    this.theme.toggle();
  }

  isDark() {
    return this.theme.isDark();
  }
}
