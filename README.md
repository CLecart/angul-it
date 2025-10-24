# Angul-It

This repository contains a minimal Angular scaffold for the Angul-It multi-stage captcha application.

What I added:

- A minimal Angular-style project scaffold (package.json, tsconfig, basic src files).
- App module and routing with three components: `HomeComponent`, `CaptchaComponent`, and `ResultComponent`.
- `CaptchaStateService` which persists session state to `localStorage` to survive refreshes.
- `ResultGuard` protects the `/result` route so it cannot be accessed before the session is completed.
- Simple UI and styles in `src/styles.css`.

How it works (contract):

- Inputs: user interactions (click/tap, text input) to complete challenges.
- Outputs: navigation through challenges and final results persisted in localStorage.
- Error modes: if localStorage is unavailable the service will treat session as empty.

Run locally (frontend):

The frontend app lives in `frontend/angul-it`. To run it:

```bash
cd frontend/angul-it
npm install
npx ng serve --open
```

Note: the repository root no longer contains the runnable Angular workspace; only `frontend/angul-it` is the proper Angular project.

Notes & next steps:

- The project is a scaffold. To fully run and build you should have Node.js, npm, and Angular CLI installed.
- Next improvements: add richer challenge types, animations, full unit tests, and image assets.
