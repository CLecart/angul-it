import { FormBuilder } from '@angular/forms';
import { CaptchaComponent } from './captcha.component';

describe('CaptchaComponent accessibility', () => {
  const fb = new FormBuilder();
  const routerStub: any = {};
  const stateStub: any = {
    getSession: () => null,
    saveSession: () => {},
    pushResult: () => {},
    updateIndex: () => {},
    finalize: () => {},
  };

  let component: CaptchaComponent;

  beforeEach(() => {
    component = new CaptchaComponent(fb, routerStub, stateStub);
  });

  it('has an aria-live polite status region', () => {
    /**
     * The template includes a visually-hidden aria-live element which is exposed
     * via announceStage through `liveMessage`. We only assert that the property
     * exists here and that announceStage updates it.
     */
    expect(component.liveMessage).toBe('');
    component.stage = { id: 1, type: 'math', prompt: 'x', solution: [1] } as any;
    component.currentStageIndex = 0;
    (component as any).announceStage();
    /**
     * announceStage populates liveMessage synchronously, so it should be non-empty
     */
    expect(component.liveMessage.length).toBeGreaterThan(0);
    expect(component.liveMessage).toContain('Stage 1 of');
  });

  it('attempts to focus the first input when announcing a stage', (done) => {
    /**
     * Spy on document.querySelector to simulate the host and an input element.
     */
    const focusSpy = jasmine.createSpy('focus');
    const fakeInput = { focus: focusSpy } as unknown as HTMLElement;
    const original = document.querySelector;
    spyOn(document, 'querySelector').and.callFake((sel: string) => {
      /**
       * When the component looks for the host, return a fake host object with querySelector
       */
      if (sel === 'app-captcha') {
        return {
          querySelector: (inner: string) => {
            if (inner === 'input') return fakeInput;
            return null;
          },
        } as unknown as Element;
      }
      return original.call(document, sel as any);
    });

    component.stage = { id: 2, type: 'math', prompt: '5 + 3 =', solution: [8] } as any;
    component.currentStageIndex = 1;
    /**
     * announceStage calls setTimeout(..., 50) before focusing; wait a bit
     */
    (component as any).announceStage();
    setTimeout(() => {
      expect(focusSpy).toHaveBeenCalled();
      done();
    }, 80);
  });
});
