import { TestBed } from '@angular/core/testing';
import { CaptchaStateService } from './state.service';

describe('CaptchaStateService', () => {
  let service: CaptchaStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CaptchaStateService);
    /**
     * Start from a clean state
     */
    service.reset();
  });

  it('should save and load a session', () => {
    const session = { stages: [], currentIndex: 1, results: [] } as any;
    service.saveSession(session);
    const loaded = service.getSession();
    expect(loaded).toBeTruthy();
    expect(loaded!.currentIndex).toBe(1);
  });

  it('finalize should set finalized and completed flags', () => {
    service.saveSession({ stages: [1, 2], currentIndex: 0, results: [] } as any);
    service.finalize(true);
    const s = service.getSession();
    expect(s).toBeTruthy();
    expect(s!.finalized).toBeTrue();
    expect(s!.completed).toBeTrue();
    /**
     * reset and finalize false
     */
    service.saveSession({ stages: [1, 2], currentIndex: 0, results: [] } as any);
    service.finalize(false);
    const s2 = service.getSession();
    expect(s2).toBeTruthy();
    expect(s2!.finalized).toBeTrue();
    expect(s2!.completed).toBeFalse();
  });
});
