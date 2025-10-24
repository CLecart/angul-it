import { Injectable } from "@angular/core";
import { CanActivate, Router } from "@angular/router";
import { CaptchaStateService } from "./state.service";

@Injectable({ providedIn: "root" })
export class ResultGuard implements CanActivate {
  constructor(
    private state: CaptchaStateService,
    private router: Router
  ) {}
  canActivate(): boolean {
    const s = this.state.getSession();
    if (s && s.completed) {
      return true;
    }
    // redirect back to captcha if not completed
    this.router.navigate(["/captcha"]);
    return false;
  }
}
