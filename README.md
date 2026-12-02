# Vizamore

Travel consultancy platform for a Dubai team:

- **vizamore.com** (`apps/web`): public site in English and Arabic (`/ar`), light and dark, built around one enquiry bar (Visas, Tours, Others: flights, hotels, insurance), signup with an emailed code, and `/account` to track enquiries.
- **team.vizamore.com** (`apps/team`): staff portal with role-based access: leads, customers, tour packages, people, careers, mailboxes and Roundcube settings.
- **mail.vizamore.com**: Roundcube on iRedMail, with the `deploy/roundcube` skin and plugin.

## Run locally

```powershell
npm install
npm run db:start            # PostgreSQL 18 on 54329, keep it running
npm run db:migrate
$env:SEED_DEMO="1"; npm run db:seed
npm run dev:web             # http://localhost:3000
npm run dev:team            # http://localhost:3001
```

Copy `.env.example` to `.env` first. Demo staff (development only) use the password in `packages/db/prisma/seed.ts`, for example `superadmin@vizamore.com`. OTP codes in development go to `.dev-mail/` and `http://localhost:3000/dev/mailbox`.

Tests: `npm test` (Vitest) and `npx playwright test`.

## Review site and GitHub

`npm run build:demo` builds a static, backend-free copy of the public site for team review (GitHub Pages). See [GITHUB-REVIEW.md](GITHUB-REVIEW.md) for the repository setup, committing from another profile, publishing, and local portal testing.

## Before launch

- Generate VAPID keys for live push updates (`npx web-push generate-vapid-keys`) and set them in `.env` (see `.env.example`).
- Business details in `apps/web/src/config/site.ts` (legal name, licence, address, phones, WhatsApp, socials).
- Replace or archive the 30 sample tours (flagged in the portal).
- Legal review of `/privacy`, `/terms`, `/cookies`.
- A 2560px+ original of the hero photo.
- Confirm licences for the SGT Tourism photos (Wikimedia Commons, attribution not recorded); HolidayBud photos are Unsplash.
- Service promises written as copy (About principles, service page points) to confirm with the business.
- A native Arabic speaker to review the Arabic copy (in each component and `apps/web/src/i18n/`).
- Generate and drop in the site photos listed in `image.md` (prompts, sizes and file paths; no people, no text).

Deployment: `deploy/GO-LIVE.md`. Progress: `TASKS.md`. Working rules: `CLAUDE.md`.
