import { prisma } from "@vizamore/db";
import { ALL_PERMISSIONS, type Permission } from "@vizamore/core/permissions";
import { randomToken, sha256 } from "./crypto";

export const CUSTOMER_COOKIE = "vz_session";
export const STAFF_COOKIE = "vz_staff";
export const CUSTOMER_SESSION_DAYS = 30;
export const STAFF_SESSION_HOURS = 12;

// ---------------------------------------------------------------- customers

export async function createCustomerSession(customerId: string, userAgent?: string | null) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + CUSTOMER_SESSION_DAYS * 86_400_000);
  await prisma.customerSession.create({
    data: { tokenHash: sha256(token), customerId, expiresAt, userAgent: userAgent?.slice(0, 300) ?? null },
  });
  await prisma.customer.update({ where: { id: customerId }, data: { lastLoginAt: new Date() } });
  return { token, expiresAt };
}

export async function getCustomerBySession(token: string | undefined) {
  if (!token) return null;
  const s = await prisma.customerSession.findUnique({ where: { tokenHash: sha256(token) }, include: { customer: true } });
  if (!s || s.expiresAt < new Date()) return null;
  return s.customer;
}

export async function endCustomerSession(token: string | undefined) {
  if (!token) return;
  await prisma.customerSession.deleteMany({ where: { tokenHash: sha256(token) } });
}

// ---------------------------------------------------------------- staff

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  title: string | null;
  roleKey: string | null;
  roleName: string | null;
  teamId: string | null;
  departmentId: string | null;
  mustChangePassword: boolean;
  mailboxAddress: string | null;
  perms: Set<Permission>;
};

export async function createStaffSession(employeeId: string, meta: { ip?: string | null; userAgent?: string | null }) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + STAFF_SESSION_HOURS * 3600_000);
  await prisma.staffSession.create({
    data: {
      tokenHash: sha256(token),
      employeeId,
      expiresAt,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent?.slice(0, 300) ?? null,
    },
  });
  await prisma.employee.update({ where: { id: employeeId }, data: { lastLoginAt: new Date() } });
  return { token, expiresAt };
}

export async function getStaffBySession(token: string | undefined): Promise<StaffUser | null> {
  if (!token) return null;
  const s = await prisma.staffSession.findUnique({
    where: { tokenHash: sha256(token) },
    include: { employee: { include: { role: true } } },
  });
  if (!s || s.expiresAt < new Date()) return null;
  const e = s.employee;
  if (!e.portalAccess || e.status !== "ACTIVE") return null;
  const known = new Set<string>(ALL_PERMISSIONS);
  const perms = new Set<Permission>(
    [...(e.role?.permissions ?? []), ...e.extraPermissions].filter((p): p is Permission => known.has(p)),
  );
  return {
    id: e.id,
    name: e.name,
    email: e.email,
    title: e.title,
    roleKey: e.role?.key ?? null,
    roleName: e.role?.name ?? null,
    teamId: e.teamId,
    departmentId: e.departmentId,
    mustChangePassword: e.mustChangePassword,
    mailboxAddress: e.mailboxAddress,
    perms,
  };
}

export async function endStaffSession(token: string | undefined) {
  if (!token) return;
  await prisma.staffSession.deleteMany({ where: { tokenHash: sha256(token) } });
}

/** Signs a person out everywhere (password change, removal, role change). */
export async function endAllStaffSessions(employeeId: string, exceptToken?: string) {
  await prisma.staffSession.deleteMany({
    where: { employeeId, ...(exceptToken ? { NOT: { tokenHash: sha256(exceptToken) } } : {}) },
  });
}
