import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

export type ChallengeResult = {
  stageId: number;
  passed: boolean;
  selectedIndices?: number[];
  textAnswer?: string;
  mathAnswer?: any;
};

export type SessionState = {
  stages: any[];
  currentIndex: number;
  results: ChallengeResult[];
  completed?: boolean;
};

const STORAGE_KEY = "angulit_session_v1";

@Injectable({ providedIn: "root" })
export class CaptchaStateService {
  private state$ = new BehaviorSubject<SessionState | null>(this.load());

  constructor() {}

  private load(): SessionState | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as SessionState;
    } catch (e) {
      return null;
    }
  }

  private save(s: SessionState | null) {
    if (!s) {
      localStorage.removeItem(STORAGE_KEY);
      this.state$.next(null);
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    this.state$.next(s);
  }

  getSession() {
    return this.state$.value;
  }

  saveSession(s: SessionState) {
    this.save(s);
  }

  updateIndex(idx: number) {
    const cur = this.getSession();
    if (!cur) return;
    cur.currentIndex = idx;
    this.save(cur);
  }

  pushResult(r: ChallengeResult) {
    const cur = this.getSession();
    if (!cur) return;
    cur.results[cur.currentIndex] = r;
    this.save(cur);
  }

  complete() {
    const cur = this.getSession();
    if (!cur) return;
    cur.completed = true;
    this.save(cur);
  }

  reset() {
    this.save(null);
  }
}
