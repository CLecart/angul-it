import { TestBed } from '@angular/core/testing';
import { CaptchaStateService } from './state.service';

describe('CaptchaStateService localStorage persistence', () => {
  let service: CaptchaStateService;
  const KEY = 'angulit_session_v1';

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CaptchaStateService);
    /**
     * clear localStorage mock
     */
    localStorage.removeItem(KEY);
    service.reset();
  });

  it('persists session into localStorage key', () => {
    const session = { stages: [1], currentIndex: 0, results: [] } as any;
    service.saveSession(session);
    const raw = localStorage.getItem(KEY);
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw as string);
    expect(parsed.currentIndex).toBe(0);
  });
});
