import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ResultGuard } from './result.guard';
import { CaptchaStateService } from './state.service';

describe('ResultGuard', () => {
  let guard: ResultGuard;
  let state: CaptchaStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CaptchaStateService,
        // provide a lightweight Router mock for tests
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },
      ],
    });
    guard = TestBed.inject(ResultGuard);
    state = TestBed.inject(CaptchaStateService);
    state.reset();
  });

  it('should prevent activation when session not finalized', () => {
    state.saveSession({ stages: [], currentIndex: 0, results: [] } as any);
    const can = guard.canActivate();
    expect(can).toBeFalse();
  });

  it('should allow activation when session finalized', () => {
    state.saveSession({ stages: [], currentIndex: 0, results: [], finalized: true } as any);
    const can = guard.canActivate();
    expect(can).toBeTrue();
  });
});
