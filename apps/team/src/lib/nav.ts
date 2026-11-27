import type { Permission } from "@vizamore/core/permissions";

export type NavItem = { href: string; label: string; icon: string; perms?: Permission[] };
export type NavGroup = { label?: string; items: NavItem[] };

/** Portal navigation. Items show only when the person holds one of `perms`. */
export const NAV: NavGroup[] = [
  {
    items: [
      { href: "/", label: "Overview", icon: "home", perms: ["dashboard.view"] },
      { href: "/leads", label: "Leads", icon: "inbox", perms: ["leads.view.all", "leads.view.team", "leads.view.own"] },
      { href: "/customers", label: "Customers", icon: "users", perms: ["customers.view"] },
    ],
  },
  {
    label: "Website",
    items: [
      { href: "/packages", label: "Tour packages", icon: "palm", perms: ["packages.manage"] },
      { href: "/careers", label: "Careers", icon: "briefcase", perms: ["careers.manage"] },
    ],
  },
  {
    label: "Company",
    items: [
      { href: "/people", label: "People", icon: "id", perms: ["people.manage", "departments.manage"] },
      { href: "/mail", label: "Mailboxes", icon: "mail", perms: ["mail.manage", "webmail.settings"] },
    ],
  },
  {
    label: "Admin",
    items: [
      { href: "/settings/roles", label: "Roles", icon: "shield", perms: ["roles.manage"] },
      { href: "/settings", label: "Portal settings", icon: "sliders", perms: ["settings.manage"] },
      { href: "/audit", label: "Audit log", icon: "list", perms: ["audit.view"] },
    ],
  },
];

export function navFor(perms: ReadonlySet<string>): NavGroup[] {
  return NAV.map((g) => ({ ...g, items: g.items.filter((i) => !i.perms || i.perms.some((p) => perms.has(p))) })).filter((g) => g.items.length);
}
