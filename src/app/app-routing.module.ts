import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { HomeComponent } from "./home/home.component";
import { CaptchaComponent } from "./captcha/captcha.component";
import { ResultComponent } from "./result/result.component";
import { ResultGuard } from "./result.guard";

const routes: Routes = [
  { path: "", component: HomeComponent },
  { path: "captcha", component: CaptchaComponent },
  { path: "result", component: ResultComponent, canActivate: [ResultGuard] },
  { path: "**", redirectTo: "" },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
