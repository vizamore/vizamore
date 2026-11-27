"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma, audit, setSetting } from "@vizamore/db";
import { ALL_PERMISSIONS, slugify } from "@vizamore/core";
import { endAllStaffSessions } from "@vizamore/auth";
import { Forbidden, actionUser, requestMeta } from "@/lib/auth";

type R = { ok: boolean; message: string };
const KNOWN = new Set<string>(ALL_PERMISSIONS);

async function wrap(fn: () => Promise<R>): Promise<R> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    if (e instanceof z.ZodError) return { ok: false, message: e.issues[0]?.message ?? "Check the form." };
    throw e;
  }
}

export async function saveRolePermissions(roleId: string, permissions: string[]): Promise<R> {
  return wrap(async () => {
    const user = await actionUser("roles.manage");
    const role = await prisma.role.findUnique({ where: { id: roleId } });
    if (!role) return { ok: false, message: "That role no longer exists." };
    if (role.key === "superadmin") return { ok: false, message: "Superadmin always has every permission." };
    const perms = Array.from(new Set(permissions.filter((p) => KNOWN.has(p))));
    await prisma.role.update({ where: { id: roleId }, data: { permissions: perms } });
    // People holding the role pick up the change on their next request; sessions stay.
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: "role.updated", entity: "role", entityId: roleId, summary: `Changed permissions for ${role.name} (${perms.length})`, data: { permissions: perms }, ip });
    revalidatePath("/settings/roles");
    return { ok: true, message: `${role.name} saved.` };
  });
}

export async function createRole(input: { name: string; description?: string; copyFrom?: string }): Promise<R> {
  return wrap(async () => {
    const user = await actionUser("roles.manage");
    const name = z.string().trim().min(2, "Name the role.").max(40).parse(input.name);
    const key = slugify(name).replace(/-/g, "_");
    if (await prisma.role.findUnique({ where: { key } })) return { ok: false, message: "A role with that name exists." };
    const base = input.copyFrom ? await prisma.role.findUnique({ where: { id: input.copyFrom } }) : null;
    const perms = (base?.permissions ?? ["dashboard.view"]).filter((p) => base?.key !== "superadmin" || p !== "roles.manage");
    const role = await prisma.role.create({ data: { key, name, description: input.description?.slice(0, 200) || null, permissions: perms, system: false } });
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: "role.created", entity: "role", entityId: role.id, summary: `Created role ${name}`, ip });
    revalidatePath("/settings/roles");
    return { ok: true, message: `${name} created.` };
  });
}

export async function deleteRole(roleId: string): Promise<R> {
  return wrap(async () => {
    const user = await actionUser("roles.manage");
    const role = await prisma.role.findUnique({ where: { id: roleId }, include: { _count: { select: { employees: true } } } });
    if (!role) return { ok: false, message: "Already removed." };
    if (role.system) return { ok: false, message: "Built-in roles can't be deleted." };
    if (role._count.employees) return { ok: false, message: `Move its ${role._count.employees} people to another role first.` };
    await prisma.role.delete({ where: { id: roleId } });
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: "role.deleted", entity: "role", entityId: roleId, summary: `Deleted role ${role.name}`, ip });
    revalidatePath("/settings/roles");
    return { ok: true, message: `${role.name} deleted.` };
  });
}

const settingsSchema = z.object({
  alertEmail: z.string().trim().toLowerCase().email("Enter a valid email, or leave it empty.").or(z.literal("")),
  roundRobin: z.boolean(),
  notifyCustomerOnStatus: z.boolean(),
});

export async function savePortalSettings(input: unknown): Promise<R> {
  return wrap(async () => {
    const user = await actionUser("settings.manage");
    const d = settingsSchema.parse(input);
    await setSetting(prisma, "leads.alertEmail", d.alertEmail);
    await setSetting(prisma, "leads.roundRobin", d.roundRobin);
    await setSetting(prisma, "leads.notifyCustomerOnStatus", d.notifyCustomerOnStatus);
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: "settings.updated", entity: "settings", summary: "Changed portal settings", data: d, ip });
    revalidatePath("/settings");
    return { ok: true, message: "Settings saved." };
  });
}

/** Sign someone out of the portal everywhere (lost laptop, role change). */
export async function signOutEverywhere(employeeId: string): Promise<R> {
  return wrap(async () => {
    const user = await actionUser("people.manage");
    await endAllStaffSessions(employeeId);
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: "sessions.revoked", entity: "employee", entityId: employeeId, summary: "Signed out of every device", ip });
    return { ok: true, message: "Signed out everywhere." };
  });
}
