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
      <h2>Résultats</h2>
      <div *ngIf="session">
        <div
          class="result-verdict"
          [class.success]="session.completed"
          [class.fail]="!session.completed"
        >
          <h3 *ngIf="session.completed">Succès — Captcha validé</h3>
          <h3 *ngIf="!session.completed">Échec — Captcha non validé</h3>
        </div>

        <p>Stages réussis: {{ passedCount }} / {{ totalStages }}</p>

        <div *ngFor="let r of session.results; let i = index">
          <div class="card" [class.passed]="r?.passed" [class.failed]="!r?.passed">
            Stage {{ i + 1 }} - {{ r?.passed ? 'Valide' : 'Invalide' }}
          </div>
        </div>

        <div class="controls">
          <button class="btn" (click)="restart()">Nouvelle tentative</button>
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
