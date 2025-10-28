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
    // wrong size
    const selected2 = new Set<number>([1]);
    expect(component.evaluateStage(stage, selected2, {})).toBeFalse();
    // extra wrong index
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
