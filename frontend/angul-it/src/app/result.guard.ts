import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { CaptchaStateService } from './state.service';

@Injectable({ providedIn: 'root' })
export class ResultGuard implements CanActivate {
  constructor(
    private state: CaptchaStateService,
    private router: Router,
  ) {}
  /**
   * Allow activation of the results route only when the current session is
   * completed. If the session is not completed, redirect to the captcha
   * start and deny route activation.
   */
  canActivate(): boolean {
    const s = this.state.getSession();
    if (s && s.completed) {
      return true;
    }
    this.router.navigate(['/captcha']);
    return false;
  }
}
