import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { prisma, type Prisma } from "@vizamore/db";
import { STAFF_COOKIE, STAFF_SESSION_HOURS, getStaffBySession, type StaffUser } from "@vizamore/auth/sessions";
import { leadScope, type Permission } from "@vizamore/core/permissions";

export type { StaffUser };

/** The signed-in staff member, or null. Cached per request. */
export const currentStaff = cache(async (): Promise<StaffUser | null> => {
  const jar = await cookies();
  return getStaffBySession(jar.get(STAFF_COOKIE)?.value);
});

/** Pages: redirect to sign-in when there's no session; first sign-in must set a password. */
export async function requireStaff(opts: { allowPasswordChange?: boolean } = {}): Promise<StaffUser> {
  const user = await currentStaff();
  if (!user) redirect("/login");
  if (user.mustChangePassword && !opts.allowPasswordChange) redirect("/account?first=1");
  return user;
}

/** Pages: 404 for people without the permission (the page doesn't exist for them). */
export async function requirePerm(...perms: Permission[]): Promise<StaffUser> {
  const user = await requireStaff();
  if (!perms.some((p) => user.perms.has(p))) notFound();
  return user;
}

export class Forbidden extends Error {}

/** Server actions: throw when the caller lacks the permission. */
export async function actionUser(...perms: Permission[]): Promise<StaffUser> {
  const user = await currentStaff();
  if (!user) throw new Forbidden("Your session has ended. Sign in again.");
  if (user.mustChangePassword) throw new Forbidden("Set a new password first.");
  if (perms.length && !perms.some((p) => user.perms.has(p))) throw new Forbidden("You don't have access to do that.");
  return user;
}

export async function setStaffCookie(token: string, expiresAt: Date) {
  const jar = await cookies();
  jar.set(STAFF_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    maxAge: STAFF_SESSION_HOURS * 3600,
  });
}

export async function clearStaffCookie() {
  const jar = await cookies();
  const token = jar.get(STAFF_COOKIE)?.value;
  jar.delete(STAFF_COOKIE);
  return token;
}

export async function staffToken() {
  return (await cookies()).get(STAFF_COOKIE)?.value;
}

export async function requestMeta() {
  const h = await headers();
  const ip =
    process.env.TRUST_PROXY === "1" ? (h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "local") : (h.get("x-real-ip") ?? "local");
  return { ip, userAgent: h.get("user-agent") };
}

/** Teams this person leads (plus their own team) for team-scoped views. */
export const teamIdsFor = cache(async (user: StaffUser): Promise<string[]> => {
  const led = await prisma.team.findMany({ where: { leadId: user.id }, select: { id: true } });
  return Array.from(new Set([...(user.teamId ? [user.teamId] : []), ...led.map((t) => t.id)]));
});

/** Prisma filter for the leads this person may see. */
export async function leadWhere(user: StaffUser): Promise<Prisma.LeadWhereInput> {
  switch (leadScope(user.perms)) {
    case "all":
      return {};
    case "team": {
      const teams = await teamIdsFor(user);
      return { OR: [{ teamId: { in: teams } }, { assignedTo: { teamId: { in: teams } } }, { assignedToId: user.id }] };
    }
    case "own":
      return { assignedToId: user.id };
    default:
      return { id: "__none__" };
  }
}

/** Prisma filter for customers this person may see (through their leads). */
export async function customerWhere(user: StaffUser): Promise<Prisma.CustomerWhereInput> {
  if (!user.perms.has("customers.view")) return { id: "__none__" };
  if (leadScope(user.perms) === "all") return {};
  return { leads: { some: await leadWhere(user) } };
}

/** People this person may assign leads to. */
export async function assignableStaff(user: StaffUser) {
  if (!user.perms.has("leads.assign")) return [];
  const base: Prisma.EmployeeWhereInput = { status: "ACTIVE", portalAccess: true, role: { permissions: { hasSome: ["leads.view.own", "leads.view.team", "leads.view.all"] } } };
  const where: Prisma.EmployeeWhereInput =
    leadScope(user.perms) === "all" ? base : { ...base, teamId: { in: await teamIdsFor(user) } };
  return prisma.employee.findMany({ where, select: { id: true, name: true, teamId: true, team: { select: { name: true } } }, orderBy: { name: "asc" } });
}
