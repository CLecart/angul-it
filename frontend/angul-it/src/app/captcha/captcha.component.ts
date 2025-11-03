import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CaptchaStateService, ChallengeResult } from '../state.service';

type Stage = {
  id: number;
  prompt: string;
  images?: Array<{ emoji: string; label: string }>;
  /**
   * Indices of images that must be selected for image stages.
   * Stored as an array of tile indices (0-based).
   */
  solution?: number[];
  /**
   * For text stages a single expected answer or an array of accepted
   * answers (case-insensitive). When present the text input is validated
   * against this value instead of the hard-coded "human".
   */
  expectedText?: string | string[];
  type: 'images' | 'text' | 'math' | 'timed';
  /** duration in seconds for timed challenges */
  duration?: number;
};

@Component({
  standalone: true,
  selector: 'app-captcha',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card" [class.celebrate]="celebrate">
      <div class="controls" style="justify-content:space-between;align-items:center">
        <div class="score">Score: {{ score }}</div>
        <div style="flex:1;margin:0 12px">
          <div class="progress" aria-hidden="true">
            <div class="progress-track">
              <div
                class="progress-fill"
                [style.width.%]="(currentStageIndex / stages.length) * 100"
              ></div>
            </div>
          </div>
        </div>
        <div class="hint">{{ currentStageIndex + 1 }} / {{ stages.length }}</div>
      </div>
      <h3>Challenge</h3>
      <p class="prompt">{{ stage?.prompt }}</p>

      <!-- Live region for screen readers: announces stage prompts and important state changes -->
      <div aria-live="polite" class="visually-hidden" role="status">{{ liveMessage }}</div>

      <!-- Global timer visible for every stage; resets on stage change -->
      <div class="timer" aria-live="polite" style="margin-bottom:12px">
        <strong>Time left: </strong><span>{{ timeLeft }}s</span>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <ng-container *ngIf="stage?.type === 'images'">
          <div class="grid">
            <div
              *ngFor="let img of stage?.images; let i = index"
              class="tile card"
              [class.selected]="selected.has(i)"
              (click)="toggle(i)"
              [attr.aria-pressed]="selected.has(i)"
              role="button"
              tabindex="0"
              (keydown.enter)="toggle(i)"
            >
              <div class="tile-content">
                <span class="emoji" role="img" [attr.aria-label]="img.label">{{ img.emoji }}</span>
                <span class="visually-hidden">{{ img.label }}</span>
              </div>
            </div>
          </div>
          <div class="controls">
            <button class="btn" type="submit" [disabled]="!canProceed()">Next</button>
            <button
              class="btn secondary"
              type="button"
              (click)="prev()"
              *ngIf="currentStageIndex > 0"
            >
              Back
            </button>
          </div>
        </ng-container>

        <ng-container *ngIf="stage?.type === 'text'">
          <div class="input-row">
            <div class="input-column">
              <input
                class="centered-input"
                formControlName="textAnswer"
                placeholder="Type answer"
              />
            </div>
          </div>
          <div *ngIf="form.controls['textAnswer'].invalid && form.controls['textAnswer'].touched">
            <div *ngIf="form.controls['textAnswer'].hasError('required')">Answer required.</div>
          </div>
          <div style="margin-top:12px">
            <button class="btn" type="submit" [disabled]="form.controls['textAnswer'].invalid">
              Next
            </button>
            <button
              class="btn secondary"
              type="button"
              (click)="prev()"
              *ngIf="currentStageIndex > 0"
            >
              Back
            </button>
          </div>
        </ng-container>

        <ng-container *ngIf="stage?.type === 'timed'">
          <div class="input-row">
            <div class="input-column">
              <input
                class="centered-input"
                formControlName="mathAnswer"
                placeholder="Enter number"
                [disabled]="timedOut"
              />
              <div
                *ngIf="form.controls['mathAnswer'].invalid && form.controls['mathAnswer'].touched"
              >
                <div *ngIf="form.controls['mathAnswer'].hasError('pattern')">
                  Please enter a valid integer.
                </div>
              </div>
            </div>
          </div>
          <div style="margin-top:12px">
            <button
              class="btn"
              type="submit"
              [disabled]="form.controls['mathAnswer'].invalid || timedOut"
            >
              Next
            </button>
            <button
              class="btn secondary"
              type="button"
              (click)="prev()"
              *ngIf="currentStageIndex > 0"
            >
              Back
            </button>
          </div>
          <div *ngIf="timedOut" style="margin-top:8px;color:var(--color-danger)">
            Time expired for this challenge.
          </div>
        </ng-container>

        <ng-container *ngIf="stage?.type === 'math'">
          <div class="input-row">
            <div class="input-column">
              <input
                class="centered-input"
                formControlName="mathAnswer"
                placeholder="Enter number"
              />
              <div
                *ngIf="form.controls['mathAnswer'].invalid && form.controls['mathAnswer'].touched"
              >
                <div *ngIf="form.controls['mathAnswer'].hasError('pattern')">
                  Please enter a valid integer.
                </div>
              </div>
            </div>
          </div>
          <div style="margin-top:12px">
            <button class="btn" type="submit" [disabled]="form.controls['mathAnswer'].invalid">
              Next
            </button>
            <button
              class="btn secondary"
              type="button"
              (click)="prev()"
              *ngIf="currentStageIndex > 0"
            >
              Back
            </button>
          </div>
        </ng-container>
      </form>
    </div>
  `,
})
export class CaptchaComponent implements OnInit {
  private timerId: any = null;
  timeLeft = 0;
  timedOut = false;

  private readonly DEFAULT_DURATION = 15;
  stages: Stage[] = [];
  currentStageIndex = 0;
  stage?: Stage;
  selected = new Set<number>();
  score = 0;
  celebrate = false;
  form: FormGroup;
  liveMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private state: CaptchaStateService,
  ) {
    this.form = this.fb.group({
      textAnswer: ['', Validators.required],
      mathAnswer: ['', [Validators.required, Validators.pattern(/^\s*-?\d+\s*$/)]],
    });
  }

  ngOnInit() {
    /**
     * Initialize the component.
     *
     * Load an existing session from the state service if present and restore
     * the in-memory view, otherwise generate a fresh set of stages and persist
     * an initial session state.
     *
     * This method restores the UI position (current index) and any saved
     * selections so users can resume an interrupted run.
     */
    const existing = this.state.getSession();
    if (existing) {
      this.stages = existing.stages;
      this.currentStageIndex = existing.currentIndex;
      this.restoreFromState(existing);
    } else {
      this.stages = this.generateStages();
      this.state.saveSession({
        stages: this.stages,
        currentIndex: 0,
        results: [],
      });
    }
    this.stage = this.stages[this.currentStageIndex];
    /**
     * announce initial stage and set focus
     */
    this.announceStage();
    this.startTimerForStage();
  }

  restoreFromState(s: any) {
    this.currentStageIndex = s.currentIndex || 0;
    this.stage = s.stages[this.currentStageIndex];
    const res = s.results || [];
    /**
     * Restore any saved selection for the current stage (if present).
     *
     * @param s Persisted session object loaded from CaptchaStateService
     */
    const saved = res[this.currentStageIndex] as ChallengeResult | undefined;
    if (saved && saved.selectedIndices) {
      this.selected = new Set(saved.selectedIndices);
    }
    this.announceStage();
    this.startTimerForStage();
  }

  generateStages(): Stage[] {
    /**
     * Generate a randomized, small set of challenges for a lightweight
     * gamified experience. We keep the tasks simple and deterministic in
     * complexity (small integers, common emojis for images) to keep the UX
     * accessible while still varying each run.
     */
    const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

    /**
     * Image pool uses emoji placeholders for now — lightweight and visually
     * friendly without adding asset files. Provide a human-readable label
     * for each emoji so prompts include a word (e.g. "cat") as requested.
     */
    const imagePool = [
      { emoji: '🐱', label: 'cat' },
      { emoji: '🐶', label: 'dog' },
      { emoji: '🚗', label: 'car' },
      { emoji: '🌳', label: 'tree' },
      { emoji: '🍎', label: 'apple' },
      { emoji: '✈️', label: 'plane' },
      { emoji: '🏀', label: 'ball' },
      { emoji: '🚲', label: 'bike' },
      { emoji: '🐦', label: 'bird' },
    ];

    /**
     * Build an images stage: pick 6 random tiles as objects containing the
     * emoji and a human-readable label. Ensure at least one tile matches
     * the chosen target so the challenge is always solvable.
     *
     * @returns Array of Stage definitions forming a complete captcha run.
     */
    const tiles: Array<{ emoji: string; label: string }> = [];
    for (let i = 0; i < 6; i++) {
      const pick = imagePool[randInt(0, imagePool.length - 1)];
      tiles.push({ emoji: pick.emoji, label: pick.label });
    }

    const presentLabels = Array.from(new Set(tiles.map((t) => t.label)));
    const targetLabel = presentLabels[randInt(0, presentLabels.length - 1)];

    /** Compute solution indices as all positions matching the target label. */
    const solutionIndices = tiles
      .map((t, i) => (t.label === targetLabel ? i : -1))
      .filter((i) => i >= 0);

    /**
     * Math stages: generate two independent small additions so timed and
     * untimed math challenges are not identical.
     */
    const a1 = randInt(1, 9);
    const b1 = randInt(1, 9);
    const a2 = randInt(1, 9);
    const b2 = randInt(1, 9);

    /**
     * Prepare a small pool of acceptable words for the text stage.
     * This allows varying the word and accepting synonyms (case-insensitive).
     */
    const textPool = ['human', 'person', 'visitor', 'user', 'guest'];
    const chosenText = textPool[randInt(0, textPool.length - 1)];

    return [
      {
        id: 1,
        type: 'images',
        prompt: `Select all tiles with "${targetLabel}"`,
        images: tiles,
        solution: solutionIndices,
      },
      /**
       * timed math challenge: answer within a configurable number of seconds
       */
      {
        id: 2,
        /**
         * Use '=' instead of '?' per UX request
         */
        prompt: `What is ${a1} + ${b1} =`,
        solution: [a1 + b1] as any,
        type: 'timed',
        duration: 15,
      },
      /**
       * untimed math stage (different operands)
       */
      { id: 3, prompt: `What is ${a2} + ${b2} =`, solution: [a2 + b2] as any, type: 'math' },
      {
        id: 4,
        prompt: `Type the word "${chosenText}" to continue`,
        expectedText: chosenText,
        solution: [],
        type: 'text',
      },
    ];
  }

  toggle(i: number) {
    /**
     * Toggle selection state for a tile index.
     * @param i Tile index to toggle
     */
    if (this.selected.has(i)) this.selected.delete(i);
    else this.selected.add(i);
    this.form.markAsPristine();
  }

  canProceed() {
    /**
     * Determine whether the current stage permits proceeding.
     * For image-selection stages, at least one tile must be selected.
     *
     * @returns true if user can proceed from the current stage
     */
    if (this.timedOut) return false;
    if (this.stage?.type === 'images') {
      return this.selected.size > 0;
    }
    return true;
  }

  submit() {
    /**
     * Submit the current stage, evaluate correctness, persist the result,
     * and advance to the next stage or finish the session.
     *
     * At the final stage this method computes an "all-or-nothing" verdict
     * and calls the state's finalize method so the result page shows a
     * clear pass/fail outcome.
     */
    const correct = this.evaluateStage(this.stage!, this.selected, this.form.value);
    this.state.pushResult({
      stageId: this.stage!.id,
      passed: correct,
      selectedIndices: Array.from(this.selected),
      textAnswer: this.form.value.textAnswer,
      mathAnswer: this.form.value.mathAnswer,
    });

    /**
     * Gamified scoring: award a point for a correct answer and show a short
     * celebration animation.
     */
    if (correct) {
      this.score += 1;
      this.celebrate = true;
      setTimeout(() => (this.celebrate = false), 600);
    }

    if (this.currentStageIndex + 1 >= this.stages.length) {
      /**
       * We're at the last stage: finalize the session using all-or-nothing
       * semantics. Retrieve the session, compute whether all stages were
       * passed (including the result just pushed), then finalize.
       */
      const sess = this.state.getSession();
      /** Ensure we have the most recent results; if not, treat as failed. */
      const results = sess?.results || [];
      const allPassed =
        results.length === this.stages.length && results.every((r) => !!r && r.passed === true);
      this.state.finalize(allPassed);
      /**
       * Navigate to results page (the ResultComponent will display a clear
       * pass/fail verdict based on `session.completed`).
       */
      this.router.navigate(['/result']);
    } else {
      this.currentStageIndex++;
      this.stage = this.stages[this.currentStageIndex];
      this.selected = new Set();
      this.form.reset();
      this.state.updateIndex(this.currentStageIndex);
      /**
       * announce and focus the new stage
       */
      this.announceStage();
      this.startTimerForStage();
    }
  }

  evaluateStage(stage: Stage, selected: Set<number>, value: any) {
    /**
     * Evaluate whether the provided answer is correct for the given stage.
     *
     * - Image stages compare the exact set of selected indices with the
     *   expected solution indices (order-insensitive, size must match).
     * - Math stages parse the provided value as an integer and compare to the
     *   expected numeric result.
     * - Text stages compare the trimmed, lower-cased answer against a single
     *   expected value or a list of accepted synonyms.
     *
     * @param stage The Stage definition to evaluate
     * @param selected Set of selected tile indices for image stages
     * @param value Form values (mathAnswer/textAnswer)
     * @returns true when the answer is correct
     */
    if (stage.type === 'images') {
      const want = new Set(stage.solution || []);
      if (want.size !== selected.size) return false;
      for (const s of selected) if (!want.has(s)) return false;
      return true;
    }
    if (stage.type === 'math') {
      const raw = value.mathAnswer;
      const parsed = parseInt(String(raw || '').trim(), 10);
      const expected = stage.solution ? Number((stage.solution as any)[0]) : NaN;
      if (Number.isNaN(parsed) || Number.isNaN(expected)) return false;
      return parsed === expected;
    }
    if (stage.type === 'text') {
      const txt = (value.textAnswer || '').trim().toLowerCase();
      if (!stage.expectedText) return false;
      const expected = stage.expectedText;
      if (Array.isArray(expected)) {
        return expected.map((e) => String(e).toLowerCase()).includes(txt);
      }
      return txt === String(expected).toLowerCase();
    }
    if (stage.type === 'timed') {
      if (this.timedOut) return false;
      const raw = value.mathAnswer;
      const parsed = parseInt(String(raw || '').trim(), 10);
      const expected = stage.solution ? Number((stage.solution as any)[0]) : NaN;
      if (Number.isNaN(parsed) || Number.isNaN(expected)) return false;
      return parsed === expected;
    }
    return false;
  }

  startTimerForStage() {
    /**
     * clear previous timer
     */
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.timedOut = false;
    this.timeLeft = 0;
    if (!this.stage) return;
    const duration = this.stage.duration ?? this.DEFAULT_DURATION;
    this.timeLeft = duration;
    this.timerId = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) {
        this.timedOut = true;
        clearInterval(this.timerId);
        this.timerId = null;
        /**
         * announce timeout
         */
        this.liveMessage = 'Time expired for this challenge.';
      }
    }, 1000);
  }

  ngOnDestroy() {
    if (this.timerId) clearInterval(this.timerId);
  }

  prev() {
    /**
     * Navigate to the previous stage if possible and persist the index.
     */
    if (this.currentStageIndex > 0) {
      this.currentStageIndex--;
      this.stage = this.stages[this.currentStageIndex];
      this.announceStage();
      this.state.updateIndex(this.currentStageIndex);
      /**
       * ensure timer is started/reset when navigating back to a timed stage
       */
      this.startTimerForStage();
    }
  }

  /** Update the aria-live message and move focus to the primary interactive element */
  private announceStage() {
    if (!this.stage) return;
    /**
     * announce prompt and type
     */
    this.liveMessage = `Stage ${this.currentStageIndex + 1} of ${this.stages.length}: ${this.stage.prompt}`;
    /**
     * small timeout to allow DOM update
     */
    setTimeout(() => {
      try {
        const host = document.querySelector('app-captcha');
        if (!host) return;
        /**
         * try to focus the first input, otherwise the first tile button
         */
        const input = host.querySelector('input');
        if (input && (input as HTMLElement).focus) {
          (input as HTMLElement).focus();
          return;
        }
        const tile = host.querySelector('.tile[role="button"]');
        if (tile && (tile as HTMLElement).focus) (tile as HTMLElement).focus();
      } catch (e) {
        /**
         * ignore focus errors
         */
      }
    }, 50);
  }
}
