"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma, audit } from "@vizamore/db";
import { createStaffSession, endAllStaffSessions, endStaffSession, hashPassword, rateLimit, resetRateLimit, verifyPassword } from "@vizamore/auth";
import { staffPasswordError } from "@vizamore/core/mailbox";
import { clearStaffCookie, currentStaff, requestMeta, setStaffCookie, staffToken } from "@/lib/auth";

export type LoginResult = { ok: true } | { ok: false; message: string };

export async function login(input: { email: string; password: string; next?: string }): Promise<LoginResult> {
  const email = String(input.email ?? "").trim().toLowerCase();
  const password = String(input.password ?? "");
  const { ip, userAgent } = await requestMeta();
  // 8 attempts per 15 minutes per IP and per email (MechBridge rule).
  const byIp = await rateLimit(`staff-login:ip:${ip}`, 8, 900);
  const byEmail = await rateLimit(`staff-login:email:${email}`, 8, 900);
  if (!byIp.ok || !byEmail.ok) {
    return { ok: false, message: `Too many attempts. Try again in ${Math.ceil(Math.max(byIp.retryAfter, byEmail.retryAfter) / 60)} minutes.` };
  }
  const e = await prisma.employee.findUnique({ where: { email } });
  const valid = await verifyPassword(password, e?.passwordHash);
  if (!e || !valid || !e.portalAccess || e.status !== "ACTIVE") {
    await audit(prisma, { action: "login.failed", entity: "employee", entityId: e?.id, summary: `Failed sign-in for ${email}`, ip });
    return { ok: false, message: "That email and password don't match an active portal account." };
  }
  await resetRateLimit(`staff-login:email:${email}`);
  const session = await createStaffSession(e.id, { ip, userAgent });
  await setStaffCookie(session.token, session.expiresAt);
  await audit(prisma, { actorId: e.id, action: "login", entity: "employee", entityId: e.id, summary: `${e.name} signed in`, ip });
  return { ok: true };
}

export async function logout() {
  const token = await clearStaffCookie();
  await endStaffSession(token);
  redirect("/login");
}

const pwSchema = z.object({ current: z.string().max(200), next: z.string().max(200), confirm: z.string().max(200) });

export async function changeOwnPassword(input: unknown): Promise<{ ok: true } | { ok: false; errors: Record<string, string> }> {
  const user = await currentStaff();
  if (!user) return { ok: false, errors: { form: "Your session has ended. Sign in again." } };
  const parsed = pwSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: { form: "Fill in every field." } };
  const { current, next, confirm } = parsed.data;
  const e = await prisma.employee.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await verifyPassword(current, e.passwordHash))) return { ok: false, errors: { current: "That isn't your current password." } };
  const err = staffPasswordError(next);
  if (err) return { ok: false, errors: { next: err } };
  if (next === current) return { ok: false, errors: { next: "Choose a password you haven't used here." } };
  if (next !== confirm) return { ok: false, errors: { confirm: "The two new passwords don't match." } };
  await prisma.employee.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(next), mustChangePassword: false, passwordChangedAt: new Date() },
  });
  // Other devices are signed out; this one stays signed in.
  await endAllStaffSessions(user.id, await staffToken());
  const { ip } = await requestMeta();
  await audit(prisma, { actorId: user.id, action: "password.changed", entity: "employee", entityId: user.id, summary: `${user.name} changed their password`, ip });
  return { ok: true };
}
