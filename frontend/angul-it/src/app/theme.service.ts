import { Injectable } from '@angular/core';

const THEME_KEY = 'angulit_theme';

export type Theme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private current: Theme = 'light';

  constructor() {
    this.init();
  }

  init() {
    try {
      const saved = localStorage.getItem(THEME_KEY) as Theme | null;
      if (saved === 'dark' || saved === 'light') {
        this.set(saved);
      } else {
        /**
         * If the user hasn't chosen a theme, respect the operating system
         * preference for dark mode where available.
         */
        const prefersDark =
          window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.set(prefersDark ? 'dark' : 'light');
      }
    } catch (e) {
      this.set('light');
    }
  }

  set(theme: Theme) {
    this.current = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      /**
       * Persisting theme preference is best-effort: silently ignore errors
       * (e.g. when localStorage is unavailable) so the application still
       * functions.
       */
    }
    document.documentElement.setAttribute('data-theme', theme);
  }

  toggle() {
    this.set(this.current === 'dark' ? 'light' : 'dark');
  }

  isDark() {
    return this.current === 'dark';
  }
}
