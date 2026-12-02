# Vizamore: product requirements

Last updated 27 November 2026. Product facts live in `PRODUCT.md`; this file is the requirement list the build is checked against (`ACCEPTANCE_CRITERIA.md`).

## 1. Goal

Turn visits to vizamore.com into qualified enquiries a Dubai consultant can call back, let customers follow their enquiry online, and give staff one portal for leads, the website, people and company email.

**Success measures**
- Enquiries sent per 100 visits (primary).
- Share of enquiries contacted within the working day (first call time on the portal overview).
- Share of enquiries whose sender creates an account.

## 2. Users

| User | Job |
|---|---|
| Traveller (mostly on a phone) | Ask for a visa, tour, flight, hotel or insurance in under a minute |
| Returning customer | See where an enquiry stands without calling |
| Sales consultant | Call back new leads, record what happened, update the customer |
| Team lead / sales head | Share leads out and watch the pipeline |
| Operations | Process visas and bookings for assigned leads |
| HR | Add and remove people, run hiring |
| Marketing | Keep tour packages current |
| Admin / superadmin | Mailboxes, webmail settings, roles, audit |

## 3. Public site (vizamore.com)

### 3.1 Enquiry (the core action)
One form with three categories:

| Category | Fields |
|---|---|
| Visas | Destination (popular first: Schengen, US, UK, Canada, Japan, South Korea, Australia; then every country A–Z), Tourist / Business toggle, phone |
| Tours | Destinations (multi-select), travel dates (from–till range), phone |
| Others: Flights | One way / round trip, from, to, date or date range, phone |
| Others: Hotels | Location, date range, duration (nights, kept in step with the dates), phone |
| Others: Insurance | Countries (multi-select), date range, phone |

- Phone has a country-code picker (UAE default) and is validated per country.
- Errors show under the field that caused them.
- Spam protection: hidden honeypot, minimum fill time, rate limits per IP and per phone number.
- The form appears as a bar across the hero on desktop and as a stacked card on phones; visa, tour and service pages embed it prefilled.

### 3.2 After sending
1. Confirmation with the reference (`VZ-26-00042`) and the number we'll call.
2. Optional account: name, email, nationality.
3. A 6-digit code by email (valid 10 minutes, 5 tries, new code after 60 seconds).
4. Account created and signed in; the enquiry is attached; welcome email.

### 3.3 Account (`/account`)
- Every enquiry as a status row: Received, With a consultant, Quote or documents, In progress, Completed (or Closed).
- Consultant updates marked for the customer, newest first; email when status changes.
- Edit name, nationality, phone. Sign in later with an emailed code (no passwords).

### 3.3a Tracking without an account, messages and live updates
- If someone closes the thank-you dialog (or picks "Maybe later") without finishing sign-up, the browser downloads a confirmation image: reference, what they asked for, the callback number, when it was sent and how to track it.
- `/track` (also `/account/sign-in`): one form with a toggle. **Email** (first, the default) signs in with a code; **Reference and phone** tracks without an account. The page says which to use: email if you signed up, reference and phone if you remember them, or place an enquiry first.
- Tracking without an account needs the **reference and the phone number** given with the enquiry. Both are needed, so a guessed reference never opens someone else's enquiry. A match opens the private tracking page `/track/<token>`.
- Staff can send that tracking link by email (or copy it into WhatsApp) once they have the customer's email.
- **Messages and files**: every enquiry has a conversation between the customer and staff, and every account has a profile conversation for anything not tied to one enquiry. Both sides can attach PDF, JPG, PNG, WebP or Word files (10 MB each, 5 at a time). The tracking page carries the enquiry conversation too.
- **Live updates**: on phones, signed-in customers are asked to turn on notifications and add Vizamore to the home screen. Status changes, customer updates and consultant messages then arrive as push notifications as well as email.

### 3.4 Pages
Home, Visas (+ 25 destination guides), Tours (+ detail), Flights, Hotels, Travel insurance, About (Dubai-based team, 10+ years in travel), Careers (+ posting with application form, PDF CV up to 5 MB), Contact, Privacy policy, Terms and conditions, Cookie policy. The three legal pages are linked from the footer only. Social links, address and phone numbers are placeholders until supplied.

### 3.4a Languages and themes
- English at the bare URL (vizamore.com/visas) and Arabic under /ar (vizamore.com/ar/visas), right to left, with every page, form, error and dialog in Arabic. A small toggle in the header switches language and keeps you on the same page.
- Arabic text uses Tajawal, with Aref Ruqaa for the one accent word; Western digits as on most UAE sites. Country names come from the browser's Arabic data.
- Not translated yet: tour packages and job postings typed in the portal (shown in English with `lang="en"`), airport and city names in the flight and hotel pickers, emails, and the legal pages (English only, with an Arabic note, until a lawyer provides an Arabic version).
- Light and dark mode: follows the device until the visitor picks one with the header toggle, then remembers the choice in that browser. The portal stays light.

### 3.4a Languages and themes
- English at the bare URL (vizamore.com/visas) and Arabic under /ar (vizamore.com/ar/visas), right to left, with every page, form, error and dialog in Arabic. A small toggle in the header switches language and keeps you on the same page.
- Arabic text uses Tajawal, with Aref Ruqaa for the one accent word; Western digits as on most UAE sites. Country names come from the browser's Arabic data.
- Not translated yet: tour packages and job postings typed in the portal (shown in English with `lang="en"`), airport and city names in the flight and hotel pickers, emails, and the legal pages (English only, with an Arabic note, until a lawyer provides an Arabic version).
- Light and dark mode: follows the device until the visitor picks one with the header toggle, then remembers the choice in that browser. The portal stays light.

### 3.5 Look and feel
Brand kit colours and fonts; liquid glass on navigation, controls and the enquiry form; soft animated out-of-focus blobs behind content on a sky ground; a white rounded frame over the full-bleed hero photo whose top edge holds the navigation; visas first, tours second; filled icons and coral accents; smooth scrolling, line-by-line heading reveals, skeleton loading. Big, readable, uncluttered layout after HolidayBud. Details in `DESIGN.md`.

## 4. Staff portal (team.vizamore.com)

On a lead, staff can fill in or correct the enquirer's name, email and nationality, copy or email the private tracking link, and message the customer with files. A customer's page carries their profile conversation.

| Area | Requirement |
|---|---|
| Sign-in | Work email and password; 8 tries per 15 minutes; first sign-in forces a new password |
| Overview | The viewer's queue of oldest unanswered leads, scoped numbers, leads per day, service mix, pipeline |
| Leads | Status tabs with counts, search, filters in the URL, bulk assign and status, CSV export, detail with internal notes and customer-visible updates, delete |
| Customers | Search, profile, enquiries, staff notes |
| Tour packages | Create, edit, publish, archive, delete; photos (upload or library), itinerary, inclusions; sample flag |
| Mailboxes | Create, rename, quota, enable or disable, reset password, extra addresses, delete (mail kept 30 days) |
| Webmail settings | Organisation defaults with per-setting locks, signature template; per-mailbox overrides and identity |
| People | Add, edit, mark as left (portal off, leads back to queue, optional mailbox disable), delete; departments, teams, heads and team leads |
| Careers | Postings (draft, open, closed, closing date), applications with stages, CV download |
| Roles | Permission matrix; custom roles; superadmin fixed |
| Portal settings | Lead alert address, round-robin assignment, customer status emails |
| Audit log | Sign-ins and every change, searchable |
| My account | Change own password |

**Default roles:** superadmin, admin, sales head, team lead, sales, operations, HR, marketing. Lead visibility: all (superadmin, admin, sales head), own team (team lead), assigned to me (sales, operations), none (HR, marketing).

## 5. Webmail (mail.vizamore.com)
Roundcube on iRedMail with the Vizamore skin. The `vizamore` plugin applies portal settings (locked keys are hidden from users) and keeps sender names and signatures in step.

## 6. Non-functional
- WCAG 2.2 AA, including text on glass; reduced motion and reduced transparency honoured.
- Lighthouse mobile: performance 90+, accessibility 95+, CLS under 0.05.
- One VPS (Ubuntu, iRedMail with PostgreSQL, nginx, systemd); nightly backups.
- Data handled under the UAE PDPL; legal pages reviewed by a lawyer before launch.

## 7. Out of scope (for now)
Online payment, live airline or hotel inventory, Arabic versions of portal-written content (tours, job postings) and emails, visa content editing in the portal, customer messaging beyond status updates.

## 8. Open items for the business
Legal name, licence number, address, phones, WhatsApp, social links, real tour prices, a high-resolution hero photo, SGT photo licences, and the service promises written into copy (About principles, service page points).
