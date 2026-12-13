# Architecture

## Overview

```
                    ┌──────────────── one Ubuntu VPS ────────────────────────────────┐
 visitor ──https──▶ │ nginx ─▶ vizamore-web  (Next.js :3000)  ─┐                      │
 staff   ──https──▶ │       ─▶ vizamore-team (Next.js :3001)  ─┼─▶ PostgreSQL         │
 staff   ──https──▶ │       ─▶ Roundcube (php-fpm :9999) ──────┤    ├ vizamore (app)  │
 mail    ──smtp───▶ │ Postfix / Dovecot (iRedMail) ────────────┘    ├ vmail (iRedMail)│
                    │   ▲ OTP, alerts: web/team ─▶ SMTP :587         └ roundcubemail   │
                    └────────────────────────────────────────────────────────────────┘
```

- Both apps are Next.js 16 in an npm workspaces monorepo, built as standalone servers and run by systemd behind nginx.
- They share one database (`vizamore`) through Prisma. Only server code touches it: server components for reads, server actions for writes, and three route handlers (CSV export, CV download, dev uploads).
- The portal manages iRedMail mailboxes by writing to the `vmail` database with a role limited to five tables.
- Roundcube reads the portal's webmail settings from `vizamore.webmail_settings` with a SELECT-only role.

## Repository

| Path | Contents |
|---|---|
| `apps/web` | Public site and customer account. `src/app/(site)` routes, `src/components`, `src/lib/actions` (server actions), `src/config/site.ts` (business details). `(site)/[...missing]` sends unknown URLs to the branded 404 inside the site layout |
| `apps/team` | Staff portal. `src/app/(portal)` routes behind `requireStaff`, `src/lib/auth.ts` (session, permission guards, lead scoping), `src/lib/actions`. `(portal)/[...missing]` does the same for unknown portal URLs, after the sign-in check |
| `packages/core` | Pure TypeScript shared by browser and server: enquiry schemas, permissions and roles, statuses, countries, airports, visa data, webmail keys, mailbox rules |
| `packages/db` | Prisma schema, migrations, seed, client, lead reference counter, audit helper, settings |
| `packages/auth` | scrypt hashing, hashed session tokens, email OTP, PostgreSQL rate limiter |
| `packages/mail` | Outbound email (SMTP or console), templates, iRedMail driver, SSHA512 |
| `packages/ui` | Tokens CSS, glass, blob field, motion, form controls, filled icon set (`icons.tsx`), dialogs, toasts, split-flap status |
| `deploy` | nginx, systemd, scripts, Roundcube skin and plugin, `GO-LIVE.md` |
| `e2e` | Playwright specs |

## Request flow: an enquiry

1. The browser validates the form with the shared zod schema (`packages/core/src/enquiry.ts`).
2. `submitEnquiry` (server action) checks the honeypot and fill time, rate-limits by IP and phone, validates again, picks the team by service, optionally round-robins a consultant, creates the `Lead` with its first `LeadEvent`, and emails the alert address.
3. The client opens the confirmation dialog; `startSignup` and `verifyCode` create the customer, attach the lead (only an unclaimed lead under two hours old) and set the `vz_session` cookie.

## Auth

| | Customers (web) | Staff (team) |
|---|---|---|
| Credential | Email OTP, no password | Email + password (scrypt) |
| Session | Random 256-bit token, SHA-256 stored in `CustomerSession`, cookie `vz_session`, 30 days | Same pattern, `StaffSession`, cookie `vz_staff`, 12 hours |
| Limits | OTP: 1/min and 8/hour per email; endpoints 12/15 min per IP | Login: 8/15 min per IP and per email |
| Cookies | HttpOnly, SameSite=Lax, Secure in production, scoped to each host | |

Server actions get Next's built-in origin check against cross-site posts.

## Authorisation

- Permission keys live in `packages/core/src/permissions.ts`. Roles are database rows holding a list of keys; people can have extra keys too.
- Pages call `requirePerm(...)`, which renders the not-found screen without the permission. Actions call `actionUser(...)`, which throws.
- Lead visibility comes from `leadWhere(user)`: all, the teams the person belongs to or leads, or leads assigned to them. Customers are visible through visible leads.
- Superadmin can't be granted, removed or reset by anyone without `roles.manage`, and the last active superadmin can't be demoted or removed.

## Design system and motion

- DESIGN.md (with `.impeccable/design.json`) records the shipped design system: tokens, components and the rules behind them.
- `packages/ui/src/styles/tokens.css` maps the brand kit into Tailwind's theme; glass and skeleton classes live in `index.css`.
- The home hero (`components/home/hero.tsx`) is a full-bleed photo under an inset white frame. `SiteHeader` has a `framed` state on the home page at the top (it sits inside the frame's top edge) and a floating-bar state once you scroll past 48px or on any other page. `MobileTabBar` stays hidden until the page has scrolled half a screen.
- Icons: `@vizamore/ui/icons` wraps Phosphor's SSR entry with the old lucide names (fill weight for pictorial icons, bold for glyphs), so it works in server and client components alike. Plane, PlaneTakeoff and PlaneLanding are inline Material Symbols Rounded paths behind the same props.
- Springs live in `packages/ui/src/motion/springs.ts`; `MotionProvider` makes `springSoft` the default transition for every motion component. `Reveal` turns CSS transitions off on its targets while GSAP moves them (cards carry `.vz-lift`) and clears that when done.
- `MotionProvider` runs Lenis on GSAP's ticker and keeps ScrollTrigger in sync. Lenis (root mode) is rendered beside the page, never around it, so turning it on after the pointer check doesn't remount the page and drop early clicks or typing. Everything respects `prefers-reduced-motion`; glass respects `prefers-reduced-transparency`.

## Languages (English and Arabic)
- Every public route lives under `apps/web/src/app/[lang]/` (`en` | `ar`); `[lang]/layout.tsx` is the root layout and sets `<html lang dir>`, the fonts and `LangProvider`.
- `src/proxy.node.ts` rewrites bare paths to `/en/...` inside the server, serves `/ar/...` as is, and sends `/en/...` to the bare URL (308), so each English page has one address. It is a `*.node.ts` file, so the static review build has no proxy and uses `/en` and `/ar` prefixes for both languages.
- `src/i18n/lang.ts`: `tr(lang, en, ar)`, `localePath`, `stripLang`, `langOf(params)`. `src/i18n/client.tsx`: `useLang`, `useTr`, `T`, `useBarePath`, `useLocalePath`, plus React Aria's `I18nProvider` (calendars, RTL) and `@vizamore/ui`'s `UiTextProvider` (words the shared controls say). `src/i18n/data.ts`: Arabic for visas, documents, statuses, services, categories, dates, and every message the schemas and server actions return (`msg()`).
- `components/site/link.tsx` replaces `next/link` on the site and keeps links in the visitor's language. Server redirects use `localePath`.
- Layout mirrors through logical Tailwind classes (`ms-`, `ps-`, `start-`, `text-start`, `border-s`); direction-bearing icons and the switch thumb flip with `rtl:`. The hero photo is mirrored on Arabic pages so the headline never covers the traveller.

## Themes (light and dark)
- `tokens.css` redefines the palette under `:root[data-theme="dark"]`: grounds go Deep Sea, text goes light, sky accents brighten, and dark buttons turn light. Utilities read the variables, so components need no dark classes. `.tone-keep` restores the light palette inside surfaces that are dark in both themes (footer, sky bands, coral enquiry buttons).
- An inline `beforeInteractive` script sets `data-theme` before first paint: light, unless `localStorage["vz-theme"]` is `dark`; `PrefsToggles` changes and stores it. The `dark:` variant follows `data-theme`.

## Files and uploads

`UPLOAD_DIR` (`/var/lib/vizamore/uploads` in production):
- `packages/`: tour photos (WebP), served by nginx at `/uploads/packages/`.
- `cv/`: application PDFs, never served publicly; the portal streams them to staff with `careers.manage` and logs each download.

## Tracking, conversations and live updates
- `packages/mail/src/conversations.ts` is shared by both apps: `ensureTrackToken` (a random 24-character token on the lead, created on first use), `loadThread`, `markThreadRead`, `postMessage` (stores files, writes the message, then emails the other side and pushes to the customer's devices) and `pushToCustomer`.
- `packages/mail/src/files.ts` checks each upload by its content (PDF, JPEG, PNG, WebP, DOCX), stores it under `UPLOAD_DIR/messages/<yyyy-mm>/` and reads it back only from inside that folder.
- Files are never public. The site streams them at `/files/<id>` to the customer who owns the thread, or with `?t=<tracking token>`; the portal streams them at `/files/<id>` to staff whose lead or customer scope covers the thread.
- Web push: `public/sw.js` shows notifications and opens the right page; `public/manifest.webmanifest` (a static file with relative URLs, so it works under a sub-path too) makes the site installable. It is deliberately not an `app/manifest.ts` route: in dev, compiling that route on each page load pushed a hot update that reloaded the page in a loop. Subscriptions are stored per customer and sent with `web-push` when VAPID keys are set (none set: nothing is sent, nothing fails).
- Every dropdown is a React Aria component. Lenis leaves wheel events alone inside `.vz-popover`, `.vz-scroll`, listboxes and dialogs, and pickers sit on z-80 above dialogs (z-60).

## Review build (GitHub Pages)
- `npm run build:demo` builds `apps/web` as a static export (`DEMO=1`) into `apps/web/out`. Webpack swaps `lib/actions/*`, `lib/data` and `lib/session` for `src/demo/*` stand-ins that keep everything in the browser's localStorage; `@vizamore/db` and `@vizamore/mail` become stubs.
- Route files named `*.node.ts(x)` (file downloads, uploads, the dev mailbox) exist only in the live build: the review build's `pageExtensions` leave them out.
- Both languages are exported (`out/en/...`, `out/ar/...`); `scripts/build-demo.mjs` writes `out/index.html` (forwards to `en/`) and copies the English 404 to `out/404.html`.
- `src/demo/snapshot.json` holds the published tours and open postings (`npm run demo:snapshot`). `NEXT_PUBLIC_BASE_PATH` prefixes assets when the site is served from `/<repo>`. Setup and publishing are in `GITHUB-REVIEW.md`; `.github/workflows/review-site.yml` deploys it.

## Email

- Development: `MAIL_TRANSPORT=console` writes JSON files to `.dev-mail/` and lists them at `/dev/mailbox`.
- Production: SMTP to iRedMail on port 587 as `noreply@vizamore.com`, with SPF, DKIM and DMARC aligned on vizamore.com.

## Time

Prisma stores timestamps as UTC in `timestamp without time zone`. The `vizamore` database runs with `timezone = UTC`, and raw SQL uses `timezone('UTC', now())`. Display code converts to Asia/Dubai.
