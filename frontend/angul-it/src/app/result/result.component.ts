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
        <div
          class="result-verdict"
          [class.success]="session.completed"
          [class.fail]="!session.completed"
        >
          <h3 *ngIf="session.completed">Success — Captcha validated</h3>
          <h3 *ngIf="!session.completed">Failure — Captcha not validated</h3>
        </div>

        <p>Stages passed: {{ passedCount }} / {{ totalStages }}</p>

        <div *ngFor="let r of session.results; let i = index">
          <div class="card" [class.passed]="r?.passed" [class.failed]="!r?.passed">
            Stage {{ i + 1 }} - {{ r?.passed ? 'Passed' : 'Failed' }}
          </div>
        </div>

        <div class="controls">
          <button class="btn" (click)="restart()">Try again</button>
        </div>
      </div>
    </div>
  `,
})
export class ResultComponent {
  session: any;
  passedCount = 0;
  totalStages = 0;
  constructor(
    private state: CaptchaStateService,
    private router: Router,
  ) {
    this.session = this.state.getSession();
    if (this.session) {
      this.totalStages = (this.session.stages || []).length;
      this.passedCount = (this.session.results || []).filter((r: any) => r && r.passed).length;
    }
  }

  restart() {
    this.state.reset();
    this.router.navigate(['/']);
  }
}
