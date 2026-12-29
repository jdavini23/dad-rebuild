# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun install        # bun.lock is the committed lockfile — do not use npm install
bun run dev        # start dev server (Vite)
bun run build      # production build → emits .vercel/output/ (Vercel preset)
bun run lint       # ESLint (Prettier runs through eslint-plugin-prettier)
bun run format     # Prettier
```

`bun.lock` is the only lockfile committed. Installing with npm resolves fresh
versions and bypasses the 24h supply-chain guard in `bunfig.toml`.

There are no tests in this project. `npm run lint` is the gate — it fails on
Prettier violations, so run `bun run lint -- --fix` before committing.

## Architecture

**Stack:** TanStack Start (SSR) + React 19 + Tailwind CSS v4 + shadcn/ui, deployed to Vercel via Nitro.

**Build pipeline:** `vite build` → Nitro with the Vercel preset → `.vercel/output/` (Build Output API v3). The config in `vite.config.ts` uses `@lovable.dev/vite-tanstack-config`, which bundles TanStack Start, Vite React, Tailwind, and Nitro — do not add those plugins manually or the build will break with duplicates.

**Routing:** File-based via TanStack Router. All routes live in `src/routes/`. `routeTree.gen.ts` is auto-generated — never edit it by hand. The root layout is `src/routes/__root.tsx`; it provides `QueryClientProvider` and the HTML shell. See `src/routes/README.md` for file-to-URL conventions.

**Path alias:** `@/` maps to `src/`.

**Server functions:** Use `createServerFn` from `@tanstack/react-start` (see `src/lib/api/example.functions.ts`). The handler body is server-only; module-level code still ships to the client. For truly server-only helpers, put them in a `.server.ts` file.

## Application

"Which Dad Are You" (WDAY) — a 7-question quiz that scores users into one of
four depletion archetypes (ghost, engine, bouncer, sleeper), or a Steady Dad result, and offers
them a 14-day rebuild PDF by email through Followrs.

**Key files:**
- `src/lib/quiz-data.ts` — all quiz questions, result copy, scoring, and the Followrs signup URL.
- `src/routes/quiz.tsx` — full quiz flow: question screens → result screen. State machine driven by `step: number | "result"`.
- `src/routes/plan.tsx` — the page Followrs delivers after signup: all four 14-day PDFs. Its URL is saved in the Followrs product, so don't rename it.
- `src/routes/index.tsx` — landing page with CTA linking to `/quiz`.
- `src/lib/site.ts` — `SITE_URL` / `absoluteUrl()` / `OG_IMAGE`. Every `og:*` and `canonical` tag must go through these; scrapers do not resolve relative paths. Override the origin with `VITE_SITE_URL` (see `.env.example`).

**Scoring:** six of the seven questions are scored. **Steady Dad**: 5 or more
`healthy` answers (`STEADY_MIN_HEALTHY`) gives this result, with no type and no
plan offer. **Type**: otherwise each answer adds points to one archetype and the
highest total wins. Ties go to his "feel worst about" answer, then the
most-selected type, then `bouncer > ghost > sleeper > engine`. **Runner-up**: a
second type he picked twice or more is named, with one line on how the two feed
each other (`pairLine()`). The seventh question, about nights, is not scored. It
picks which version of the first step he sees (`firstStep`). Option order is
mixed by hand so no position belongs to one type. Full spec in
`quiz-questions.md` and `quiz-scoring.md`; keep those in sync when the quiz
changes.

**Result copy:** `insight` must tell a Dad something he didn't already say in his
answers. `firstStep` is habit 1 made concrete for his nights, so change it
together with `protocol[0]`. Health claims and phone numbers need a source you
have read; the ones in use are listed in `quiz-scoring.md`.

**Quiz state:** the step is in the URL (`?q=3`, `?q=result`) so the back button
works, answers are in `sessionStorage`, and the type is in `localStorage` so
`/plan` can put that plan first (`src/lib/quiz-session.ts`).

**One habit first:** the result screen shows only the first of the three habits.
The 14-day plan adds the other two on day 4 and day 8, and copy anywhere must not
tell a Dad to start all three at once.

**Analytics:** Vercel Web Analytics. Quiz steps are counted as page views, because
custom events need a paid plan. Paths are listed in `src/lib/analytics.ts`.

**Email signups:** the quiz collects no email itself. The result screen links to
the free "Your 14-Day Dad Rebuild Plan" offer on Joe's Followrs store
(`planSignupUrl()`), which takes the email and delivers `/plan`. Followrs has no
documented way to accept signups from an outside form, so don't add an email
field here without a real destination for it.

**Design system:** Matches dadsfirststep.com (repo `dads-first-landing`), so
change the two together. Light-only: cream `#fff7ed` canvas, charcoal `#292524`
ink and borders, orange `#ea580c` buttons, `#f97316` hard offset shadows.
Headings are Fraunces 900 (`.brand-heading`), everything else is Outfit. Use
`.brand-card`, `.brand-option`, `.brand-btn` and `.brand-btn-outline` rather than
restyling by hand. For small orange text use `#c2410c` (`.brand-label`), since
the button orange is too light to read on cream. Tokens and classes are in
`src/styles.css`; fonts load from `<link>` tags in `__root.tsx`. The `.rise` /
`.rise-N` classes add staggered fade-in-up animations. The logos in
`public/brand/` are copies from the main site's repo.

**14-day rebuild PDFs:** `public/protocols/wday-<type>-14-day-rebuild.pdf` — one
8-page PDF per depletion type, downloaded from `/plan`, which Followrs
delivers after signup. Rebuild with
`bun run design/build-protocols.ts`. Day-by-day copy is in
`design/protocol-content.ts`; the three non-negotiables come from `RESULTS` in
`quiz-data.ts` so the PDF and the result screen can't diverge. Fonts are
inlined from `design/fonts/brand-embed.css` (delete it to re-pull from Google
Fonts) — headless Chromium doesn't inherit a proxy, so the render is
deliberately hermetic. Those faces must stay **static per-weight `.ttf`
instances**, which is why the fetch sends a pre-woff2 user agent: both fonts on
Google Fonts are variable, Skia can't embed a variable instance, and it
falls back to Type 3 glyph procedures that Chrome renders fine and Apple
Preview renders as blank pages. The build hard-fails on a page that overflows
11in, on any `/Type3` in the output, and on a missing `/FontFile2`.

**Social card:** `public/og.png` (1200×630) is a render of `design/og-card.html`
— edit the HTML and re-render, don't edit the PNG. Regeneration steps are in a
comment at the top of that file. Its dimensions are declared in
`og:image:width` / `og:image:height`, so keep them in sync.

**Unused scaffolding:** all ~50 components in `src/components/ui/`, `src/hooks/`,
and `src/lib/api/example.functions.ts` are unreferenced. Tree-shaking keeps them
out of the bundle. Prefer deleting over extending them.
