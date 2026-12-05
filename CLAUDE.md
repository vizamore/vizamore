# Vizamore: working notes for Claude

Travel consultancy site (vizamore.com), staff portal (team.vizamore.com) and webmail (mail.vizamore.com). npm workspaces monorepo.

## Keep the docs current (standing rule)
Every change updates the docs it touches **in the same change**: PRD.md, DESIGN.md, TECH_STACK.md, TASKS.md, ARCHITECTURE.md, DATABASE_SCHEMA.md, API_DOCUMENTATION.md, USER_FLOWS.md, ACCEPTANCE_CRITERIA.md, README.md, .env.example. Tick or add items in TASKS.md as work lands.

## Layout
- `apps/web` public site + customer `/account` (port 3000). `apps/team` staff portal (port 3001).
- `packages/core` pure shared logic (zod schemas, permissions, countries, visas, statuses). No server-only imports.
- `packages/db` Prisma 7 schema, client, seed. `packages/auth` hashing, sessions, OTP, rate limits. `packages/mail` outbound email + iRedMail driver. `packages/ui` glass design system and form controls.
- `deploy/` nginx, systemd, Roundcube plugin and skin, GO-LIVE runbook. `brand-kit/` is the brand source of truth; don't edit it.

## Commands
- `npm run db:start` local PostgreSQL 18 (port 54329, UTF-8). Keep it running.
- `npm run db:migrate`, `SEED_DEMO=1 npm run db:seed` (demo staff password: see packages/db/prisma/seed.ts).
- `npm run dev:web`, `npm run dev:team`, `npm test`, `npm run e2e`, `npm run typecheck`.

## Rules
- Next.js 16: `src/proxy.ts` replaces middleware; params, cookies and headers are async. Read `node_modules/next/dist/docs/` before using an unfamiliar API.
- Brand: Nunito everywhere, one Momo Trust Display accent word per heading (24px+; class `.charm`, token `--font-script`), Signika only for data, refs, dates, prices and tags. Filled coral buttons are for enquiry actions only, always Deep Sea text on coral. Otherwise coral is rare and only for attention (the hero's accent word, unread counts, the saved heart); icons, chips, dots and accent words are Sky. The public site sits on sky (`sky-50` ground), not white. Icons are Phosphor filled via `@vizamore/ui/icons` (the portal still uses lucide). Enquiry buttons say "Get info" ("Get visa info" etc.), and buttons carry no arrows. Dropdowns use the themed `NativeSelect`/`Select`, never a raw `<select>`. No eyebrow labels above headings. No em dashes in UI copy. Run new copy through the humanizer skill.
- Glass only on navigation, controls, sheets and the enquiry bar. No fluted glass. Bars and selected pills use liquid glass (`LiquidPill`, `useLiquidRefraction`, `.liquid-glass` in `@vizamore/ui`); toggles and tabs get `vz-press` and the spring easing. Nothing scrolls sideways: collections are grids, and card details sit below photos, never on them. Text on glass must reach 4.5:1. Honour `prefers-reduced-motion` and `prefers-reduced-transparency`.
- Every visual value comes from tokens in `packages/ui/src/styles/tokens.css` (generated from brand-kit tokens).
- Server enforces permissions with keys from `packages/core/src/permissions.ts`; the nav uses the same checks. Never trust the client.
- Never write database text into `innerHTML`/`dangerouslySetInnerHTML` except sanitised markdown.
- Don't invent business facts (prices, ratings, testimonials, counts). Placeholders go in `apps/web/src/config/site.ts` and are listed in README "Before launch".
- Migrations are append-only once deployed.
- Languages: routes live in `apps/web/src/app/[lang]` (en at bare URLs via `src/proxy.node.ts`, ar under /ar). Every visible string needs both languages: `tr(lang, en, ar)` in server pages (`langOf(params)`), `useTr()` in client components; data and server messages go through `src/i18n/data.ts` (`msg()`). Import `Link` from `@/components/site/link`, never `next/link`. Use logical classes (`ms-`, `ps-`, `start-`, `text-start`), never `ml-`/`left-`/`text-left`.
- Dark mode: colours come from tokens that swap under `data-theme="dark"`; never hard-code a light colour. Surfaces dark in both themes (footer, sky bands, coral buttons) carry `tone-keep`.
- Review build: `npm run build:demo` (see GITHUB-REVIEW.md). When a public action, `lib/data` or `lib/session` export changes, update its stand-in under `apps/web/src/demo/`. Server-only route files are named `*.node.ts(x)` so the static build leaves them out.
