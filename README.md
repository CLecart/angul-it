# Angul-It

Comprehensive README — run, test, audit and maintain the Angul-It frontend

This repository contains the Angul-It multi-stage CAPTCHA frontend (Angular). This README explains how to run the app locally, run tests, perform the strict accessibility audit (puppeteer + axe), and use the CI job that enforces accessibility on the built `dist/`.

## Table of contents

- [Quick links](#quick-links)
- [Prerequisites](#prerequisites)
- [Project layout](#project-layout)
- [Quick start — development](#quick-start)
- [Available scripts and commands](#available-scripts-and-commands)
- [Testing and accessibility checks](#testing-and-accessibility-checks)
  - [Unit tests (Karma/Jasmine)](#unit-tests-karmajasmine)
  - [Automated accessibility (Karma)](#automated-accessibility-karma)
  - [Strict accessibility audit (dist) — puppeteer + axe](#strict-accessibility-audit-dist)
- [Continuous Integration (CI)](#continuous-integration-ci)
- [State and behavior notes](#state-and-behavior-notes)
- [Troubleshooting](#troubleshooting)
- [Cleanup & what we removed](#cleanup--what-we-removed)
- [Contact & contribution](#contact--contribution)

## Quick links

- Frontend project folder: `frontend/angul-it`
- Accessibility reports: `frontend/angul-it/reports`

## Prerequisites

- Node.js 18.x or later (tested on Node 20)
- npm 8.x or later (npm 10 in CI is OK)
- A modern browser for manual verification (Chrome recommended for local axe runs)

## Project layout

Key paths you will use:

- `frontend/angul-it/` — Angular application source, scripts, tests, audit tools.
- `frontend/angul-it/src/` — application source.
- `frontend/angul-it/reports/` — audit and other automated reports (ignored by git).
- `frontend/angul-it/tools/` — audit tooling (puppeteer runner).
- `frontend/angul-it/scripts/` — convenience scripts (run-axe-dist.sh).

## Quick start (development)

You can work from the repository root or directly inside the frontend folder. A root `package.json` delegates common commands to the frontend package so you can run commands from the repo root.

From repository root:

```bash
# run the dev server (delegates to frontend/angul-it)
npm start

# run tests
npm test

# build production bundle
npm run build
```

Or explicitly inside the frontend project:

```bash
cd frontend/angul-it
npm ci           # install dependencies (use npm install if you prefer)
npm start        # starts ng serve -> http://localhost:4200
```

## Available scripts and commands

From `frontend/angul-it` you can run:

- `npm start` — start the Angular dev server (`ng serve`).
- `npm run build` — production build (output in `dist/`).
- `npm test -- --watch=false` — run unit tests once (Karma + Jasmine).
- `npm run lint:styles` — run Stylelint for CSS rules (no `!important`).
- `./scripts/run-axe-dist.sh` — build (if needed) and run the strict puppeteer+axe scanner against the built `dist/` (writes `reports/axe-dist.json`).

## Testing and accessibility checks

Unit tests (Karma/Jasmine)
^^^^^^^^^^^^^^^^^^^^^^^^^^

- Run unit tests once:

```bash
cd frontend/angul-it
npm test -- --watch=false
```

- Tests include targeted specs for the `CaptchaComponent`, `ResultGuard`, and the `CaptchaStateService`.

Automated accessibility (Karma)
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

- There is a harness-scoped axe test (`src/app/a11y/accessibility.spec.ts`) that runs axe inside the Karma browser context and asserts there are no critical/serious violations. This is useful for quick local feedback.

Strict accessibility audit (dist) — puppeteer + axe
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

- For strict enforcement we run axe against the built `dist/` (no harness interference). The repo includes a puppeteer runner `frontend/angul-it/tools/axe-dist.js` and a convenient script `frontend/angul-it/scripts/run-axe-dist.sh`.

Typical local usage:

```bash
cd frontend/angul-it
npm run build
./scripts/run-axe-dist.sh
# report output -> frontend/angul-it/reports/axe-dist.json
```

- The runners exit non-zero when serious/critical violations are found (CI uses this behavior to block merges).
- Keep `frontend/angul-it/reports/` in `.gitignore` — CI artifacts are used for triage when needed.

## Continuous Integration (CI)

- A GitHub Actions workflow is included to run the strict accessibility audit on push/PR. The job:
  1. checks out the repo
  2. installs deps (`npm ci` in the frontend folder)
  3. runs stylelint
  4. runs `npm audit` (failing build if critical vulnerabilities are present)
  5. runs unit tests
  6. builds the production bundle and runs the puppeteer+axe dist scan; the job fails on any serious/critical accessibility violations

## State and behavior notes

- Session persistence: `CaptchaStateService` persists sessions to `localStorage` under the stable key `angulit_session_v1`. This allows users to refresh and resume.
- Components:
  - `HomeComponent` — start page
  - `CaptchaComponent` — multi-stage challenges (images, timed math, math, text)
  - `ResultComponent` — shows pass/fail and counts
  - `ResultGuard` — prevents direct access to result page unless the session is finalized
- Randomization: `CaptchaComponent` generates randomized stage sets per session to avoid predictable flows.

## Troubleshooting

- `npm start` from repository root fails with `ENOENT: no such file or directory, open '/home/user/package.json'` — make sure you run from the repo root that contains the added root `package.json` or use `npm --prefix frontend/angul-it start`. The repository includes a root `package.json` that delegates to `frontend/angul-it` for convenience.
- Port conflicts for `ng serve` (default 4200): if the dev server does not start because the port is taken, find and kill the process:

```bash
pkill -f "ng serve" || true
# or identify and kill specific PID:
lsof -i :4200
kill <pid>
```

- If the strict axe dist scan complains about missing `lang` or other page-level issues, check `src/index.html` (should include `<html lang="en">`) and re-run the build & scan.

## Cleanup & what we removed

- During the final cleanup we removed local build/test caches that are not needed in the repository:

  - `frontend/angul-it/.angular/` (Angular build cache)
  - `frontend/angul-it/logs/` (local dev logs)
  - `frontend/angul-it/dist/test-out/` (temporary test output)

- We kept the `dist/` production build and `reports/` for audit traceability. `node_modules/` remains locally for convenience — not required in the git history.

## Contact & contribution

- If you want changes to timings, challenge types, or stricter accessibility checks, open an issue or submit a PR.
- For quick help: open an issue and tag it with `help wanted`.

## License

This project is provided as-is for educational/demo use — add your preferred license file if you plan to publish or redistribute.

-- End of README --
