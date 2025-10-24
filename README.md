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

Run locally:

This scaffold expects an Angular CLI environment. To run locally:

1. Install dependencies

```bash
npm install
```

2. Run dev server

```bash
npx ng serve --open
```

Notes & next steps:

- The project is a scaffold. To fully run and build you should have Node.js, npm, and Angular CLI installed.
- Next improvements: add richer challenge types, animations, full unit tests, and image assets.
