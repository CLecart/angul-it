import { FormBuilder } from '@angular/forms';
import { CaptchaComponent } from './captcha.component';

describe('CaptchaComponent.evaluateStage', () => {
  const fb = new FormBuilder();
  const routerStub: any = {};
  const stateStub: any = {};
  const component = new CaptchaComponent(fb, routerStub, stateStub);

  it('validates image stages with exact matching indices', () => {
    const stage: any = { type: 'images', solution: [1, 3] };
    const selected = new Set<number>([1, 3]);
    expect(component.evaluateStage(stage, selected, {})).toBeTrue();
    /**
     * wrong size
     */
    const selected2 = new Set<number>([1]);
    expect(component.evaluateStage(stage, selected2, {})).toBeFalse();
    /**
     * extra wrong index
     */
    const selected3 = new Set<number>([1, 2, 3]);
    expect(component.evaluateStage(stage, selected3, {})).toBeFalse();
  });

  it('validates math stage numeric parsing and equality', () => {
    const stage: any = { type: 'math', solution: [13] };
    expect(component.evaluateStage(stage, new Set(), { mathAnswer: '13' })).toBeTrue();
    expect(component.evaluateStage(stage, new Set(), { mathAnswer: ' 13 ' })).toBeTrue();
    expect(component.evaluateStage(stage, new Set(), { mathAnswer: '12' })).toBeFalse();
    expect(component.evaluateStage(stage, new Set(), { mathAnswer: 'abc' })).toBeFalse();
  });

  it('validates text stage with single and multiple accepted answers', () => {
    const stageSingle: any = { type: 'text', expectedText: 'Human' };
    expect(component.evaluateStage(stageSingle, new Set(), { textAnswer: 'human' })).toBeTrue();
    expect(component.evaluateStage(stageSingle, new Set(), { textAnswer: ' Human ' })).toBeTrue();
    expect(component.evaluateStage(stageSingle, new Set(), { textAnswer: 'other' })).toBeFalse();

    const stageMulti: any = { type: 'text', expectedText: ['human', 'person'] };
    expect(component.evaluateStage(stageMulti, new Set(), { textAnswer: 'Person' })).toBeTrue();
  });
});

describe('CaptchaComponent timed behavior', () => {
  const fb = new FormBuilder();
  const routerStub: any = {};
  const stateStub: any = {};
  let component: CaptchaComponent;

  beforeEach(() => {
    component = new CaptchaComponent(fb, routerStub, stateStub);
  });

  it('returns true for timed stage when answered before timeout', () => {
    const stage: any = { type: 'timed', solution: [5], duration: 5 };
    const selected = new Set<number>();
    component.timedOut = false;
    expect(component.evaluateStage(stage, selected, { mathAnswer: '5' })).toBeTrue();
  });

  it('returns false for timed stage when timedOut is true', () => {
    const stage: any = { type: 'timed', solution: [7], duration: 3 };
    const selected = new Set<number>();
    component.timedOut = true;
    expect(component.evaluateStage(stage, selected, { mathAnswer: '7' })).toBeFalse();
  });

  it('startTimerForStage sets timedOut after duration elapses', () => {
    jasmine.clock().install();
    try {
      const stage: any = { type: 'timed', solution: [2], duration: 2 };
      component.stage = stage;
      component.startTimerForStage();
      expect(component.timeLeft).toBe(2);
      /**
       * advance two seconds to trigger timeout
       */
      jasmine.clock().tick(2001);
      expect(component.timedOut).toBeTrue();
      expect(component.timeLeft).toBeLessThanOrEqual(0);
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
