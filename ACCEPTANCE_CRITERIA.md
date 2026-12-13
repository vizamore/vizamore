# Acceptance criteria (definition of done)

A feature is done when its rows below pass, the docs it touches are updated, and `npm test`, `npx playwright test` and `npm run typecheck` pass. ✅ = covered by an automated test.

## Enquiries
- [x] ✅ Visa enquiry with destination, purpose and phone creates a lead with a `VZ-YY-NNNNN` reference.
- [x] Popular visa destinations appear first, in the agreed order, followed by every country.
- [x] Tours accept several destinations and a from–till range; the end can't be before the start. ✅ (schema)
- [x] Round-trip flights need a return date; one-way flights don't. ✅ (schema)
- [x] Hotel nights stay in step with the dates; a mismatch is rejected. ✅ (schema)
- [x] Insurance accepts several countries and a date range.
- [x] Dates before today (Dubai) are rejected. ✅ (schema)
- [x] Phone numbers are validated for the chosen country and stored in E.164. ✅
- [x] ✅ Missing fields show a message under the field, not only at the top.
- [x] Honeypot and sub-2-second submissions are discarded; IP and phone rate limits apply.
- [x] Sales get an alert email with a link to the lead.

## Customer accounts
- [x] ✅ After an enquiry, name, email and nationality send a 6-digit code; the right code creates the account and attaches the enquiry.
- [x] ✅ Codes expire after 10 minutes, allow 5 tries, can't be reused, and a new one needs a 60-second wait.
- [x] ✅ A returning customer signs in with a code and sees their enquiries.
- [x] Sign-in responses don't reveal whether an email has an account.
- [x] The account shows status, progress line and customer-visible updates; status changes email the customer when enabled.

## Tracking, messages and live updates
- [x] ✅ A visitor tracks an enquiry with its reference and phone number (both required) and lands on its private tracking page; 10 tries per 15 minutes per IP.
- [x] ✅ Staff add the customer's email on a lead and email the tracking link; the email carries the same link.
- [x] ✅ Customer and staff exchange messages with files on an enquiry; each side can open the other's files, and a file URL without the tracking token returns 404.
- [x] Files are checked by content (PDF, JPEG, PNG, WebP, DOCX; zip for staff only), 10 MB each, 5 at a time, and stored outside the web root.
- [x] Closing the thank-you dialog without signing up downloads a confirmation image (reference, details, phone, time sent, how to track).
- [x] `/track` is one form with an Email / Reference and phone toggle, Email first; search fields and selected chips in pickers stay pinned while the list scrolls.
- [x] Profile conversations work from the account page and the customer's portal page.
- [x] Phones show the live-updates card after sign-in; notifications subscribe the device when VAPID keys are set; status changes and staff messages push.
- [ ] On the server: push delivery checked on Android Chrome and an installed iPhone web app.

## Staff portal
- [x] ✅ Staff sign in with email and password; 8 tries per 15 minutes per IP and email.
- [x] First sign-in with a generated password forces a new password; changing it signs out other devices. ✅ (password change)
- [x] ✅ Sales see only leads assigned to them; HR and marketing can't open leads; only superadmin opens Roles.
- [x] Team leads see and assign only within their teams.
- [x] Lead status changes, assignments, notes and customer updates appear in the lead's history.
- [x] CSV export follows the same filters and scope and is audited.
- [x] ✅ A published tour appears on `/tours` immediately; a deleted tour with enquiries is archived instead.
- [x] Uploaded tour photos under 1200 px wide or not images are refused; others become WebP.
- [x] Job postings open and close (including by date); applications store a PDF CV that only careers staff can download.
- [x] Adding a person can grant portal access and create a mailbox; passwords show once.
- [x] Marking someone as left ends their sessions, returns their open leads to the queue and can disable their mailbox.
- [x] The last active superadmin can't be removed or demoted; only superadmins hand out superadmin.
- [x] Every change and sign-in appears in the audit log.

## Mail
- [x] ✅ Mailboxes are created, updated, aliased, re-passworded and deleted in iRedMail's schema (fixture); passwords are Dovecot SSHA512.
- [x] ✅ Deleted mailboxes are queued in `deleted_mailboxes` with a 30-day delete date.
- [x] Organisation webmail settings support per-setting locks; per-mailbox values apply once per change.
- [ ] On the server: a locked setting is hidden in Roundcube Settings; signatures update at sign-in (GO-LIVE step 13).
- [ ] On the server: OTP email lands in Gmail and Outlook inboxes with SPF, DKIM and DMARC passing.

## Design and quality
- [x] Brand colours and fonts only (Tailwind default palette removed); filled coral only on enquiry buttons (Deep Sea text); one Momo Trust Display accent word per heading, in headings of 24 px or larger; filled icons.
- [x] Text on glass meets 4.5:1; glass turns opaque under reduced transparency; motion stops under reduced motion.
- [x] Nothing scrolls sideways on any page width (home checked at 1440, 1366 and 390: no horizontal overflow); card details sit below photos.
- [x] The hero keeps the traveller clear at short window heights (1366x640 checked); the header lives in the frame's top edge and floats once you scroll; the phone tab bar is always visible and the page reserves its height (footer ends at the bar).
- [x] Pages render readable content without JavaScript (reveals only animate in).
- [x] Skeletons match the shape of the content they replace.
- [x] No browser-default dropdowns on the site or portal: every select is the themed rounded one, keyboard and screen-reader operable (sort on `/tours` checked).
- [x] The enquiry confirmation fits one screen on desktop (no scrolling at 1440x900); when a dialog does scroll, its scrollbar stays inside the rounded surface.
- [x] ✅ A mistyped URL shows the branded 404 inside the site or portal layout, never the framework default.
- [ ] Lighthouse mobile on home and a tour page: performance 90+, accessibility 95+, CLS under 0.05. Measured locally on the production build: accessibility 100, best practices 100, SEO 92, CLS 0; performance 36–42 with total blocking time dominated by an unattributed rendering task under software GPU on a busy dev machine (direct 4× CPU probes varied 0.5–3.5 s run to run). Re-measure with PageSpeed Insights against the live server before signing this off.
- [ ] Legal pages reviewed by a UAE-qualified lawyer; placeholders replaced.

## Languages and themes
- [x] Every public page has an Arabic version under /ar: right to left, Arabic copy, Arabic fonts (Tajawal, Aref Ruqaa for the accent word), Western digits; links and redirects keep the language; the header toggle opens the same page in the other language (e2e/i18n.spec.ts).
- [x] English pages keep their bare URLs; /en/... redirects to them.
- [ ] A native Arabic speaker has reviewed the Arabic copy.
- [x] Light mode is the default (even on a device set to dark); dark mode is opt-in with the header toggle, survives a reload and has no light flash on load (e2e/i18n.spec.ts).
- [x] A visa or tour page's enquiry form always shows that page's destination, even after a different one was picked on another page (e2e/i18n.spec.ts).
- [x] Switching pages from the phone dock or the header slides the selected pill sideways only, even after scrolling.
- [x] Buttons, tabs and toggles give on press and spring back; cards lift on hover with a small overshoot; under reduced motion none of them move.
- [x] Changing theme or language reveals the new page in a ripple from the toggle (instant under reduced motion); switching language keeps the chosen theme.
- [x] Accent words are never clipped while headings reveal, and headings with an accent word have room above and below.
