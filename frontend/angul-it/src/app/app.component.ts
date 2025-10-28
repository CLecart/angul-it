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
    <main class="container"><router-outlet></router-outlet></main>
  `,
})
export class AppComponent {
  constructor(private theme: ThemeService) {}

  toggleTheme() {
    this.theme.toggle();
  }

  isDark() {
    return this.theme.isDark();
  }
}
