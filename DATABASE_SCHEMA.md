# Database schema

Source of truth: `packages/db/prisma/schema.prisma`. Migrations: `packages/db/prisma/migrations` (append-only once deployed). Timestamps are UTC.

## Databases on the server

| Database | Owner | Used by |
|---|---|---|
| `vizamore` | role `vizamore` | Both apps (Prisma); Roundcube plugin reads `webmail_settings` as `roundcube_vz` |
| `vmail` | iRedMail | Portal mailbox management as `vizamore_vmail` (mailbox, forwardings, alias, used_quota, deleted_mailboxes) |
| `roundcubemail` | iRedMail | Roundcube only |

## Relationships

```
Customer 1─* Lead *─1 TourPackage
Customer 1─* CustomerSession
Lead 1─* LeadEvent *─1 Employee (actor)
Lead *─1 Employee (assignedTo)   Lead *─1 Team
Department 1─* Team 1─* Employee (members)
Department 1─* Employee          Department *─1 Employee (head)
Team *─1 Employee (lead)         Employee *─1 Employee (manager)
Role 1─* Employee                Employee 1─* StaffSession
CareerPosting 1─* JobApplication CareerPosting *─1 Department
Employee 1─* AuditLog
```

## Tables

### Lead
| Column | Type | Notes |
|---|---|---|
| id | text (cuid) | |
| ref | text, unique | `VZ-YY-NNNNN` from the `Counter` row `lead-ref-YYYY` |
| service | enum `visa, tour, flight, hotel, insurance` | |
| status | enum `NEW, CONTACTED, QUOTED, IN_PROGRESS, COMPLETED, CLOSED` | |
| details | jsonb | Service fields without the phone (`EnquiryDetails` in `packages/core/src/enquiry.ts`) |
| summary, destination | text | Copies for lists and search |
| travelFrom, travelTo | text `YYYY-MM-DD`, nullable | Calendar dates, not instants |
| phoneE164, phoneCountry | text | |
| source | text | Page the enquiry came from, e.g. `home-hero`, `visa-japan` |
| packageId, customerId, assignedToId, teamId | text, nullable | All `ON DELETE SET NULL` |
| firstContactAt, closedAt | timestamp, nullable | First contact is set when a lead leaves NEW |
| createdAt, updatedAt | timestamp | |

Indexes: (status, createdAt), (assignedToId, status), (teamId, status), customerId, phoneE164, createdAt.

New on Lead (migration `20261127120000_tracking_messages_push`): `contactName`, `contactEmail`, `contactNationality` (staff-entered contact details for enquirers without an account) and `trackToken` (unique, nullable; the secret in `/track/<token>`).

### LeadEvent
`type` is `CREATED, STATUS_CHANGED, ASSIGNED, NOTE, CUSTOMER_UPDATE, CUSTOMER_LINKED, EMAIL_SENT`. `data` jsonb holds `{from, to}` for status and assignment changes. `visibleToCustomer` rows show on `/account`. Cascade-deleted with the lead.

LeadEventType also has `DETAILS_UPDATED` (contact details changed; `data.fields`) and `TRACKING_LINK_SENT` (`data.to`).

### Customer, CustomerSession, OtpChallenge
- Customer: unique email, name, nationality (ISO2), optional E.164 phone, `emailVerifiedAt`, `lastLoginAt`, staff `notes`.
- CustomerSession: `tokenHash` (SHA-256 of the cookie token), `expiresAt`.
- OtpChallenge: email, purpose `SIGNUP | SIGNIN`, `codeHash` (scrypt), `attempts`, `expiresAt`, `consumedAt`, and the pending signup's name, nationality and `leadId`.

### Employee
Work `email` (unique sign-in), personal email, phone, title, `status ACTIVE | LEFT`, joined/left dates, department, team, manager, `portalAccess`, `roleId`, `extraPermissions text[]`, `passwordHash` (scrypt), `mustChangePassword`, `mailboxAddress` (unique), `lastLoginAt`.

### Department, Team, Role, StaffSession
- Department: unique name, optional head.
- Team: name unique within a department, optional team lead.
- Role: unique `key`, name, `permissions text[]` (keys from `packages/core/src/permissions.ts`), `system` flag.
- StaffSession: like CustomerSession plus IP and user agent.

### TourPackage
slug (unique), title, summary, markdown `body`, `destinations text[]` (display names), `countryCodes text[]`, category, nights, days, `priceFrom` (AED per person, null means "Ask for a quote"), currency, priceNote, heroImage, heroBlur (data URL), gallery, inclusions, exclusions, `itinerary` jsonb `[{day, title, detail}]`, featured, sortOrder, status `DRAFT | PUBLISHED | ARCHIVED`, `isSample`, publishedAt.

### CareerPosting, JobApplication
- Posting: slug, title, department, location, employmentType, workMode, summary, markdown body, status `DRAFT | OPEN | CLOSED`, publishedAt, closesAt.
- Application: name, email, phone, `cvPath` (under `UPLOAD_DIR/cv`), cover note, status `NEW | REVIEWING | SHORTLISTED | REJECTED | HIRED`, notes.

### webmail_settings (snake_case for the PHP plugin)
| Column | Notes |
|---|---|
| username | `*` for the organisation row, otherwise a mailbox address |
| settings | jsonb of Roundcube option names (`WEBMAIL_KEYS`) |
| locked_keys | text[]; organisation row only, become `dont_override` |
| signature_template | HTML with `{name} {title} {phone}`; organisation row |
| identity_name, identity_signature | Per mailbox |
| updated_by_id, updated_at | `updated_at` also tells the plugin when to re-apply per-mailbox values |

### Message, MessageAttachment
- `Message`: one message in a conversation. `leadId` set means the enquiry's thread; only `customerId` set means the customer's profile thread. `author` is `CUSTOMER` or `STAFF` (`staffId` for staff), `body` may be empty when files are attached, and `readByStaffAt` / `readByCustomerAt` drive unread counts. Cascades with the lead or customer.
- `MessageAttachment`: `fileName`, `mime`, `size` and `storagePath` (relative to `UPLOAD_DIR`). Cascades with the message.

### PushSubscription
One row per device a customer turned notifications on for: `endpoint` (unique), `p256dh`, `auth`, `userAgent`. Rows the push service reports as gone (404/410) are deleted on the next send.

### System tables
- AuditLog: actor, action (e.g. `lead.deleted`), entity, entityId, summary, data, IP.
- RateLimit: hashed key, count, `resetAt` (fixed window).
- Setting: key/value JSON (`leads.alertEmail`, `leads.roundRobin`, `leads.roundRobinCursor`, `leads.notifyCustomerOnStatus`).
- Counter: atomic counters, bumped with `INSERT … ON CONFLICT DO UPDATE … RETURNING`.

## iRedMail tables the portal writes

From `packages/mail/sql/iredmail-vmail-fixture.sql` (also used as the local fixture):

| Action | Rows |
|---|---|
| Create mailbox | `mailbox` (SSHA512 password, maildir `domain/a/b/c/user-YYYY.MM.DD.HH.MM.SS/`, quota MB) + `forwardings` self row (`is_forwarding = 1`) |
| Extra address | `forwardings` row (`address` = alias, `forwarding` = mailbox, `is_alias = 1`) |
| Disable | `mailbox.active = 0` and matching `forwardings.active = 0` |
| Delete | Remove mailbox, forwardings, used_quota rows; insert `deleted_mailboxes` with the full maildir and a delete date 30 days out |
