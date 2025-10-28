import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ResultComponent } from './result.component';
import { CaptchaStateService } from '../state.service';

describe('ResultComponent', () => {
  let fixture: ComponentFixture<ResultComponent>;
  let component: ResultComponent;
  let state: CaptchaStateService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, ResultComponent],
      providers: [CaptchaStateService],
    }).compileComponents();

    state = TestBed.inject(CaptchaStateService);
    router = TestBed.inject(Router);
    state.reset();
  });

  it('shows success when session.completed is true', () => {
    state.saveSession({
      stages: [1],
      currentIndex: 0,
      results: [{ stageId: 1, passed: true }],
      finalized: true,
      completed: true,
    } as any);
    fixture = TestBed.createComponent(ResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Success');
    expect(el.textContent).toContain('Stages passed: 1 / 1');
  });

  it('shows fail when session.completed is false', () => {
    state.saveSession({
      stages: [1, 2],
      currentIndex: 0,
      results: [
        { stageId: 1, passed: true },
        { stageId: 2, passed: false },
      ],
      finalized: true,
      completed: false,
    } as any);
    fixture = TestBed.createComponent(ResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Failure');
    expect(el.textContent).toContain('Stages passed: 1 / 2');
  });
});
