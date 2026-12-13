# Tech stack

| Layer | Choice | Version | Why |
|---|---|---|---|
| Runtime | Node.js | 22 LTS (server), 24 (dev machine) | Next.js 16 needs 20.9+ |
| Framework | Next.js App Router, Turbopack | 16.4 | Server components and server actions keep the database off the client |
| UI library | React | 19.3 | |
| Language | TypeScript | 5.9 | TS 7 (native) isn't supported by Next's type check yet |
| Styling | Tailwind CSS v4 (`@theme` tokens) | 4.3 | Brand tokens only; the default palette is cleared |
| Accessible controls | React Aria Components | 1.22 | Searchable selects, multi-select, calendars, dialogs with keyboard and screen-reader support |
| Motion | GSAP (ScrollTrigger, SplitText) + Lenis | 3.15 / 1.3 | Smooth scrolling (lerp 0.09, fine pointers) and line reveals on one clock |
| Micro-motion | motion (Framer Motion) | 14 | Tab pills, presence and layout transitions |
| Icons | @phosphor-icons/react (site, shared UI) · lucide-react (portal) | 2.1 · 1.x | Filled icons on the public site via `@vizamore/ui/icons` (fill weight; bold for small glyphs). The three plane icons are Material Symbols Rounded paths (Apache 2.0), inlined |
| Push | web-push | 3.x | Live enquiry updates to installed or subscribed devices (VAPID) |
| Review build | Next static export (webpack) | 16 | `npm run build:demo`: backend-free copy of the site for GitHub Pages |
| Flags | country-flag-icons (SVG files in `public/flags`) | 1.6 | Windows can't render flag emoji |
| Charts | Recharts | 3 | Portal overview only |
| Forms and validation | zod | 4 | Same schema in the browser and the server action |
| Phones | libphonenumber-js | 1.13 | Country-aware validation, E.164 storage |
| Database | PostgreSQL | 18 local, server's version in production | Shared server with iRedMail's PostgreSQL backend |
| ORM | Prisma with `@prisma/adapter-pg` | 7.10 | Typed queries, migrations |
| Mail server access | `pg` | 8 | Direct SQL to iRedMail's vmail database |
| Email sending | nodemailer | 10 | SMTP to the local iRedMail server; console transport in dev |
| Images | sharp, next/image | 0.35 | Upload resizing to WebP, blur placeholders, AVIF/WebP delivery |
| Markdown | react-markdown | 10 | Tour and job descriptions |
| Webmail | Roundcube (installed by iRedMail) + `deploy/roundcube` skin and plugin | 1.6+ | |
| Local database | embedded-postgres | 18.7 | Real PostgreSQL with nothing to install |
| Tests | Vitest, Playwright | 5 / 1.65 | Unit and integration; end-to-end on the dev servers |
| Hosting | One Ubuntu VPS: nginx, systemd, Let's Encrypt | | Same box as the mail server |

Arabic: Tajawal (400/500/700/800) and Aref Ruqaa 700, Arabic subsets from @fontsource, loaded only when Arabic text renders (`preload: false`) and placed first in the font stacks on `/ar` pages. Languages are a `[lang]` route segment plus `src/i18n` (no i18n library): `tr()`/`useTr()` keep both languages side by side in each component.

Fonts: Nunito (variable), Momo Trust Display 400 and Signika (variable) self-hosted with `next/font/local` from `src/app/fonts/` in each app (woff2 files taken from @fontsource, SIL Open Font License), so a build never depends on reaching Google Fonts (when it couldn't, `next/font/google` quietly fell back to Arial); the Roundcube skin ships Nunito woff2 files so webmail works without outbound font requests.
