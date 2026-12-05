# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Confirmed by the user on 2026-11-27: Next.js monorepo (public site `apps/web` on vizamore.com, staff portal `apps/team` on team.vizamore.com), TypeScript, Tailwind v4, GSAP + Lenis, PostgreSQL via Prisma 7. Deployed on one Ubuntu VPS with systemd and nginx next to an iRedMail server (PostgreSQL backend). Roundcube webmail on mail.vizamore.com.

## Users

- **Travellers in and around the UAE** who need a visa, a tour, a flight, a hotel or travel insurance and would rather hand the work to a consultant. They arrive on a phone more often than a laptop, usually with one specific trip in mind, and want to leave a request in under a minute.
- **Returning customers** who sent an enquiry and want to see where it stands without calling.
- **Vizamore staff** (sales, team leads, sales head, operations, HR, marketing, admins, superadmin) who work leads, publish tour packages, post jobs and manage company mailboxes from team.vizamore.com.

## Product Purpose

Vizamore is a Dubai-based travel consultancy. The website exists to turn a visit into a qualified enquiry: the visitor picks Visas, Tours or Others (Flights, Hotels, Travel insurance), fills three or four fields and a phone number, and a consultant calls back. After sending, the visitor can create an account with name, email and nationality, confirm it with an emailed one-time code, and track the enquiry's progress.

Success means: more completed enquiries per visit, fast first contact by sales, and customers who check status online instead of phoning.

## Positioning

A consultant-led service with a Dubai team that has more than 10 years of industry experience, covering the paperwork (visas) and the trip (tours, flights, hotels, insurance) in one place, with enquiry tracking customers can see.

## Operating Context

- Enquiries are phone-first: every form ends in a phone number with country code, because sales calls back.
- Staff use the portal daily on desktop and occasionally on phones. Leads are assigned to sales people and teams; team leads see their team, sales see their own, sales head and admins see everything.
- Company email runs on the same server; admins create and remove staff mailboxes and set Roundcube defaults from the portal.

## Capabilities and Constraints

- Visa enquiry: destination (popular first: Schengen, US, UK, Canada, Japan, South Korea, Australia, then all countries), Tourist or Business toggle, phone.
- Tour enquiry: multiple destinations, travel date range, phone.
- Flights: from, to, one date or a date range for round trips, phone. Hotels: location, date range, duration, phone. Insurance: countries, date range, phone.
- Signup after enquiry: email, name, nationality, email OTP.
- Staff portal: overview dashboard, leads, customers, tour packages, mailboxes and Roundcube settings (per user and organisation-wide), employees and departments, career postings, own password change, role-based access.
- Privacy policy, terms and conditions and cookie policy are linked from the footer only.
- Open: real prices, company legal name, trade licence number, address, phone numbers and social links are not supplied yet.

## Brand Commitments

- Brand kit in `brand-kit/` is binding: Sky Blue `#0593C6`, Snowy White `#FEFDFE`, Coral Red `#FD614B` (enquiry buttons and accents), Deep Sea `#0A1E2B` ink; Nunito for almost everything, one Momo Trust Display accent word per heading (Charm until December 2026), Signika for data and tags only; logo files in `brand-kit/logo/`.
- User-pinned look: liquid glass on navigation and controls, blurred out-of-focus animated blobs behind content on a sky ground. Fluted glass was removed at the user's request (2026-11-27 revision), as were sideways-scrolling strips. Visas lead, tours are secondary. Hero photo supplied by the user (traveller with a coral suitcase in an airport). Desktop hero modelled on a framed landing-page reference; mobile modelled on a travel-app reference with category tiles and a floating bottom nav.
- The rest of the site should feel like the user's HolidayBud project: big, easy to read, uncluttered.
- Voice: warm, clear, reassuring; "you" and "we"; no travel clichés; no eyebrow labels; no em dashes in copy.

## Evidence on Hand

- Confirmed fact: the team has more than 10 years of industry experience and is based in Dubai.
- Photography: hero `images/1.jpg` (user supplied), destination photos from HolidayBud (Unsplash, credited), visa and package photos from SGT Tourism (Wikimedia Commons, attribution to verify).
- Not available and not to be invented: customer counts, ratings, testimonials, partner logos, awards, processing-time guarantees.

## Product Principles

1. Every page leads to an enquiry in as few fields as possible.
2. Say what happens next: after any action the visitor knows who will contact them and how to track it.
3. Honest content only; placeholders are marked until the business supplies the real thing.
4. Staff see exactly what their role needs, and the server enforces it.

## Accessibility & Inclusion

WCAG 2.2 AA. Text on glass must still reach 4.5:1. Reduced motion and reduced transparency are honoured. English first; Arabic is a likely later addition.
