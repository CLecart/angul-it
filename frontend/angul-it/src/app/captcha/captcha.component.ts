import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CaptchaStateService, ChallengeResult } from '../state.service';

type Stage = {
  id: number;
  prompt: string;
  images?: string[];
  solution?: number[]; // indices of images that must be selected
  type: 'images' | 'text' | 'math';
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

      <form [formGroup]="form" (ngSubmit)="submit()">
        <ng-container *ngIf="stage?.type === 'images'">
          <div class="grid">
            <div
              *ngFor="let img of stage?.images; let i = index"
              class="tile card"
              [class.selected]="selected.has(i)"
              (click)="toggle(i)"
            >
              <div class="tile-content">{{ img }}</div>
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
          <input formControlName="textAnswer" placeholder="Type answer" />
          <div *ngIf="form.controls['textAnswer'].invalid && form.controls['textAnswer'].touched">
            Answer required.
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

        <ng-container *ngIf="stage?.type === 'math'">
          <input formControlName="mathAnswer" placeholder="Enter number" />
          <div *ngIf="form.controls['mathAnswer'].invalid && form.controls['mathAnswer'].touched">
            <div *ngIf="form.controls['mathAnswer'].hasError('required')">Answer required.</div>
            <div *ngIf="form.controls['mathAnswer'].hasError('pattern')">
              Please enter a valid integer.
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
  stages: Stage[] = [];
  currentStageIndex = 0;
  stage?: Stage;
  selected = new Set<number>();
  score = 0;
  celebrate = false;
  form: FormGroup;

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
  }

  restoreFromState(s: any) {
    this.currentStageIndex = s.currentIndex || 0;
    this.stage = s.stages[this.currentStageIndex];
    const res = s.results || [];
    /**
     * Restore any saved selection for the current stage (if present).
     */
    const saved = res[this.currentStageIndex] as ChallengeResult | undefined;
    if (saved && saved.selectedIndices) {
      this.selected = new Set(saved.selectedIndices);
    }
  }

  generateStages(): Stage[] {
    /**
     * Generate a randomized, small set of challenges for a lightweight
     * gamified experience. We keep the tasks simple and deterministic in
     * complexity (small integers, common emojis for images) to keep the UX
     * accessible while still varying each run.
     */
    const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

    // Image pool uses emoji placeholders for now — lightweight and visually
    // friendly without adding asset files.
    const imagePool = ['🐱', '🐶', '🚗', '🌳', '🍎', '✈️', '🏀', '🚲', '🐦'];

    // Build an images stage: pick 6 random tiles and choose 1-3 correct ones.
    const tiles: string[] = [];
    for (let i = 0; i < 6; i++) tiles.push(imagePool[randInt(0, imagePool.length - 1)]);
    const correctCount = randInt(1, 3);
    const solutionIndices: number[] = [];
    while (solutionIndices.length < correctCount) {
      const idx = randInt(0, tiles.length - 1);
      if (!solutionIndices.includes(idx)) solutionIndices.push(idx);
    }

    // Math stage: simple addition of small integers for easy mental math.
    const a = randInt(1, 9);
    const b = randInt(1, 9);

    return [
      {
        id: 1,
        type: 'images',
        prompt: `Select all tiles matching the target pattern`,
        images: tiles,
        solution: solutionIndices,
      },
      { id: 2, prompt: `What is ${a} + ${b}?`, solution: [a + b] as any, type: 'math' },
      {
        id: 3,
        prompt: 'Type the word "human" to continue',
        solution: [],
        type: 'text',
      },
    ];
  }

  toggle(i: number) {
    if (this.selected.has(i)) this.selected.delete(i);
    else this.selected.add(i);
    this.form.markAsPristine();
  }

  canProceed() {
    /**
     * Determine whether the user may proceed from the current stage.
     * For image-selection stages, at least one tile must be selected.
     */
    if (this.stage?.type === 'images') {
      return this.selected.size > 0;
    }
    return true;
  }

  submit() {
    /**
     * Submit the current stage, evaluate correctness, persist the result,
     * and advance to the next stage or finish the session.
     */
    const correct = this.evaluateStage(this.stage!, this.selected, this.form.value);
    this.state.pushResult({
      stageId: this.stage!.id,
      passed: correct,
      selectedIndices: Array.from(this.selected),
      textAnswer: this.form.value.textAnswer,
      mathAnswer: this.form.value.mathAnswer,
    });

    // Gamified scoring: award a point for a correct answer and show a short
    // celebration animation.
    if (correct) {
      this.score += 1;
      this.celebrate = true;
      setTimeout(() => (this.celebrate = false), 600);
    }

    if (this.currentStageIndex + 1 >= this.stages.length) {
      this.state.complete();
      this.router.navigate(['/result']);
    } else {
      this.currentStageIndex++;
      this.stage = this.stages[this.currentStageIndex];
      this.selected = new Set();
      this.form.reset();
      this.state.updateIndex(this.currentStageIndex);
    }
  }

  evaluateStage(stage: Stage, selected: Set<number>, value: any) {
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
      return txt === 'human';
    }
    return false;
  }

  prev() {
    if (this.currentStageIndex > 0) {
      this.currentStageIndex--;
      this.stage = this.stages[this.currentStageIndex];
      this.state.updateIndex(this.currentStageIndex);
    }
  }
}
