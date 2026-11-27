---
version: 1
slug: "apps-team-src-app-page-tsx"
primary_target: "apps/team/src/app/page.tsx"
related_targets: ["apps/team"]
---

Scope: staff portal team.vizamore.com (apps/team), every route. Visitor mode: Operate.
Audience: Vizamore staff (superadmin, admin, sales head, team lead, sales, operations, HR, marketing) working daily on desktop, sometimes on phones. Tasks: triage and work leads, update customers, publish tour packages, manage people, departments, careers, mailboxes and webmail settings, change own password.
Constraints: same brand world as the public site but quieter. Server-enforced RBAC; every list paged on the server; filters in the URL.

## Direction contract

THESIS: A quiet operations desk behind the same glass wall. Glass is reserved for the navigation layer (sidebar, top bar, sheets, dialogs); content sits on an opaque, legible surface. It refuses the generic KPI-card mosaic as a first screen.

OWN-WORLD: Snowy White content surface on a faint blob field visible only around the glass sidebar. Nunito UI at 16px minimum, Signika for refs, dates, counts and statuses (departures-board rows), sky-600 primary actions, coral used once per screen at most (never for errors). 12px cards, 20px sheets, pill buttons and chips.

STORY: Staff open the portal, see their own queue first (what needs a reply now), open a lead, change status, assign, write an internal note or a customer-visible update, and move on. Admins reach people, mail and settings from the same sidebar, filtered by role.

FIRST VIEWPORT: Glass sidebar left (logo, role-filtered sections), top bar with search and the signed-in person. Overview opens on "Your queue" (oldest unanswered leads, with ref, service, destination, age in Signika) beside a narrow column of scoped numbers and one leads-over-time chart.

FORM: Shares the public site's pinned world (seed key eb14a286). Departures-board status rows are the shared state vocabulary between staff and customers.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
