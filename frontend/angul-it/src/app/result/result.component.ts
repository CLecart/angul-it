import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CaptchaStateService } from '../state.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-result',
  template: `
    <div class="card">
      <h2>Results</h2>
      <div *ngIf="session">
        <p>Completed: {{ session.completed }}</p>
        <div *ngFor="let r of session.results; let i = index">
          <div class="card">Stage {{ i + 1 }} - {{ r?.passed ? 'Passed' : 'Failed' }}</div>
        </div>
        <div class="controls">
          <button class="btn" (click)="restart()">New Challenge</button>
        </div>
      </div>
    </div>
  `,
})
export class ResultComponent {
  session: any;
  constructor(
    private state: CaptchaStateService,
    private router: Router,
  ) {
    this.session = this.state.getSession();
  }

  restart() {
    this.state.reset();
    this.router.navigate(['/']);
  }
}
