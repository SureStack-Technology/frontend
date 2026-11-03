# SureStack Design System

Reference for the SureStack marketing site and protected dashboard. Every value below comes from the code. If
the code and this document disagree, the code wins — then update this file.

| Concern | Source of truth |
| --- | --- |
| Entry stylesheet: Tailwind v4 import, fonts, base layer, component classes | `src/App.css` |
| Tailwind theme (`@theme`) and class-based `dark` variant | `src/tailwind.css` |
| Glass surfaces, nav link, motion, reduced motion | `src/styles/theme.css` |
| Theme bootstrap and `color-scheme` | `index.html`, `src/stores/useThemeStore.js` |
| Shell, background layers, routes | `src/App.jsx` |

`src/index.css` is **not imported anywhere** (it still holds `.cursive`, `.prose img`, `.home-name`); it is not the app's base layer. Tailwind v4 is configured in CSS — there is no `tailwind.config.js`.

## 1. Overview

**Personality:** crypto risk / cyber-financial. Near-black navy canvases, cyan signal colour, Orbitron display
type, thin luminous borders, restrained bloom. It should read as instrumentation, not generic SaaS.

**Dual-theme system**
- Dark is the default: `index.html` ships `<html lang="en" class="dark">` and `<meta name="color-scheme" content="dark light">`.
- A pre-paint script reads `localStorage["theme-storage"]` (Zustand persist payload), toggles `.dark`, and sets inline `colorScheme` before React mounts; any error falls back to dark, so there is no wrong-palette flash.
- `useThemeStore` defaults to `'dark'`, persists under `theme-storage`, and `applyTheme()` toggles the `html` class plus `html.style.colorScheme`; `initTheme()` re-applies on mount (`src/App.jsx`).
- `dark:` is class-based: `@custom-variant dark (&:where(.dark, .dark *))` (`src/tailwind.css`).
- Tokens live on `:root` (light) and are overridden on `html.dark`; both set `color-scheme`.

**Rules:** both themes must work for every change; never ship a colour without a `dark:` twin or a flipping token.
Light is a cool ice palette (`--bg-root: #f4f8fd`), not "dark minus glow"; never hardcode `#000`/`#fff` surfaces outside the tokens below.

## 2. Color system

### 2.1 Brand / raw tokens (`:root`, not theme-flipped)

| Token | Value | Use |
| --- | --- | --- |
| `--canvas-color` | `#ffffff` | Legacy canvas reference (unused) |
| `--primary-cyan` | `#00fff0` | Dark accent source, glows |
| `--primary-blue` | `#0657b4` | Deep brand blue, scrollbar gradient |
| `--primary-magenta` | `#ff4bd8` | Secondary accent |
| `--primary-gradient` | `linear-gradient(90deg, #0e7490, #0657b4)` | `.gradient-text` (defined, unused) |
| `--navy-bg` | `#061122` | Legacy navy (unused) |
| `--void-bg` | `#0A0C11` | Dark theme root background |
| `--glow-cyan` | `rgba(0, 255, 240, 0.42)` | Cyan bloom, glass highlight, nav bar |
| `--glow-blue` | `rgba(6, 87, 180, 0.38)` | Default panel/glass shadow |
| `--glow-magenta` | `rgba(255, 75, 216, 0.35)` | Magenta bloom |
| `--surface-cyan-soft` / `--surface-cyan-hover` | `rgba(6, 87, 180, 0.12)` / `rgba(6, 87, 180, 0.2)` | Filled cyan controls (unused) |
| `--surface-magenta-soft` | `rgba(255, 0, 224, 0.16)` | Filled magenta controls (unused) |

### 2.2 Semantic tokens (flip per theme)

| Group | Token | Light | Dark (`html.dark`) | Intended use |
| --- | --- | --- | --- | --- |
| Surface | `--bg-root` | `#f4f8fd` | `var(--void-bg)` → `#0A0C11` | Page background |
| Surface | `--bg-panel` | `rgba(255, 255, 255, 0.82)` | `rgba(14, 25, 46, 0.6)` | Glass fills, translucent surfaces |
| Elevation | `--glass-shadow` | `0 18px 40px rgba(15, 23, 42, 0.08)` | `0 0 22px rgba(6, 87, 180, 0.35)` | Glass elevation / bloom |
| Text | `--fg-text` | `#0f172a` | `#e6f3ff` | Default body text |
| Text | `--fg-muted` | `#475569` | `#94a3b8` | Secondary text |
| Text | `--heading` | `#0b1220` | `#eaf9ff` | Default heading colour |
| Text | `--heading-glow` | `none` | `0 0 18px rgba(0, 255, 240, 0.22)` | Heading `text-shadow` |
| Border | `--line` | `#dbe4ee` | `#1e293b` | Structural borders |
| Border | `--glass-border` | `rgba(15, 23, 42, 0.1)` | `rgba(0, 255, 240, 0.28)` | Glass/control borders |
| Accent | `--accent-cyan` | `#0e7490` | `var(--primary-cyan)` → `#00fff0` | Links, active states, icons |
| Accent | `--accent-magenta` | `#be185d` | `var(--primary-magenta)` → `#ff4bd8` | Secondary accent |
| Accent | `--accent-blue` | `#1d4ed8` | `#60a5fa` | Tertiary accent |
| Focus | `--focus-ring` | `#0e7490` | `#22d3ee` | Global `:focus-visible` outline |

Success/warning/danger are Tailwind palette classes, not CSS variables — see §2.5. Glow tokens (`--glow-*`) are in
§2.1; there is no chart library or chart-specific token set in the site.

### 2.3 Tailwind palette (`@theme`, `src/tailwind.css`)

`void #0a0a0f`, `risk`/`neon-pink #ff2d55`, `safe`/`neon-cyan #00f5ff`, `warning`/`neon-yellow #ffb800`,
`neon-green #00ff88`, `neon-purple #b026ff`, `cyber #ff00ff`, `primary #00f5ff`, `border #1E293B`, `input #334155`,
`ring #3B82F6`, `background #0a0a0f`, `foreground #e0e7ff`, `muted #1a1a2e`, `muted-foreground #a0aec0`.

`--color-ring` is not wired to focus. Only `shadow-neon-safe` is consumed in JSX (`TechStack.jsx`). `void` differs
from `--void-bg: #0A0C11` — don't mix them.

### 2.4 Accent usage in the live UI

Components use palette steps rather than `--accent-*`: `text-cyan-700 dark:text-cyan-300` for text, `dark:text-cyan-400`
for icons, `bg-cyan-500/10 dark:bg-cyan-400/10` for active nav, and
`hover:border-cyan-500/60 dark:hover:border-cyan-400/60` for card hover. Never put `cyan-400`-level text on a cyan
tint in light mode; use deep cyan on light and `cyan-300/400` on dark.

### 2.5 Semantic states (Tailwind, not tokens)

| State | Classes in use |
| --- | --- |
| Success banner | `border-green-600/60 bg-green-500/15 text-green-800 dark:border-green-500 dark:text-green-300` (`Contact.jsx`, `IndustryReport.jsx`) |
| Error / warning banner | same shape with `red`; `Contact.jsx` uses `dark:border-red-500 dark:text-red-300`, `Documents.jsx` uses `dark:border-red-700 dark:text-red-400`; yellow variants add `dark:border-yellow-700 dark:text-yellow-400` |
| Inline error / destructive | `text-red-600 dark:text-red-400` + `role="alert"`; action `bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400` (`Dashboard.jsx`) |
| Badge | `bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300`; suspended uses red (`UserMaintenance.jsx`) |

### 2.6 Contrast decisions

- CTA light: `#0e7490` on white = **5.36:1**; hover `#155e75` = 7.27:1. CTA dark: `#22d3ee` on `#04121a` =
  **10.5:1** (the `App.css` comment says 12:1; 10.5 is the measured value).
- Body: `#0f172a` on white = 17.85:1; `#e6f3ff` on `#0A0C11` = 17.35:1. Muted: 7.58:1 light, 7.63:1 dark; `#be185d` on white = 6.04:1.
- Glow is decoration only: never the sole signal for focus, active, success, or error.

## 3. Typography

Fonts are self-hosted via `@fontsource` in `src/App.css` (no Google Fonts request for the UI faces).

| Family | Token / class | Weights | Where used |
| --- | --- | --- | --- |
| **Orbitron** | `font-heading` | 400/500/600/700/900 | All `h1`–`h6` defaults, logo, hero stat values, eyebrows, `.form-label`, footer name |
| **Rajdhani** | `font-subheading` | 300–700 | Section copy, nav links, buttons, captions, footer links |
| **Inter** | base `font-family` | 300–700 | Default document/UI text (tables, plain paragraphs) |
| **Mono** | `font-mono` → `'Courier New'` | n/a | Role cell in `UserMaintenance.jsx` |

Base heading rule (`@layer base`): Orbitron, weight `600`, `letter-spacing: 0.08em`, `color: var(--heading)`,
`text-shadow: var(--heading-glow)`. Sections often override weight to `font-bold` and colour to
`text-slate-900 dark:text-white`.

**Tracking:** headings inherit `0.08em`; logo `tracking-[0.18em]` (SURESTACK) and `tracking-[0.3em]` for the
`RISK PROTOCOL` line at `text-[0.65rem]`; eyebrows `tracking-[0.3em]` (`NotFound.jsx`); table headers
`uppercase tracking-wider`.

| Role | Classes | Reference |
| --- | --- | --- |
| Hero `h1` | `text-4xl sm:text-5xl md:text-6xl` | `Hero.jsx` |
| Section `h2` | `text-3xl sm:text-4xl` | `Features.jsx`, `Team.jsx`, `Blog.jsx` |
| Sub-section `h2` | `text-2xl sm:text-3xl` | `Dashboard.jsx` |
| Card `h3` | `text-xl sm:text-2xl` (Blog: `text-xl`) | `Features.jsx`, `Values.jsx`, `Blog.jsx` |
| Lead | `text-lg sm:text-xl` (Values: `text-xl sm:text-2xl`) | `Hero.jsx`, `Values.jsx` |
| Stat value | `text-3xl` hero, `text-2xl` dashboard | `Hero.jsx`, `Dashboard.jsx` |
| Meta | `text-sm` / `text-xs` | Footer, tables, file size |

**Two-line nav labels** (`Navigation.jsx`): anchor labels can be a stacked span pair
`flex flex-col text-center leading-tight whitespace-nowrap` with each line `block`; the desktop CTA splits
"Prime / Intelligence" the same way so the fixed `h-20` bar never wraps.

## 4. Spacing, layout, breakpoints

**Container** (nav, footer, every section/page): `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8` (`max-w-7xl` = 80rem).

| Pattern | Classes | Reference |
| --- | --- | --- |
| Public section | `py-20` | `Features.jsx`, `Contact.jsx`, `Blog.jsx` |
| Outer glass shell | `glass-card mx-auto max-w-7xl p-6 sm:p-8 lg:p-10` | `Features.jsx`, `Values.jsx`, `Contact.jsx` |
| Inner panel | `panel p-6` / `p-6 sm:p-8` / `p-8` | `Hero.jsx`, `Contact.jsx`, `Features.jsx` |
| Heading block | `mb-16 text-center` (features/values/blog/team); `mb-10` report, `mb-12` tech stack | sections |
| Card grid | `grid grid-cols-1 gap-8` + `md:grid-cols-2` (Features) / `md:grid-cols-3` (Team) / `md:grid-cols-2 lg:grid-cols-3` (Blog) | sections |
| Split layout | `grid grid-cols-1 gap-12 lg:grid-cols-2` (`IndustryReport` adds `items-center`) | `Contact.jsx`, `IndustryReport.jsx` |
| Footer grid | `grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4` | `Footer.jsx` |
| Protected page | `min-h-screen pt-24 pb-20` + container | `Dashboard.jsx`, `Documents.jsx`, `UserMaintenance.jsx` |
| Hero | `min-h-[88vh] pb-20 pt-28 md:pt-32` | `Hero.jsx` |
| 404 | `max-w-3xl px-4 pt-24 pb-20` | `NotFound.jsx` |

**Fixed nav offsets:** nav is `fixed inset-x-0 top-0` with inner `flex h-20` (5rem); `html { scroll-padding-top: 7rem; }`
keeps anchor targets clear; page content starts at `pt-24`, hero at `pt-28 md:pt-32`.

Breakpoints are Tailwind defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280. `sm` switches buttons to a row and
the footer to 2 columns; `md` enables 2–3-column grids and 3 hero stats; `lg` adds `lg:p-10` and split layouts.

**Desktop nav appears at `xl`** (`hidden items-center gap-1 xl:flex`, drawer `xl:hidden`) because the nav config
can render up to 10 links, plus language switcher, theme switcher, icon auth button, and the two-line CTA; at
`lg` the row collides.

**Mobile drawer:** `aria-expanded` + `aria-controls="mobile-menu"`; panel
`max-h-[calc(100dvh-5rem)] overflow-y-auto` on solid `bg-white dark:bg-slate-900`; closes on Escape, route change,
hash change, and item click; body scroll is locked/restored. Auth is a full-width labelled button in the drawer;
language and theme sit in a bordered row at the bottom. No second navigation row below `xl`.

## 5. Elevation, surfaces, effects

1. **`.glass-card`** — outer section shell: radius 18px, `--bg-panel`, 1px `--line`, `--glass-shadow`,
   `backdrop-filter: blur(14px) saturate(125%)`, `overflow: hidden`, radial highlight top-right, hairline inner border.
   Dark: `rgba(8, 24, 45, 0.62)`, `--glass-border`, `0 0 18px var(--glow-blue)`, cyan radial at 0.7.
2. **`.panel`** — opaque inner card *inside* glass: radius 12px, plain surface, no blur.
3. **Nav/footer** — `bg-white/85` + `backdrop-blur-md` (nav), `bg-white/80` + `backdrop-blur-sm` (footer);
   dark uses `slate-950/85` and `slate-950/80`.

`theme.css` also defines `.glass-panel`/`.glassmorphism` (radius 20px), `.holo-card`, `.content-shell`, and
`.theme-*-layer`; current components do not use them.

**Glow utilities:** `.holo-glow` (blue box-shadow), `.neon-text`/`.neon-soft`/`.text-neon-*` (text bloom),
`.neon-glow` (dual drop-shadow), `.card-hoverable` (lift + bloom), `shadow-neon-safe|risk|warning`. Only
`shadow-neon-safe` is used live (`TechStack.jsx`); cards otherwise hover with a border change.

**Particle background** (`src/components/common/ParticleBackground.jsx`): rendered once at the app root as
`fixed inset-0 z-0 h-full w-full` with `aria-hidden="true"`; dark `#22d3ee` particles / `#0e7490` links / opacity
`0.35` / 90 particles, light `#334155` / `#94a3b8` / `0.22` / 55. Click `push`, hover `repulse` (distance 100),
links distance 150 width 1. Returns `null` until the engine is ready so nothing shifts. Content stacks above:
`AppContent` `relative z-10`, nav `z-50`, skip link `z-[60]`, modal `z-[100]`.

**Don't:** nest glass in glass (use `.panel`), add glow to body copy/fields/tables/errors, add per-card canvases,
or stack translucent layers (opacity multiplies and contrast drops).

## 6. Shared component classes

Defined in `src/App.css` and `src/styles/theme.css`. Compose these; don't re-style their base look locally.

| Class | Definition | Usage |
| --- | --- | --- |
| `.btn-primary` | Inline-flex, `0.75rem 1.5rem`, radius `0.6rem`, Rajdhani 700, `0.08em`; light `#0e7490`/`#fff`, hover `#155e75`; dark `#22d3ee`/`#04121a` + cyan bloom, hover `#67e8f9`; `:disabled` opacity `.65` + `not-allowed` | `Hero`, `Contact`, `Navigation`, `NotFound`, `Documents`, `IndustryReport`, `LoginModal`, `UploadModal`, `UserMaintenance` |
| `.btn-secondary` | Same geometry, Rajdhani 600; light `#e2e8f0`/`#0f172a` border `#cbd5e1`, hover `#cbd5e1`; dark `rgba(51,65,85,.65)`/`#e2e8f0` border `#334155`, hover `rgba(71,85,105,.8)` | `Hero.jsx`, `Dashboard.jsx` |
| `.field` | Full width, radius `0.5rem`, `0.75rem 1rem`; light white/`#0f172a`/`#cbd5e1`, focus `#0e7490` + `0 0 0 3px rgba(14,116,144,.22)`; dark `#0f172a`/`#f8fafc`/`#334155`, focus `#22d3ee` + `.25` ring | `Contact`, `IndustryReport`, `LoginModal`, `UploadModal`, `UserMaintenance` |
| `.panel` | Radius `0.75rem`; light white / `#dbe4ee` / `0 1px 2px`; dark `#0f172a` / `#1e293b`, no shadow | Cards, stat tiles, form containers |
| `.form-label` | Orbitron bold (base layer) | `Contact.jsx`, `IndustryReport.jsx` |
| `.subheading` | Rajdhani 600, `0.12em` tracking; only in unmounted `EarlyBird.jsx` — prefer `font-subheading` | — |
| `.navigation-link` | Relative, colour/bg `0.25s`; 3px gradient bar via `::before` (cyan→magenta, cyan glow) using `inset-inline-start`, grows on hover/`.active` | `Navigation.jsx` |
| `.glass-card` | Glass surface + radial highlight + inner hairline (see §5) | Section shells |
| `.gradient-text` | Gradient-clipped text (`--primary-gradient`) | Defined, unused |

Defined but **unused** — don't copy into new work without review: `.btn-cyber`, `.btn-cyber-danger`, `.btn-brand`,
`.btn-brand-disabled`, `.btn-magenta`, `.input-brand`, `.holographic-border`, `.border-safe`, `.neon-text`,
`.neon-soft`, `.neon-glow`, `.text-neon-*`, `.custom-scroll`/`.neon-scrollbar`, `.card-hoverable`, `.glass-panel`,
`.glassmorphism`, `.holo-card`, `.theme-shell`, `.theme-*-layer`.

```jsx
<section id="features" className="py-20">
  <div className="glass-card mx-auto max-w-7xl p-6 sm:p-8 lg:p-10">
    <h2 className="mb-4 text-3xl font-heading text-slate-900 sm:text-4xl dark:text-white">
      {t('features.heading')}
    </h2>
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      {items.map((item) => <div key={item.id} className="panel p-8">{item.title}</div>)}
    </div>
  </div>
</section>
```

Size modifiers are allowed (`btn-primary px-4 py-2 text-sm`); colour overrides are not. New variants belong in
`App.css` with both themes.

## 7. Component patterns

**Navigation** (`src/components/sections/Navigation.jsx`)
- Bar: `fixed inset-x-0 top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85`;
  logo is `Shield h-9 w-9 text-cyan-700 dark:text-cyan-300` + two-line stack (SURESTACK / RISK PROTOCOL).
- Desktop row (`hidden ... xl:flex gap-1`): links → `h-6 w-px` divider → language → theme → auth icon.
- Links: `navigation-link font-subheading font-semibold transition-colors flex items-center rounded-md px-2.5 py-2 text-sm`; active
  `active bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300` + `aria-current="true"`; idle
  `text-slate-700 hover:bg-slate-100 hover:text-cyan-700 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-cyan-300`.
- CTA: `btn-primary ml-2 shrink-0 px-4 py-2 text-center text-sm leading-tight`, label on two lines.
- Icon-only auth matches ThemeSwitcher exactly: `rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`.
- Visibility: public anchors hide when signed in; `/dashboard`, `/documents`, `/admin/users` need a session;
  `/admin/users` also needs `role === 'system'`; `always: true` items (demo CTA) show in both states.

**Buttons:** one primary per visual block; secondary for the adjacent alternative. Icons `h-5 w-5` (`h-4 w-4` compact).
Compact override `px-4 py-2 text-sm` (nav CTA, documents, admin header), never colour overrides. Destructive actions
use the red util classes (§2.5).

**Forms** (`Contact.jsx`, `IndustryReport.jsx`, `LoginModal.jsx`, `UploadModal.jsx`)

```jsx
<div>
  <label htmlFor="contact-email" className="form-label mb-2 block text-slate-900 dark:text-white">
    {t('contact.email')}
  </label>
  <input id="contact-email" type="email" name="email" autoComplete="email"
         className="field" placeholder="your@email.com" required />
</div>
```

- Always pair `label htmlFor`/`id`; add `autoComplete` (`name`, `email`, `organization`, `current-password`).
- Wrap status feedback in `<div aria-live="polite">`; no `alert()`.
- Submit shows a `Loader2`/`Loader` spinner, swaps the label, and is `disabled` while submitting.
- Inline errors: `role="alert"` + `text-red-600 dark:text-red-400`.
- Input icons: `pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2`; field gets `pl-10`.

**Cards:** `.panel` + `p-6`/`p-8`. Equal height comes from the grid stretch; blog cards add `flex h-full flex-col`
and `mt-auto` for the link. Hover is border-only: `transition-colors hover:border-cyan-500/60 dark:hover:border-cyan-400/60`
(`Team.jsx` uses `/70`).
Media uses a fixed frame (`h-64 object-contain` team, `h-48 object-cover` blog) with `loading="lazy"`; clickable team
cards are `div role="button" tabIndex={0}` with Enter/Space handlers — prefer a real `<button>` for new work.

**Modals** (`src/components/common/Modal.jsx`)
- API `isOpen`, `onClose`, `labelledBy`, `describedBy`, `className` (width via `max-w-sm` login / `max-w-lg` upload).
- Focus moves to the first focusable node, Tab/Shift+Tab is trapped, Escape closes, backdrop `onMouseDown` closes,
  body scroll is locked and restored, focus returns to the trigger.
- Shell `fixed inset-0 z-[100] ... bg-slate-950/70 p-4 backdrop-blur-sm`; dialog `max-h-[90vh] w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900`.
- Header uses `<h3 id="...">` matching `labelledBy`; close button gets `aria-label="Close … dialog"`.
  Never re-implement focus handling.

**Tables** (`src/pages/UserMaintenance.jsx`): wrapper
`overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900`,
inner `overflow-x-auto`. `table` is `w-full border-collapse text-left text-sm`; `th scope="col"` `p-4` with header
row `border-b bg-slate-100 text-xs font-semibold uppercase tracking-wider ... dark:bg-slate-950/60`; body rows
`divide-y` + `hover:bg-slate-50 dark:hover:bg-white/5`; actions are text buttons. Empty state and the `.field md:max-w-sm`
search (with `sr-only` label) sit outside the table.

**Footer** (`src/components/sections/Footer.jsx`): `border-t bg-white/80 py-12 backdrop-blur-sm dark:bg-slate-950/80`
+ container; four columns (brand, product, company + address, social). Links
`font-subheading text-sm text-slate-600 hover:text-cyan-700 dark:text-slate-300 dark:hover:text-cyan-400`; socials are
40px targets with `aria-label="<Network> — opens in a new tab"` and `rel="noopener noreferrer"`; legal links open
`TermsOfUseModal` / `PrivacyPolicyModal`.

**404** (`src/pages/NotFound.jsx`): centered `max-w-3xl`, `ShieldAlert h-16 w-16`, Orbitron eyebrow `ERROR 404`,
`h1 text-3xl sm:text-4xl`, copy, `btn-primary` home link.

**Protected pages** (`Dashboard.jsx`, `Documents.jsx`): `min-h-screen pt-24 pb-20` + container; page `h1` is
`text-3xl sm:text-4xl` in cyan (`text-cyan-700 dark:text-cyan-400`) with an `h-8 w-8` icon; summary tiles are `.panel p-4`
inside a `.panel p-6 shadow-lg sm:p-8`; loading/error states live in `aria-live="polite"`.

## 8. Iconography

lucide-react is the default set (`Shield`, `Menu`, `X`, `LogIn`, `LogOut`, `ChevronRight`, `Globe`, `Check`, `Mail`,
`Lock`, `Upload`, `Download`, `FileText`, `Loader`, `Loader2`, `Zap`, `ShieldAlert`, `AlertCircle`, `CheckCircle`,
`AlertTriangle`). Brand marks come from `@icons-pack/react-simple-icons` or `react-inlinesvg` for Sanity SVG.
Sizes: `h-4 w-4` inline, `h-5 w-5` controls/form icons, `h-6 w-6` mobile menu, `h-8 w-8` page titles, `h-9 w-9`
logo, `h-16 w-16` 404; lucide `size={14|18|20}` also appears. Decorative icons are `aria-hidden="true"`;
icon-only buttons get `aria-label` (and usually `title`). Colour with `text-*`/`currentColor`; don't hardcode
`fill`/`stroke` except brand SVGs. Input icons are `pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2`.

## 9. Accessibility standards

- **Semantics:** one `h1` per page, `h2` per section, `h3` per card; `<nav aria-label="Primary">`,
  `<main id="main-content" tabIndex={-1} className="outline-none">`, `<footer>`.
- **Skip link:** first focusable element in `Navigation.jsx` — `sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg ...` targeting `#main-content`.
- **Focus:** `:where(a, button, input, textarea, select, summary, [tabindex]:not([tabindex="-1"])):focus-visible` →
  `outline: 2px solid var(--focus-ring); outline-offset: 2px; border-radius: 4px`. `.field:focus` swaps the outline
  for a border + 3px ring; keep both paths visible.
- **State:** `aria-current="true"` on active nav items; `aria-expanded` on mobile menu and language trigger;
  `aria-controls` on the menu trigger; language adds `aria-haspopup="listbox"`, `role="listbox"`, `role="option"`,
  `aria-selected`.
- **Live regions:** `aria-live="polite"` for form status and document loading/errors (`Contact`, `IndustryReport`,
  `Documents`). Upload feedback uses `role="alert"`; errors elsewhere use `role="alert"` too.
- **Labels and inputs:** visible `<label>` or `sr-only`; `autoComplete` on identity/password fields; no
  placeholder-only labelling.
- **Images:** descriptive `alt` (`post.title`, `member.name`); `alt=""` for the hover-only team image; decorative
  SVG/canvas `aria-hidden`.
- **Reduced motion:** `theme.css` reduces animations/transitions to `0.001ms`, caps iterations, disables smooth scroll.
- **RTL:** `dir="rtl"` for `ar` on `<html>` (store + `SEO.jsx`); use `ms-*`/`me-*`/`start-*`/`end-*`/`text-start`
  and `inset-inline-start` instead of left/right.
- **Contrast:** WCAG AA for all text and UI; aim for Lighthouse accessibility 100.

## 10. Localization

- Use `t('namespace.key')` from `useLanguageStore` (`src/stores/useLanguageStore.js`). It resolves nested keys and
  returns the key path when missing.
- Never import `src/locales/*.json` in components; only the store loads `ar`, `de`, `en`, `es`, `fr`, `tr`, `zh`.
- English is the merge base (`withFallback()`), so untranslated keys render English rather than key paths.
- Selected language persists as `localStorage["app-lang"]`; otherwise a supported browser language is used.
- `setLanguage()` updates `document.documentElement.lang`/`.dir` (`rtl` for Arabic) and fetches localized Sanity
  records (`values`, `features`, `advantages`) in parallel.
- Fallback helper for UI strings not yet translated (`Navigation.jsx`, `IndustryReport.jsx`):

```js
const text = (key, fallback) => {
  const value = t(key);
  return value === key ? fallback : value;
};
```

- `SEO.jsx` also sets `<html lang dir>` plus title, description, canonical, OG and Twitter tags. Don't add hardcoded
  English when a key exists. Remaining hardcoded strings: nav CTA `Prime Intelligence`, Dashboard/Documents/NotFound
  copy, Login/Upload modal labels.

## 11. Motion

| Context | Duration / easing | Reference |
| --- | --- | --- |
| Buttons, fields | `0.2s ease` | `.btn-primary`, `.field` |
| Nav links, brand buttons | `0.25s ease` | `.navigation-link`, `.btn-brand`, `.btn-cyber` |
| Colour/theme transitions, inputs | `0.3s ease` / `duration-300` | `App.jsx`, `.input-brand`, `TechStack.jsx` |
| Card lift, nav bar grow | `0.35s ease` | `.card-hoverable`, `.navigation-link::before` |
| Section entrance | `0.6s ease-out` | `.section-fade` |
| Loaders | `animate-spin` | form submit, document loading |

Hover transforms stay small: `translateY(-1px)` (buttons), `translateY(-2px) scale(1.01)` (cards), `scale(1.1)`
(tech logos). Team images cross-fade over `duration-500`. No bounce or parallax; anchors jump instantly (no smooth
scroll). `prefers-reduced-motion: reduce` disables all of it, and new motion must never carry meaning alone.

## 12. Do / Don't

**Do**
- Use tokens (`var(--bg-root)`, `var(--fg-text)`, `var(--line)`, `var(--accent-cyan)`) or paired palette classes
  (`text-slate-900 dark:text-white`).
- Compose `.btn-primary`, `.btn-secondary`, `.field`, `.panel`, `.glass-card`; extend with layout utilities only.
- Put `.panel` inside `.glass-card`; one glass layer per section.
- Add `dark:` for every light colour, including borders, hovers, and focus.
- Use `t()` and keep `lang`/`dir` in sync; prefer logical spacing/position utilities so Arabic mirrors.
- Reuse `Modal.jsx` for dialogs and render `ParticleBackground` only at the app root.
- Label icon-only buttons; use `aria-hidden` on decorative icons.

**Don't**
- Don't use inline `style={{}}`. Documented exceptions: Sanity SVG sizing in `Features.jsx` (`36px` box) and the
  legacy, unmounted `Pricing.jsx` tier colours (`<Pricing />` is commented out in `App.jsx`). `Values.jsx` uses classes.
- Don't add light-only colours/unpaired accent text or invent CSS variables/classes or a `tailwind.config.js`
  (Tailwind v4 config is `src/tailwind.css`).
- Don't restyle `.btn-primary` locally (`bg-cyan-600`) or add a second primary CTA to one block.
- Don't use `.btn-cyber`, `.neon-*`, `.gradient-text`, `.glass-panel` in new work — legacy and untested.
- Don't hardcode Sanity (`c2fvhdju`) or Xano URLs; use `src/services/xanoAuthService.js`,
  `src/services/documentService.js`, `src/sanity.js`.
- Don't put glow, blur, or animated backgrounds behind tables, forms, or long-form text.
- Don't import locale JSON in components or add a second translation mechanism.
- Don't build a custom dialog, focus trap, or theme toggle.
- Don't commit `dist/`, `build/`, `node_modules/`, or `studio/node_modules/`.

## 13. Contribution checklist

- [ ] Light **and** dark checked with the theme switcher; also reload with `theme-storage` cleared (dark default).
- [ ] Keyboard-only pass: skip link, tab order, focus ring, Escape/Enter on menus and modals.
- [ ] Verified at 375px (drawer, stacked grids), 768px (`md` grids), 1280px (`xl` desktop nav).
- [ ] Arabic (`ar`) still mirrors if layout/icons changed.
- [ ] Labels, `autoComplete`, live regions, `role="alert"`, and icon-only `aria-label`s intact.
- [ ] No inline styles, raw hex outside documented tokens, or new hardcoded URLs.
- [ ] `npm run build` passes (it currently does). `npm run lint` currently fails because the flat config also lints
  `dist/`, `studio/`, and bundled vendor files; fix the config before relying on it. `npm test` does not exist.
- [ ] Lighthouse accessibility 100 on the touched page, no new contrast warnings.

**Known drift** (fix opportunistically, don't copy): `src/index.css` is orphaned and `App.css` is the real entry;
the dark-CTA contrast comment says 12:1 (measured ~10.5:1); `--color-void` (`#0a0a0f`) differs from `--void-bg`
(`#0A0C11`); `#00f5ff`, `#00fff0`, and `#22d3ee` are three cyans; `--font-mono` is Courier New while `code` prefers
the unloaded JetBrains Mono.
