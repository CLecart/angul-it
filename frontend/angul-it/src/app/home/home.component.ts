import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { CaptchaStateService } from "../state.service";

@Component({
  selector: "app-home",
  template: `
    <div class="card">
      <h2>Welcome to Angul-It</h2>
      <p>Multi-stage captcha demo. Your progress is saved in the browser.</p>
      <button class="btn" (click)="start()">Start Challenges</button>
    </div>
  `,
})
export class HomeComponent {
  constructor(
    private router: Router,
    private state: CaptchaStateService
  ) {}
  start() {
    this.state.reset();
    this.router.navigate(["/captcha"]);
  }
}
