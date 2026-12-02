# AGENTS.md — SureStack

## Project
Promotional marketing site + protected dashboard for SureStack (crypto risk analysis). React 19, Vite 8, Tailwind CSS v4, React Router v7, Zustand, Sanity CMS, Xano backend.

## Content & positioning
- Canonical narrative: `docs/surestack-thesis.md`; original Word file: `docs/SureStack-Thesis.docx`. Rendered at `/thesis` from `src/content/surestackThesis.js` — keep all three in sync.
- Core thesis: risk intelligence is continuous, real-time, programmable infrastructure, not a one-time audit. SureStack compresses the cost of trust intermediation and serves B2B Risk-as-a-Service plus B2C tiers (Prime, Alpha, Atlas).

# Critical Rules - Must follow
## Responses
- Keep responses concise and to the point - unless user asks otherwise

## Planning Mode
- Always ask clarifying questions
- Never assume design, tech stack, or features
- Use deep-dive sub-agents to assist with research
- Use deep-dive sub-agents to review the different aspects of yourr plan before presenting to the user

## Change / Edit mode
- Never implement features yourself when possible - use sub-agents!
- Identify changes from the plan that can be implemented in parallel, and use sub-agents to implement the features efficiently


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
- `src/pages/` — protected pages.
- `src/services/` — Xano/Sanity API clients.
- `src/locales/` — JSON translation files.
- `studio/` — Sanity Studio (schema types, config); not an npm workspace.

## Backend & integrations
- **Three different Xano base URLs are hardcoded in source:**
  - Auth: `https://x8ki-letl-twmt.n7.xano.io/api:N0B3sNMv` (`src/services/xanoAuthService.js`).
  - Documents/contact: `https://x8ki-letl-twmt.n7.xano.io/api:5m-n75rP` (`src/services/documentService.js`, `Contact.jsx`).
  - Users: `https://x8ki-letl-twmt.n7.xano.io/api:kDEal_W-` (`src/services/userService.js`; `GET /user?page=&per_page=&search=`, `PATCH /user/{id}` — requires `name` + `email`; `DELETE /user/{id}`). User record: `id, created_at, name, email, role, status, last_access_date, categories, company, message`; `status` is `active` | `suspended`.
  - Admin password reset: `https://x8ki-letl-twmt.n7.xano.io/api:5m-n75rP/admin/reset-user-password` — `POST { users_id, new_password }` with the admin bearer token.
  - Do not assume a single base URL, and do not invent env vars that don't exist.
- **Sanity** config is hardcoded in `src/sanity.js` (project `c2fvhdju`, dataset `production`).g.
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
