import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeService } from './theme.service';
import { trigger, transition, style, animate } from '@angular/animations';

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
    <main class="container" [@.disabled]="animationsDisabled">
      <div [@routeAnimation]>
        <router-outlet #o="outlet"></router-outlet>
      </div>
    </main>
  `,
  animations: [
    trigger('routeAnimation', [
      /**
       * use state-based transitions instead of synthetic :enter/:leave
       */
      transition('void => *', [
        style({ opacity: 0, transform: 'translateY(6px)' }),
        animate('220ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
      transition('* => void', [
        animate('180ms ease-in', style({ opacity: 0, transform: 'translateY(-6px)' })),
      ]),
    ]),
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
