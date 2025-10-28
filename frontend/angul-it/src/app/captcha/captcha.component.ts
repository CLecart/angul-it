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
    <div class="card">
      <h3>Challenge {{ currentStageIndex + 1 }} / {{ stages.length }}</h3>
      <p class="prompt">{{ stage?.prompt }}</p>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <ng-container *ngIf="stage?.type === 'images'">
          <div class="grid">
            <div
              *ngFor="let img of stage?.images; let i = index"
              class="card"
              [class.selected]="selected.has(i)"
              (click)="toggle(i)"
            >
              <div style="height:48px;display:flex;align-items:center;justify-content:center">
                {{ img }}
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
     * Generate a simple sequence of challenge stages. This is currently a
     * deterministic set used for demo purposes; production code should
     * randomize or source challenges from a trusted backend.
     */
    return [
      {
        id: 1,
        type: 'images',
        prompt: 'Select all tiles with a cat',
        images: ['cat', 'dog', 'cat', 'car', 'cat', 'tree'],
        solution: [0, 2, 4],
      },
      { id: 2, prompt: 'What is 7 + 6?', solution: [13] as any, type: 'math' },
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
