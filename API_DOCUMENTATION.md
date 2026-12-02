# API

Vizamore has no public REST API. Pages talk to the server through **Next.js server actions** (POST requests with Next's origin check) and a few **route handlers**. Every action re-checks the session and permission on the server.

Result shapes: `{ ok: true, message?, ... }` or `{ ok: false, message, errors? }`, where `errors` maps a field name to its message.

## Public site (`apps/web/src/lib/actions`)

Actions return English messages; the site shows them in the page language through `msg()` in `src/i18n/data.ts` (add the Arabic there when you add a message). `findEnquiry` and `signOut` take the page language (`lang` in the input, a `lang` form field) so their redirects stay in it.

### `submitEnquiry(input, meta)` (enquiry.ts)
- `input`: one of the service shapes in `packages/core/src/enquiry.ts`, each with `phone: { country, number }`.
- `meta`: `{ source, packageSlug?, website (honeypot), startedAt (ms) }`.
- Limits: 8 per 10 minutes per IP, 5 per hour per phone number.
- Returns `{ ok, ref, leadId, summary, signedIn, customerName? }`.

### Customer accounts (account.ts)
| Action | Input | Notes |
|---|---|---|
| `startSignup` | `{ name, email, nationality, leadId? }` | Sends a code. If the email has an account, it signs in instead |
| `startSignin` | `{ email }` | Same response whether or not the account exists; emails a code only if it does |
| `resendCode` | `challengeId` | 60 seconds between codes |
| `verifyCode` | `challengeId, code` | Creates or signs in the customer, attaches the lead, sets `vz_session` |
| `updateProfile` | `{ name, nationality, phone }` | Signed-in customer only |
| `signOut` | none | Clears the session, redirects home |

### `applyForJob(formData)` (careers.ts)
Fields: `postingId, name, email, phoneCountry, phone?, coverNote?, cv` (PDF up to 5 MB, header checked), honeypot `website`. 5 per hour per IP.

### `findEnquiry({ ref, phone, lang? })` (track.ts)
Tracking without an account. Rate limit: 10 per 15 minutes per IP. Both the reference (`VZ-YY-NNNNN`) and the enquiry's phone number must match. On a match it redirects to `/track/<token>` (creating the token if needed); otherwise it returns `{ ok: false, errors?, message? }`.

### Conversations (messages.ts)
- `sendCustomerMessage(scope, formData)` with `scope` = `{ kind: "lead", leadId, token? }` or `{ kind: "profile" }`. FormData: `body`, `files` (up to 5). Allowed for the signed-in owner, or for anyone holding the lead's tracking token. Rate limit: 30 per 10 minutes per IP. Returns `{ ok: true, message }` or `{ ok: false, message }`.
- `fetchCustomerThread(scope)` returns the thread (oldest first) and marks staff messages read.

### Push (push.ts)
`savePushSubscription(subscriptionJSON)` and `removePushSubscription(endpoint)`, for the signed-in customer.

## Staff portal (`apps/team/src/lib/actions`)

| File | Action | Permission |
|---|---|---|
| session.ts | `login({email, password})` | none (8 tries per 15 min per IP and per email) |
| | `logout()`, `changeOwnPassword({current, next, confirm})` | signed in |
| leads.ts | `setLeadStatus(id, status, {notify?, message?})` | `leads.edit`, lead in scope |
| | `assignLead(id, employeeId \| null)` | `leads.assign`, assignee within the caller's scope |
| | `addLeadNote(id, body, toCustomer)` | `leads.edit` |
| | `bulkLeads(ids[≤100], {assignTo? \| status?})` | as above, per lead |
| | `deleteLead(id)` | `leads.delete` |
| customers.ts | `updateCustomer(id, {name, nationality, notes})` | `customers.edit`, customer in scope |
| packages.ts | `savePackage(id \| null, input)`, `deletePackage(id)` (archives when enquiries link to it), `uploadPackageImage(formData)`, `imageLibrary()` | `packages.manage` |
| mail.ts | `createMailboxAction`, `updateMailboxAction`, `resetMailboxPasswordAction`, `addAliasAction`, `removeAliasAction`, `deleteMailboxAction(address, typedConfirmation)` | `mail.manage` |
| | `saveOrgWebmail`, `saveUserWebmail`, `applySignaturesToAll` | `webmail.settings` |
| people.ts | `saveEmployee`, `resetStaffPassword`, `offboardEmployee`, `deleteEmployee` | `people.manage` (superadmin changes need `roles.manage`) |
| | `saveDepartment`, `deleteDepartment`, `saveTeam`, `deleteTeam` | `departments.manage` |
| careers.ts | `savePosting`, `deletePosting`, `setApplicationStatus` | `careers.manage` |
| admin.ts | `saveRolePermissions`, `createRole`, `deleteRole` | `roles.manage` |
| | `savePortalSettings` | `settings.manage` |
| | `signOutEverywhere(employeeId)` | `people.manage` |

Generated passwords (mailboxes, first portal sign-in) come back once in the action result and are never stored in clear.

### Contact details, tracking links and messages (conversations.ts)
- `updateLeadContact(id, { name, email, nationality })` (leads.edit, lead scope). Logs `DETAILS_UPDATED` and an audit entry.
- `getTrackingLink(id)` (any lead view permission, lead scope) returns `{ ok, url }`.
- `sendTrackingLink(id)` (leads.edit) emails the link to the lead's contact email or the customer's account email, and logs `TRACKING_LINK_SENT`.
- Staff may also attach **zip** archives (customers can't): `saveAttachment(file, { allowZip })` accepts a zip only when the name ends in `.zip`; other PK-signature files must be `.docx`.
- `sendStaffMessage(scope, formData)`: `scope` is `{ kind: "lead", id }` (leads.edit) or `{ kind: "customer", id }` (customers.edit), within scope. `fetchStaffThread(scope)` reads and marks customer messages read.
- Status changes and customer-visible updates now also reach customers without an account (by the contact email, with their tracking link) and push to subscribed devices.

## Route handlers

- Site `GET /files/:id[?t=token]`: a conversation file, for the thread's customer or a holder of the lead's tracking token; otherwise 404.
- Portal `GET /files/:id`: the same file for staff whose lead or customer scope covers the thread.
- Site `/manifest.webmanifest` (static file) and `/sw.js`: installable app and push notifications.

| Route | App | Access | Purpose |
|---|---|---|---|
| `GET /leads/export?status&service&assigned&q` | team | `leads.export` | CSV of leads in scope, formula-injection safe, audited |
| `GET /cv/:applicationId` | team | `careers.manage` | Streams the PDF, audited |
| `GET /uploads/packages/:file` | web | public | Development only; nginx serves this path in production |
| `GET /dev/mailbox` | web | development only | Emails written by the console transport |
| `GET /sitemap.xml`, `/robots.txt` | web | public | |

## Roundcube plugin contract

`deploy/roundcube/plugins/vizamore` reads:

```sql
SELECT settings, locked_keys, signature_template, identity_name, identity_signature, updated_at
FROM webmail_settings WHERE username = ?;   -- '*' and the signed-in address
```

`settings` keys are Roundcube option names (`packages/core/src/webmail.ts`).
