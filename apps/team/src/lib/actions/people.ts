"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma, audit } from "@vizamore/db";
import { DEFAULT_SIGNATURE_TEMPLATE, OPEN_STATUSES, generatePassword, renderSignature } from "@vizamore/core";
import { endAllStaffSessions, hashPassword } from "@vizamore/auth";
import { MailboxError, createMailbox, mailDomain, updateMailbox } from "@vizamore/mail/iredmail";
import { Forbidden, actionUser, requestMeta } from "@/lib/auth";

type R = { ok: true; message: string; id?: string; password?: string; mailboxPassword?: string } | { ok: false; message: string; errors?: Record<string, string> };

async function guard(fn: () => Promise<R>): Promise<R> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    if (e instanceof MailboxError) return { ok: false, message: `Saved, but the mailbox wasn't created: ${e.message}` };
    console.error("[people]", e);
    return { ok: false, message: "Something went wrong. Try again." };
  }
}

async function log(actorId: string, action: string, entity: string, entityId: string, summary: string) {
  const { ip } = await requestMeta();
  await audit(prisma, { actorId, action, entity, entityId, summary, ip });
}

const optId = z.string().max(40).nullable().optional().transform((v) => v || null);

const employeeSchema = z.object({
  name: z.string().trim().min(2, "Enter their full name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid work email."),
  personalEmail: z.string().trim().toLowerCase().email("Enter a valid email.").or(z.literal("")).optional(),
  phone: z.string().trim().max(40).optional(),
  title: z.string().trim().max(120).optional(),
  departmentId: optId,
  teamId: optId,
  managerId: optId,
  joinedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")).optional(),
  portalAccess: z.boolean(),
  roleId: optId,
  createMailbox: z.boolean().optional(),
});

async function isLastSuperadmin(employeeId: string) {
  const supers = await prisma.employee.findMany({ where: { status: "ACTIVE", portalAccess: true, role: { key: "superadmin" } }, select: { id: true } });
  return supers.length === 1 && supers[0]!.id === employeeId;
}

export async function saveEmployee(id: string | null, input: unknown): Promise<R> {
  return guard(async () => {
    const user = await actionUser("people.manage");
    const parsed = employeeSchema.safeParse(input);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
      return { ok: false, message: "Check the highlighted fields.", errors };
    }
    const d = parsed.data;
    const existing = id ? await prisma.employee.findUnique({ where: { id }, include: { role: true } }) : null;
    if (id && !existing) return { ok: false, message: "That person no longer exists." };
    const clash = await prisma.employee.findFirst({ where: { email: d.email, ...(id ? { NOT: { id } } : {}) } });
    if (clash) return { ok: false, message: "Someone already uses that work email.", errors: { email: "Already in use." } };

    const role = d.roleId ? await prisma.role.findUnique({ where: { id: d.roleId } }) : null;
    if (d.portalAccess && !role) return { ok: false, message: "Pick a role for portal access.", errors: { roleId: "Pick a role." } };
    // Only someone who manages roles can hand out (or take away) superadmin.
    const touchingSuper = role?.key === "superadmin" || existing?.role?.key === "superadmin";
    if (touchingSuper && role?.key !== existing?.role?.key && !user.perms.has("roles.manage")) {
      throw new Forbidden("Only a superadmin can grant or remove the superadmin role.");
    }
    if (existing && existing.role?.key === "superadmin" && (role?.key !== "superadmin" || !d.portalAccess) && (await isLastSuperadmin(existing.id))) {
      return { ok: false, message: "This is the last active superadmin. Make someone else superadmin first." };
    }
    if (d.teamId) {
      const team = await prisma.team.findUnique({ where: { id: d.teamId } });
      if (!team || (d.departmentId && team.departmentId !== d.departmentId)) return { ok: false, message: "That team isn't in the chosen department.", errors: { teamId: "Pick a team in this department." } };
    }

    let password: string | undefined;
    const data = {
      name: d.name,
      email: d.email,
      personalEmail: d.personalEmail || null,
      phone: d.phone || null,
      title: d.title || null,
      departmentId: d.departmentId,
      teamId: d.teamId,
      managerId: d.managerId === id ? null : d.managerId,
      joinedAt: d.joinedAt ? new Date(d.joinedAt) : null,
      portalAccess: d.portalAccess,
      roleId: d.portalAccess ? role!.id : null,
    };
    let saved;
    if (existing) {
      const needsPassword = d.portalAccess && !existing.passwordHash;
      if (needsPassword) password = generatePassword();
      saved = await prisma.employee.update({
        where: { id: existing.id },
        data: { ...data, ...(password ? { passwordHash: await hashPassword(password), mustChangePassword: true } : {}) },
      });
      if (!d.portalAccess || existing.roleId !== data.roleId) await endAllStaffSessions(existing.id);
    } else {
      if (d.portalAccess) password = generatePassword();
      saved = await prisma.employee.create({
        data: { ...data, ...(password ? { passwordHash: await hashPassword(password), mustChangePassword: true } : {}) },
      });
    }
    await log(user.id, existing ? "employee.updated" : "employee.created", "employee", saved.id, `${existing ? "Updated" : "Added"} ${saved.name}${role ? ` (${role.name})` : ""}`);

    let mailboxPassword: string | undefined;
    if (d.createMailbox && !saved.mailboxAddress) {
      if (!user.perms.has("mail.manage")) throw new Forbidden("Saved, but you can't create mailboxes.");
      const [local, domain] = d.email.split("@") as [string, string];
      if (domain !== mailDomain()) return { ok: false, message: `Saved. The work email isn't @${mailDomain()}, so no mailbox was created.` };
      mailboxPassword = generatePassword();
      const address = await createMailbox({ local, name: saved.name, password: mailboxPassword });
      await prisma.employee.update({ where: { id: saved.id }, data: { mailboxAddress: address } });
      const org = await prisma.webmailSetting.findUnique({ where: { username: "*" } });
      await prisma.webmailSetting.upsert({
        where: { username: address },
        create: { username: address, identityName: saved.name, identitySignature: renderSignature(org?.signatureTemplate ?? DEFAULT_SIGNATURE_TEMPLATE, { name: saved.name, title: saved.title, phone: saved.phone }) },
        update: {},
      });
      await log(user.id, "mailbox.created", "mailbox", address, `Created mailbox ${address} for ${saved.name}`);
    }

    revalidatePath("/people");
    return { ok: true, id: saved.id, message: existing ? "Saved." : `${saved.name} added.`, password, mailboxPassword };
  });
}

export async function resetStaffPassword(id: string): Promise<R> {
  return guard(async () => {
    const user = await actionUser("people.manage");
    const e = await prisma.employee.findUnique({ where: { id }, include: { role: true } });
    if (!e || !e.portalAccess) return { ok: false, message: "That person has no portal access." };
    if (e.role?.key === "superadmin" && !user.perms.has("roles.manage")) throw new Forbidden("Only a superadmin can reset a superadmin's password.");
    const password = generatePassword();
    await prisma.employee.update({ where: { id }, data: { passwordHash: await hashPassword(password), mustChangePassword: true } });
    await endAllStaffSessions(id);
    await log(user.id, "employee.password_reset", "employee", id, `Reset the portal password for ${e.name}`);
    return { ok: true, message: "Password reset. They'll choose a new one when they sign in.", password };
  });
}

export async function offboardEmployee(id: string, opts: { disableMailbox: boolean }): Promise<R> {
  return guard(async () => {
    const user = await actionUser("people.manage");
    if (id === user.id) return { ok: false, message: "You can't remove yourself." };
    const e = await prisma.employee.findUnique({ where: { id }, include: { role: true } });
    if (!e) return { ok: false, message: "That person no longer exists." };
    if (e.role?.key === "superadmin" && (await isLastSuperadmin(id))) return { ok: false, message: "This is the last active superadmin." };
    if (e.role?.key === "superadmin" && !user.perms.has("roles.manage")) throw new Forbidden("Only a superadmin can remove a superadmin.");
    const released = await prisma.lead.updateMany({ where: { assignedToId: id, status: { in: OPEN_STATUSES } }, data: { assignedToId: null } });
    await prisma.employee.update({ where: { id }, data: { status: "LEFT", leftAt: new Date(), portalAccess: false } });
    await endAllStaffSessions(id);
    await prisma.team.updateMany({ where: { leadId: id }, data: { leadId: null } });
    await prisma.department.updateMany({ where: { headId: id }, data: { headId: null } });
    if (opts.disableMailbox && e.mailboxAddress) {
      if (!user.perms.has("mail.manage")) throw new Forbidden("Marked as left, but you can't disable mailboxes.");
      await updateMailbox(e.mailboxAddress, { active: false });
    }
    await log(user.id, "employee.offboarded", "employee", id, `${e.name} marked as left; ${released.count} open leads returned to the queue`);
    revalidatePath("/people");
    return { ok: true, message: `${e.name} has left. ${released.count} open ${released.count === 1 ? "lead was" : "leads were"} returned to the queue.` };
  });
}

export async function deleteEmployee(id: string): Promise<R> {
  return guard(async () => {
    const user = await actionUser("people.manage");
    const e = await prisma.employee.findUnique({ where: { id } });
    if (!e) return { ok: false, message: "Already removed." };
    if (e.status !== "LEFT") return { ok: false, message: "Mark them as left first." };
    await prisma.employee.delete({ where: { id } });
    await log(user.id, "employee.deleted", "employee", id, `Deleted the record for ${e.name}`);
    revalidatePath("/people");
    return { ok: true, message: `${e.name}'s record was deleted. Their history now shows "System".` };
  });
}

// ---------------------------------------------------------------- departments and teams

const name = z.string().trim().min(2, "Use at least 2 characters.").max(60);

export async function saveDepartment(id: string | null, input: { name: string; headId?: string | null }): Promise<R> {
  return guard(async () => {
    const user = await actionUser("departments.manage");
    const n = name.parse(input.name);
    const clash = await prisma.department.findFirst({ where: { name: { equals: n, mode: "insensitive" }, ...(id ? { NOT: { id } } : {}) } });
    if (clash) return { ok: false, message: "A department with that name exists." };
    const d = id
      ? await prisma.department.update({ where: { id }, data: { name: n, headId: input.headId ?? null } })
      : await prisma.department.create({ data: { name: n, headId: input.headId ?? null } });
    await log(user.id, id ? "department.updated" : "department.created", "department", d.id, `${id ? "Updated" : "Created"} department ${n}`);
    revalidatePath("/people/departments");
    return { ok: true, message: "Saved." };
  });
}

export async function deleteDepartment(id: string): Promise<R> {
  return guard(async () => {
    const user = await actionUser("departments.manage");
    const d = await prisma.department.findUnique({ where: { id }, include: { _count: { select: { employees: true } } } });
    if (!d) return { ok: false, message: "Already removed." };
    if (d._count.employees) return { ok: false, message: `Move its ${d._count.employees} people to another department first.` };
    await prisma.department.delete({ where: { id } });
    await log(user.id, "department.deleted", "department", id, `Deleted department ${d.name}`);
    revalidatePath("/people/departments");
    return { ok: true, message: `${d.name} deleted.` };
  });
}

export async function saveTeam(id: string | null, input: { departmentId: string; name: string; leadId?: string | null }): Promise<R> {
  return guard(async () => {
    const user = await actionUser("departments.manage");
    const n = name.parse(input.name);
    const t = id
      ? await prisma.team.update({ where: { id }, data: { name: n, leadId: input.leadId ?? null } })
      : await prisma.team.create({ data: { name: n, departmentId: input.departmentId, leadId: input.leadId ?? null } });
    await log(user.id, id ? "team.updated" : "team.created", "team", t.id, `${id ? "Updated" : "Created"} team ${n}`);
    revalidatePath("/people/departments");
    return { ok: true, message: "Saved." };
  });
}

export async function deleteTeam(id: string): Promise<R> {
  return guard(async () => {
    const user = await actionUser("departments.manage");
    const t = await prisma.team.findUnique({ where: { id } });
    if (!t) return { ok: false, message: "Already removed." };
    await prisma.team.delete({ where: { id } });
    await log(user.id, "team.deleted", "team", id, `Deleted team ${t.name}; its members now have no team`);
    revalidatePath("/people/departments");
    return { ok: true, message: `${t.name} deleted. Its members are no longer in a team.` };
  });
}
