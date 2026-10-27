# AGENTS.md — SureStack

## Project
Promotional marketing site + protected dashboard for SureStack (crypto risk analysis). React 19, Vite 8, Tailwind CSS v4, React Router v7, Zustand, Sanity CMS, Xano backend.

## Commands
- `npm run dev` — Vite dev server.
- `npm run build` — production build (Vite).
- `npm run lint` — intended to run ESLint, but `eslint` is not installed as a direct dependency; this command currently fails. Run `npm install --save-dev eslint` first if you need it.
- `cd studio && npm run dev` — Sanity Studio (separate app with its own `package.json` / `node_modules`).
- **`npm test` does not exist.** Despite `@testing-library/*` and `src/App.test.js`, no test script or runner is configured. Do not run it.

## Layout
- `src/` — frontend (JavaScript/JSX; no TypeScript).
- `src/components/sections/` — page sections (`Contact.jsx`, `Hero.jsx`, etc.).
- `src/stores/` — Zustand stores (`useAuthStore`, `useLanguageStore`, `useThemeStore`).
- `src/services/` — Xano/Sanity API clients.
- `src/locales/` — JSON translation files.
- `studio/` — Sanity Studio (schema types, config); not an npm workspace.

## Backend & integrations
- **Two different Xano base URLs are hardcoded in source:**
  - Auth: `https://x8ki-letl-twmt.n7.xano.io/api:N0B3sNMv` (`src/services/xanoAuthService.js`).
  - Documents/contact: `https://x8ki-letl-twmt.n7.xano.io/api:5m-n75rP` (`src/services/documentService.js`, `Contact.jsx`).
  - Do not assume a single base URL, and do not invent env vars that don't exist.
- **Sanity** config is hardcoded in `src/sanity.js` (project `c2fvhdju`, dataset `production`).
- **Auth is partially migrated:** `useAuthStore` holds a Xano token, but `ProtectedRoute.jsx` uses a mock `localStorage` check (`role === 'sysadmin'`). Clerk packages and `VITE_CLERK_PUBLISHABLE_KEY` exist but are not wired into routing.
- **Localization:** `useLanguageStore` fetches localized Sanity records and merges `src/locales/*.json`. Use `t('key')` from the store; do not import JSON directly in components.

## Gotchas
- `README.md` contains unresolved merge-conflict markers and is unreliable.
- `react-router.config.ts` (SSR/prerender) is present, but `vite.config.js` does not use the React Router plugin. `npm run dev` is plain Vite; `npm run ssg` uses `vite-react-ssg`.
- Tailwind v4 uses CSS config (`src/index.css` → `@import "tailwindcss"`), not `tailwind.config.js`.
- CI: `.github/workflows/linter.yml` runs Super-Linter; `deploy.yml` is a stub with empty deploy steps.

## Conventions
- Functional components + hooks only.
- Tailwind utility classes only; no inline `style={{}}`.
- Keep state local where possible; use Zustand only for cross-cutting concerns.
- Never commit `dist/`, `build/`, `node_modules/`, or `studio/node_modules/`.

## GitHub & Git Workflow

### Branch Naming
- Use a short branch name of at most three words, separated by hyphens (e.g., `feature/login-fix`).
- Always create a new feature branch from `main` or `master` before writing code.

### Commits and Pull Requests
- Use conventional commit-style messages (e.g., `feat: add auth service` or `fix: handle null token`).
- PR titles must follow the format: `[<project_name>] <Title>`.
- Always verify code quality before pushing.

### GitHub Automation Actions
- Run `open code GitHub install` locally if you need to re-verify the OpenCode GitHub App link.
- To trigger an issue explanation from a GitHub thread, use the command: `/OC explain this issue`.
- To invoke a code review inside a Pull Request, use the command: `/OC @reviewer`.
