# Tasks

## Done
- [x] Phase 0: Python 3.12, no-slop-design skill installed, PRODUCT.md, direction seed `eb14a286`, surface briefs (`.impeccable/surfaces/`), CLAUDE.md
- [x] Phase 1: npm workspaces monorepo, local PostgreSQL 18 (`npm run db:start`, UTC), Prisma schema + migration, seed (roles, departments, 30 sample tours, demo staff/leads/careers/mailboxes), countries/nationalities/airports/visa data
- [x] Phase 2: `packages/ui`: brand tokens for Tailwind v4, liquid glass, WebGL fluted glass + CSS fallback, blob field, Lenis + GSAP (SplitText reveals), React Aria form controls, dialogs, toasts, OTP input, split-flap status
- [x] Phase 3–4: public site (home, visas, tours, flights, hotels, insurance, about, careers + apply, contact, privacy, terms, cookies, 404, skeletons, sitemap, robots), enquiry action, OTP signup/sign-in, `/account`
- [x] Phase 5: staff portal: login, RBAC shell, overview, leads (filters, bulk, CSV, detail, notes/updates), customers, tour packages CRUD + uploads, mailboxes + webmail settings, people + departments/teams, careers + applications + CV download, roles matrix, portal settings, audit log, own password
- [x] Phase 6–7: iRedMail SQL driver, Roundcube `vizamore` plugin + skin, nginx, systemd, deploy/backup scripts, `deploy/GO-LIVE.md`
- [x] Tests: Vitest 23/23, Playwright 9/9
- [x] Rate limiter: raw SQL now in UTC (the database ran in Asia/Dubai, which inflated "try again in" times); databases pinned to UTC
- [x] Docs: PRD, TECH_STACK, ARCHITECTURE, DATABASE_SCHEMA, API_DOCUMENTATION, USER_FLOWS, ACCEPTANCE_CRITERIA, README
- [x] Visual pass (two rounds, desktop 1440 and mobile 390): enquiry bar inside the first viewport, cookie notice kept off the hero, How-it-works chips, destination tiles, portal sidebar spacing, seeded copy fix
- [x] Design gates: `impeccable detect` clean; no-slop lint grade B (`outline-hidden` keeps outlines in forced-colours mode)

## In progress
- [x] Impeccable finish review round 1 (fix): tour copy restored, DXB circle, fluted final CTA, kickers removed, About numbering and Charm, mobile home tiles, lead rows
- [x] Performance: fluted glass falls back to CSS on software GL, 30 fps cap, stills on touch; blobs still on touch; no Lenis on touch; reveals split once after fonts and restore
- [x] Impeccable finish review round 2 (ship): final CTA contrast on both render paths (white text 5.9:1 or better), shader-path captures on a real GPU, crisp CSS fallback ribs, no coral spark on dark glass
- [x] Provenance: 132 of 133 shipped rasters carry their origin (`impeccable embed-prompt --scan apps/web/public/images apps/web/public/illustrations apps/web/public/brand`)
- [ ] Provenance for `apps/web/public/images/destinations/armenia-1.jpg`: Windows held the file memory-mapped (not the dev servers), so the tagged copy couldn't be written back. Re-run `embed-prompt` on it after a reboot
- [x] e2e: sign-in and validation tests wait out dev-server hydration; the sign-in form reads the email field itself on submit
- [x] Documenter → DESIGN.md + `.impeccable/design.json`
- [x] Documenter drift fixed: no eyebrow on either 404 page, portal charts use token variables, danger hover uses the new `--color-error-strong` token
- [x] Mistyped URLs get the branded 404 inside the site or portal layout (`[...missing]` catch-alls; e2e 8/8)
- [x] Hero revision (user feedback, 2026-11-27): full-bleed photo under an inset white frame (Harmont layout), header inside the frame top that floats on scroll, tagline "Holidays, Visas and more", nothing on the traveller at short heights
- [x] No fluted glass anywhere (component and CSS deleted); no sideways scrolling (visa, destination and filter rows are grids or wrap)
- [x] Visa-first home: visas, how it works, statement, then holidays (3 cards) and the rest; visa cards with details below the photo and a coral "Start visa enquiry" button
- [x] Sky page ground, coral accents (icon chips, dots, Charm words), one Charm word per heading; filled icons (Phosphor via `@vizamore/ui/icons`)
- [x] Enquiry bar: one cell geometry (13px label, 28px value row), stepper on the value row, phone cell wider; phones get a Return checkbox beside the flight dates
- [x] Phone tab bar waits until half a screen of scrolling (replaced in round 8: always visible)
- [x] Round 5 (user feedback): themed rounded selects replace every native dropdown (site and portal); lighter sky across the page, bands and hero photo; 10+ card optically centred; "Track my enquiry" pill with icon; "Get info" wording and no arrows on CTAs; two-column relaxed enquiry modal with inner scrolling; social brand logos in the footer; visas page tiles with details below the photo
- [ ] Portal still uses lucide outline icons; switch to `@vizamore/ui/icons` if the portal should match

- [x] Round 6 (user feedback): dropdowns scroll on their own, open above dialogs and stay inside their edges; hero chips visible down to 640px-tall windows; new caring hero line; thicker continuous dotted route; Charm accent words capitalised; more space and soft edges around the services band
- [x] Tracking without an account (reference + phone), private tracking links, staff-editable contact details, email of the tracking link
- [x] Messages with files per enquiry and per profile, both sides, with email and push notifications (e2e 9/9)
- [x] Live-updates card on phones: notifications (web push) and add to home screen (manifest + service worker)
- [x] Static review build for GitHub Pages with an in-browser demo backend, Pages workflow, GITHUB-REVIEW.md guide
- [x] Fixed on Windows: conversation, CV and upload file reads compared a forward-slash UPLOAD_DIR with backslash paths

- [x] Round 7: hero badge "Visa documentation and appointments"; picker search and chosen chips pinned while scrolling; /track and /account/sign-in are one form with an Email / Reference and phone toggle (Email first, sliding pill, fields slide and the card eases to its new height; @ and ticket icons; one cell style on both tabs, checked at 390px); confirmation image downloads when the thank-you dialog is closed without sign-up; zip files in staff messages; demo seed adds contact details, tracking links, conversations with files, a profile thread and job applications

- [x] Round 8: phone tab bar always visible on a solid strip, its height reserved (`--tabbar-h` body padding) so nothing sits behind it; cookie notice, toasts, the tour CTA and the review banner sit above it; scroll reveals wait until an element clears the bar; dev indicator hidden on the website

- [x] Round 9: fixed a home-page reload loop in dev (manifest route recompiled on every load; now a static file); phone top and bottom bars are floating pills over soft fade zones (no hard edges; content dissolves into them, Deep Sea over the footer; taller zones with more solid margin around each pill; the footer runs down behind the bar so the page ends in Deep Sea) on a single sky-100 ground

- [x] Round 10: picker chips get bottom spacing and a soft fade; every home section scaled to the usable viewport with svh (padding, headings, leads, card photo heights; secondary lines hide under ~820px tall); phone hero photo starts below the header so photo, headline and lead share the first screen

- [x] Round 11: card photos back to natural shapes (no squeezed heights); visas a deliberate two-screen section (3 across, all-destinations card spans two columns with links to every other guide); holidays filters on their own row with See all beside the heading; places headings on one line; more breathing room between sections; phone landing header clear over the photo like desktop, pill and fades only after scrolling

- [x] Footer credit: "Designed by Shine Labs Innovations" linking to www.shinelabsinnovations.com (new tab)

- [x] Review build: the "nothing is sent, sign-in code" note is a small corner tag (bottom right on desktop, under the header on phones) that fades out on scroll and returns at the top

- [x] Round 12: updated logo from the brand kit (site, portal, webmail skin, icons, email PNG, receipt); hero headline line spacing so the Charm capital isn't clipped; hero badges trimmed to the 10+ years stat; accent words re-pointed (Boarding pass, 10 years in travel, Holidays, Places, where; Visas, Tours, Flights, Hotels, Travel insurance on their pages; none on Most asked for) and "headed" now "going"; roomier sections with type and buttons a notch smaller; nav hover pill; liquid glass with refraction on the floating bars and selected pills; coral kept for CTAs and attention, sky for icons and highlights; spring press and bounce on toggles, tabs, checkboxes and switches

- [x] Round 13: fonts self-hosted with next/font/local (Google Fonts downloads were failing and Charm and Signika silently fell back to Arial); bigger logo (42px header, 36px phones, 46px footer, larger in the portal); favicon is the reversed mark on a Deep Sea tile (site, portal, webmail); phone top and bottom fade zones removed now the bars are liquid glass

- [x] Round 14: `image.md` brief for all 96 site photos (prompts, sizes, paths; no people, no text; hero excluded); dark mode (token swap, no-flash script, header toggle); Arabic site under /ar (RTL, Tajawal and Aref Ruqaa, every page and form translated, logical classes, language toggle, proxy for bare English URLs); visa and tour forms follow the page instead of remembering an earlier destination; Charm no longer clipped during heading reveals (wider line masks, `display: block` font) and more leading around Charm words; stronger liquid glass (deeper bezel, rim colour split, brighter highlights, clearer tint)

- [x] Round 15: nav selected pill dark again in light mode (light in dark mode), hover is a colour change only (nav links and header toggles), Arabic toggle glyph set in Tajawal and optically centred

- [x] Round 16: light mode is the default (dark only by choice); the How it works dotted curve draws right to left on Arabic pages
- [x] Round 17: `image.md` section 4, a restore-and-upscale prompt for the home hero that keeps the shot unchanged; the hero's coral "More" stays fully saturated in dark mode (coral-500); How it works dots sit on the dotted line at varying heights, with the line drawn through them
- [x] Round 17 fixes: the site no longer remounts the whole page about a second after load (Lenis was wrapping the page and only switched on after the pointer check), which also dropped early clicks; end-to-end tests open the Destination picker through a shared retrying helper, and the password test resets its demo account first so an interrupted run can't lock later runs out
- [x] Hero photo restored and upscaled to 3344 x 1882 (same shot, new blur placeholder, Open Graph size updated); brand-kit logo work committed (flight, orbit, swoosh and symbol studies, rebuilt kit)
- [x] Logo wordmark set in Momo Trust Display ("Vizamore", capital V); kit extended with Sky and one-colour versions of every mark and lockup, Sky wordmark, Sky app icon and light, dark and Sky favicons (with .ico files); site, portal and webmail skin updated, logo widths re-measured (3.246:1)
- [x] Flight reference image taken out of the repository and its history (kept locally, ignored by git)
- [x] Round 18: the accent word is Momo Trust Display instead of Charm (briefly Boldonse; web, portal, share receipt; 1.04em, capitals about a tenth above Nunito; Arabic keeps Aref Ruqaa). `deploy/GO-LIVE.md` 3a: sending through a relay when the host blocks outbound port 25
- [x] Round 19: phone enquiry heading accents "Go" ("تسافر" on /ar); selected pills are sky-700 blue glass (light sky in dark mode) instead of Deep Sea; theme and language toggles are separate pills; the dock and header pills no longer drop in from the old scroll position on the first tab switch after scrolling (`layoutScroll` on the fixed header and dock); theme and language changes play a liquid ripple (a view transition that spreads out from the toggle with a feathered edge); dark mode no longer resets to light when switching language; the phone hero photo is no longer mirrored on Arabic pages (only desktop flips it, for the headline)
- [x] Brand kit v2 brought in line with the site: Momo Trust Display replaces Charm (plus Tajawal and Aref Ruqaa for Arabic), the site's woff2 files and OFL licences in `brand-kit/fonts/`; the Suitcase Rule, colour roles and dark-mode palette in `01-color.md`; new `04-logo.md` (the pin, flight path and plane, versions, sizes) and `05-imagery-icons-illustration.md` (Phosphor fill icons, photography, chibi travellers); glass, hero frame, enquiry bar, status cells, buttons ("Get info", no arrows), spring motion and voice rules in `03-style-rules.md`; tokens (CSS, JSON, Tailwind preset) gain the type roles, 1240px container, radius 4/40, frame and enquiry shadows, spring easing, glass and full dark/tone-keep blocks; visual guide rebuilt with the logo, illustrations and a dark-mode toggle, served by `node brand-kit/serve.js` (launch config `brand-kit`, port 5180)
- [x] Chibi travellers removed from the site and portal (about, account, careers, tours and portal empty states, the 404, the enquiry receipt); their WebP copies and the sprite styles are gone, the brand kit keeps the originals
- [x] Brand kit follows the chibi removal: `05-imagery-icons-illustration.md`, the kit README and both illustration READMEs now place the chibi travellers in marketing and print only (never the site or portal interface); the visual guide shows still PNGs instead of animated sprites
- [x] Round 20: slimmer filled plane icons (Material Symbols Rounded instead of Phosphor's heavy planes); one spring family for motion (`springs.ts`, MotionConfig default), Lenis on lerp smoothing with a softer anchor ease, buttons and cards spring on press and hover (`.vz-press`, new `.vz-lift`), popovers and dialogs spring in, rising reveals land with a small overshoot. Fixed: `transition-colors` on tabs and toggles had been cancelling their press spring

## Open
- [ ] Native review of the Arabic copy
- [ ] Arabic fields for tours and job postings in the portal (they show in English on /ar today), and Arabic emails
- [ ] Arabic legal pages from a lawyer
- [x] Generate the photos in `image.md` and replace the current files (destinations, visas and places, with fresh blur placeholders; unused package and places photos removed)
- [ ] Generate production VAPID keys and test push on real devices
- [ ] Virus scanning for shared files (ClamAV on the server) before launch
- [ ] Glass on reading content (documenter drift): careers cards and empty state, About address block, service-page link cards, visa fact panels, account enquiry cards, tour tag chips (home visa plates are gone). CLAUDE.md limits glass to navigation, controls, sheets and the enquiry bar
- [ ] Smaller drift from DESIGN.md: uppercase label tracking varies on the site (0.05 to 0.1em; brand kit v2 and DESIGN.md say 0.06em); brand-kit durations (150/250/450ms, spring 520ms) not in `packages/ui` tokens.css. Resolved by brand kit v2: container 1240px, accent word sky-700, "Talk to us" as a dark pill
- [ ] Regenerate `packages/ui/src/styles/tokens.css` from brand kit v2 (the kit now also carries the glass, spring and dark-mode tokens the site defines by hand)
- [ ] Unknown URLs and `notFound()` pages answer HTTP 200 with `noindex` because the loading skeleton starts streaming first; consider a real 404 status before launch
- [ ] Lighthouse/PageSpeed on the live server (local run: a11y 100, best practices 100, SEO 92, CLS 0, performance 36–42 under software GPU; see ACCEPTANCE_CRITERIA)
- [ ] Humanizer pass on long-form copy (legal pages, About)
- [ ] On the server: GO-LIVE step 13 checks (deliverability, Roundcube locks and signatures)
- [ ] Later: visa destination CMS, Arabic site
