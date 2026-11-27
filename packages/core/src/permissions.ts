// Staff permissions. Roles are rows in the database holding a list of these
// keys, so a superadmin can add a role without a deploy. The seeded system
// roles below are the defaults; the server checks keys, never role names.

export const PERMISSIONS = [
  { key: "dashboard.view", group: "Overview", label: "See the overview dashboard" },

  { key: "leads.view.all", group: "Leads", label: "See every lead" },
  { key: "leads.view.team", group: "Leads", label: "See their team's leads" },
  { key: "leads.view.own", group: "Leads", label: "See leads assigned to them" },
  { key: "leads.edit", group: "Leads", label: "Change status, add notes and updates" },
  { key: "leads.assign", group: "Leads", label: "Assign leads to people" },
  { key: "leads.export", group: "Leads", label: "Export leads to CSV" },
  { key: "leads.delete", group: "Leads", label: "Delete leads" },

  { key: "customers.view", group: "Customers", label: "See customers (within their lead scope)" },
  { key: "customers.edit", group: "Customers", label: "Edit customer details" },

  { key: "packages.manage", group: "Website", label: "Add, edit and remove tour packages" },
  { key: "careers.manage", group: "Website", label: "Post jobs and review applications" },

  { key: "people.manage", group: "People", label: "Add and remove employees" },
  { key: "departments.manage", group: "People", label: "Manage departments and teams" },

  { key: "mail.manage", group: "Mail", label: "Create, change and remove mailboxes" },
  { key: "webmail.settings", group: "Mail", label: "Change webmail settings" },

  { key: "roles.manage", group: "Admin", label: "Manage roles and permissions" },
  { key: "audit.view", group: "Admin", label: "See the audit log" },
  { key: "settings.manage", group: "Admin", label: "Change portal settings" },
] as const;

export type Permission = (typeof PERMISSIONS)[number]["key"];
export const ALL_PERMISSIONS = PERMISSIONS.map((p) => p.key) as Permission[];

export type SystemRole = {
  key: string;
  name: string;
  description: string;
  permissions: Permission[];
};

export const SYSTEM_ROLES: SystemRole[] = [
  {
    key: "superadmin",
    name: "Superadmin",
    description: "Everything, including roles and other superadmins.",
    permissions: ALL_PERMISSIONS,
  },
  {
    key: "admin",
    name: "Admin",
    description: "Runs the portal day to day: leads, website, people and mail.",
    permissions: ALL_PERMISSIONS.filter((p) => p !== "roles.manage"),
  },
  {
    key: "sales_head",
    name: "Sales head",
    description: "All leads and customers, assignment and export.",
    permissions: [
      "dashboard.view", "leads.view.all", "leads.edit", "leads.assign", "leads.export",
      "customers.view", "customers.edit",
    ],
  },
  {
    key: "team_lead",
    name: "Team lead",
    description: "Their team's leads and customers, and assignment within the team.",
    permissions: ["dashboard.view", "leads.view.team", "leads.edit", "leads.assign", "customers.view", "customers.edit"],
  },
  {
    key: "sales",
    name: "Sales",
    description: "Leads assigned to them and those customers.",
    permissions: ["dashboard.view", "leads.view.own", "leads.edit", "customers.view"],
  },
  {
    key: "operations",
    name: "Operations",
    description: "Processes visas and bookings for leads assigned to them.",
    permissions: ["dashboard.view", "leads.view.own", "leads.edit", "customers.view"],
  },
  {
    key: "hr",
    name: "HR",
    description: "People, departments and careers.",
    permissions: ["dashboard.view", "people.manage", "departments.manage", "careers.manage"],
  },
  {
    key: "marketing",
    name: "Marketing",
    description: "Tour packages on the website.",
    permissions: ["dashboard.view", "packages.manage"],
  },
];

export type LeadScope = "all" | "team" | "own" | "none";

export function leadScope(perms: ReadonlySet<string>): LeadScope {
  if (perms.has("leads.view.all")) return "all";
  if (perms.has("leads.view.team")) return "team";
  if (perms.has("leads.view.own")) return "own";
  return "none";
}

export function can(perms: ReadonlySet<string>, p: Permission): boolean {
  return perms.has(p);
}

export function canAny(perms: ReadonlySet<string>, ps: Permission[]): boolean {
  return ps.some((p) => perms.has(p));
}
