# AngulItFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.3.7.

## Development server

To start a local development server, run:

# Angul-It (Frontend)

This folder contains the Angular frontend application for the Angul-It multi-stage CAPTCHA demo.

Summary

- Framework: Angular 20.x
- Node: Tested with Node 20.19.0 / npm 10.x
- Purpose: Small SPA demonstrating a multi-stage captcha with client-side state persistence and a modern, themeable UI.

Quick start (local development)

1. Install dependencies (reproducible):

```bash
cd frontend/angul-it
npm ci
```

2. Start the dev server (opens on http://localhost:4200):

```bash
npx ng serve --open
```

3. Build for production:

```bash
npx ng build --configuration=production
```

Testing

- Run unit tests once (headless):

```bash
npx ng test --watch=false --browsers=ChromeHeadless
```

Notes on structure

- `src/app/` — application source (components, services, routing)
- `src/assets/` — images and static assets
- `src/styles.css` — global styles and design tokens (use CSS variables)
- `src/app/state.service.ts` — client-side session persistence (localStorage)
- `src/app/theme.service.ts` — light/dark theme toggling persisted to localStorage

Design & conventions

- The project centralizes visual tokens in `:root` CSS variables for easy theming.
- Components use semantic CSS utility classes (no inline styles).
- Comments and documentation follow professional TSDoc/JSDoc conventions in TypeScript and structured block comments in CSS.

Integration with a Java backend

If you want to serve the built frontend from a Java (Spring Boot) application, copy the production `dist/angul-it-frontend` contents into your Spring Boot `src/main/resources/static` directory or configure your build pipeline to copy artifacts there. A minimal example (Spring Boot):

```java
// in application.properties
spring.web.resources.static-locations=classpath:/static/
```

And copy files to `src/main/resources/static/` during CI.

Contributing

- Follow the existing token names when adding styles.
- Add new UI assets to `src/assets/` and reference them from components.

License & acknowledgements

This scaffold was created for development and demo purposes.
