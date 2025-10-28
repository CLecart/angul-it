import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { CaptchaComponent } from './captcha/captcha.component';
import { ResultComponent } from './result/result.component';
import { AppRoutingModule } from './app-routing.module';

@NgModule({
  declarations: [],
  imports: [
    BrowserModule,
    ReactiveFormsModule,
    AppRoutingModule,
    RouterModule,
    HomeComponent,
    CaptchaComponent,
    ResultComponent,
  ],
  /**
   * 
   * * Root bootstrap is handled via `bootstrapApplication` in `main.ts`.
   * * This module remains to provide imports/providers for `importProvidersFrom(AppModule)`.
   * 
   */
})
export class AppModule {}
