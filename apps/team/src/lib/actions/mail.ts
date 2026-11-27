"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma, audit, type Prisma } from "@vizamore/db";
import { DEFAULT_SIGNATURE_TEMPLATE, WEBMAIL_KEYS, generatePassword, renderSignature, webmailSettingsSchema } from "@vizamore/core";
import {
  MailboxError,
  addMailboxAlias,
  createMailbox,
  deleteMailbox,
  mailDomain,
  removeMailboxAlias,
  setMailboxPassword,
  updateMailbox,
} from "@vizamore/mail/iredmail";
import { Forbidden, actionUser, requestMeta } from "@/lib/auth";

type R = { ok: true; message: string; password?: string; address?: string } | { ok: false; message: string; field?: string };

async function guard(fn: () => Promise<R>): Promise<R> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    if (e instanceof MailboxError) return { ok: false, message: e.message, field: e.field };
    if (e instanceof z.ZodError) return { ok: false, message: e.issues[0]?.message ?? "Check the form." };
    console.error("[mail]", e);
    return { ok: false, message: "The mail server didn't accept that. Check the server logs." };
  }
}

async function log(actorId: string, action: string, entityId: string, summary: string) {
  const { ip } = await requestMeta();
  await audit(prisma, { actorId, action, entity: "mailbox", entityId, summary, ip });
}

/** Identity Roundcube applies at sign-in, built from the employee record and the org template. */
async function identityFor(address: string, fallbackName: string) {
  const org = await prisma.webmailSetting.findUnique({ where: { username: "*" } });
  const emp = await prisma.employee.findFirst({ where: { mailboxAddress: address } });
  const name = emp?.name ?? fallbackName;
  return {
    identityName: name,
    identitySignature: renderSignature(org?.signatureTemplate ?? DEFAULT_SIGNATURE_TEMPLATE, { name, title: emp?.title, phone: emp?.phone }),
  };
}

export async function createMailboxAction(input: { local: string; name: string; quotaMB: number; employeeId?: string | null }): Promise<R> {
  return guard(async () => {
    const user = await actionUser("mail.manage");
    const password = generatePassword();
    const address = await createMailbox({ local: input.local, name: input.name, password, quotaMB: Number(input.quotaMB) || undefined });
    if (input.employeeId) {
      await prisma.employee.update({ where: { id: input.employeeId }, data: { mailboxAddress: address } });
    }
    const identity = await identityFor(address, input.name);
    await prisma.webmailSetting.upsert({ where: { username: address }, create: { username: address, ...identity, updatedById: user.id }, update: identity });
    await log(user.id, "mailbox.created", address, `Created mailbox ${address}`);
    revalidatePath("/mail");
    return { ok: true, message: `${address} is ready.`, password, address };
  });
}

export async function updateMailboxAction(address: string, patch: { name?: string; quotaMB?: number; active?: boolean }): Promise<R> {
  return guard(async () => {
    const user = await actionUser("mail.manage");
    await updateMailbox(address, patch);
    await log(user.id, "mailbox.updated", address, `Updated mailbox ${address}${patch.active === false ? " (disabled)" : patch.active ? " (enabled)" : ""}`);
    revalidatePath(`/mail/${encodeURIComponent(address)}`);
    revalidatePath("/mail");
    return { ok: true, message: patch.active === false ? "Mailbox disabled. They can't sign in or receive mail." : "Saved." };
  });
}

export async function resetMailboxPasswordAction(address: string): Promise<R> {
  return guard(async () => {
    const user = await actionUser("mail.manage");
    const password = generatePassword();
    await setMailboxPassword(address, password);
    await log(user.id, "mailbox.password_reset", address, `Reset the password for ${address}`);
    return { ok: true, message: "Password reset. Give it to them in person or by phone.", password };
  });
}

export async function addAliasAction(address: string, local: string): Promise<R> {
  return guard(async () => {
    const user = await actionUser("mail.manage");
    const alias = await addMailboxAlias(address, local);
    await log(user.id, "mailbox.alias_added", address, `Added ${alias} to ${address}`);
    revalidatePath(`/mail/${encodeURIComponent(address)}`);
    return { ok: true, message: `${alias} now delivers here.` };
  });
}

export async function removeAliasAction(address: string, alias: string): Promise<R> {
  return guard(async () => {
    const user = await actionUser("mail.manage");
    await removeMailboxAlias(address, alias);
    await log(user.id, "mailbox.alias_removed", address, `Removed ${alias} from ${address}`);
    revalidatePath(`/mail/${encodeURIComponent(address)}`);
    return { ok: true, message: `${alias} removed.` };
  });
}

export async function deleteMailboxAction(address: string, typed: string): Promise<R> {
  return guard(async () => {
    const user = await actionUser("mail.manage");
    if (typed.trim().toLowerCase() !== address.toLowerCase()) return { ok: false, message: "Type the full address to confirm." };
    await deleteMailbox(address, { admin: user.email, keepDays: 30 });
    await prisma.employee.updateMany({ where: { mailboxAddress: address }, data: { mailboxAddress: null } });
    await prisma.webmailSetting.deleteMany({ where: { username: address } });
    await log(user.id, "mailbox.deleted", address, `Deleted mailbox ${address} (mail kept 30 days)`);
    revalidatePath("/mail");
    return { ok: true, message: `${address} removed. Its mail is kept on the server for 30 days.` };
  });
}

// ---------------------------------------------------------------- Roundcube settings

const orgSchema = z.object({
  settings: webmailSettingsSchema,
  lockedKeys: z.array(z.enum(WEBMAIL_KEYS)),
  signatureTemplate: z.string().max(4000),
});

export async function saveOrgWebmail(input: unknown): Promise<R> {
  return guard(async () => {
    const user = await actionUser("webmail.settings");
    const d = orgSchema.parse(input);
    await prisma.webmailSetting.upsert({
      where: { username: "*" },
      create: { username: "*", settings: d.settings as Prisma.InputJsonValue, lockedKeys: d.lockedKeys, signatureTemplate: d.signatureTemplate, updatedById: user.id },
      update: { settings: d.settings as Prisma.InputJsonValue, lockedKeys: d.lockedKeys, signatureTemplate: d.signatureTemplate, updatedById: user.id },
    });
    await log(user.id, "webmail.org_updated", "*", `Updated organisation webmail settings (${d.lockedKeys.length} locked)`);
    revalidatePath("/mail/settings");
    return { ok: true, message: "Saved. Everyone gets these at their next sign-in to webmail." };
  });
}

const userSchema = z.object({
  settings: webmailSettingsSchema,
  identityName: z.string().trim().max(120),
  identitySignature: z.string().max(4000),
});

export async function saveUserWebmail(address: string, input: unknown): Promise<R> {
  return guard(async () => {
    const user = await actionUser("webmail.settings");
    if (!address.endsWith("@" + mailDomain())) return { ok: false, message: "Unknown mailbox." };
    const d = userSchema.parse(input);
    const org = await prisma.webmailSetting.findUnique({ where: { username: "*" } });
    // Locked keys belong to the organisation; a per-person value would be ignored anyway.
    const settings = Object.fromEntries(Object.entries(d.settings).filter(([k]) => !(org?.lockedKeys ?? []).includes(k)));
    await prisma.webmailSetting.upsert({
      where: { username: address },
      create: { username: address, settings, identityName: d.identityName || null, identitySignature: d.identitySignature || null, updatedById: user.id },
      update: { settings, identityName: d.identityName || null, identitySignature: d.identitySignature || null, updatedById: user.id },
    });
    await log(user.id, "webmail.user_updated", address, `Updated webmail settings for ${address}`);
    revalidatePath(`/mail/${encodeURIComponent(address)}`);
    return { ok: true, message: "Saved. Applied at their next sign-in to webmail." };
  });
}

/** Re-render every staff signature from the organisation template. */
export async function applySignaturesToAll(): Promise<R> {
  return guard(async () => {
    const user = await actionUser("webmail.settings");
    const people = await prisma.employee.findMany({ where: { mailboxAddress: { not: null } } });
    for (const p of people) {
      const identity = await identityFor(p.mailboxAddress!, p.name);
      await prisma.webmailSetting.upsert({ where: { username: p.mailboxAddress! }, create: { username: p.mailboxAddress!, ...identity }, update: identity });
    }
    await log(user.id, "webmail.signatures_applied", "*", `Regenerated ${people.length} signatures`);
    return { ok: true, message: `${people.length} signatures updated.` };
  });
}
