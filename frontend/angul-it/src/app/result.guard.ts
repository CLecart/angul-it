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
   * Allow activation of the results route only when the current session run
   * has been finalized (user completed all stages). `completed` indicates
   * whether the run passed all stages (all-or-nothing). If the session has
   * not been finalized yet, redirect to the captcha start and deny access.
   */
  canActivate(): boolean {
    const s = this.state.getSession();
    if (s && s.finalized) {
      return true;
    }
    this.router.navigate(['/captcha']);
    return false;
  }
}
