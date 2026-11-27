"use server";

import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { z } from "zod";
import { prisma } from "@vizamore/db";
import { toE164 } from "@vizamore/core";
import { rateLimit } from "@vizamore/auth/ratelimit";
import { applicationAlertEmail, applicationReceivedEmail, sendMail, uploadDir } from "@vizamore/mail";
import { clientIp } from "@/lib/session";

const MAX_BYTES = 5 * 1024 * 1024;

const schema = z.object({
  postingId: z.string().min(5).max(40),
  name: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(200),
  phoneCountry: z.string().length(2).default("AE"),
  phone: z.string().trim().max(24).optional(),
  coverNote: z.string().trim().max(3000).optional(),
});

export type ApplyResult = { ok: true } | { ok: false; errors?: Record<string, string>; message?: string };

export async function applyForJob(form: FormData): Promise<ApplyResult> {
  const ip = await clientIp();
  const limit = await rateLimit(`apply:ip:${ip}`, 5, 3600);
  if (!limit.ok) return { ok: false, message: "Too many applications from this connection. Try again later." };
  if (form.get("website")) return { ok: true };

  const parsed = schema.safeParse(Object.fromEntries(Array.from(form.entries()).filter(([, v]) => typeof v === "string")));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { ok: false, errors };
  }
  const posting = await prisma.careerPosting.findFirst({ where: { id: parsed.data.postingId, status: "OPEN" } });
  if (!posting) return { ok: false, message: "This role is no longer open." };

  const file = form.get("cv");
  if (!(file instanceof File) || file.size === 0) return { ok: false, errors: { cv: "Attach your CV as a PDF." } };
  if (file.size > MAX_BYTES) return { ok: false, errors: { cv: "The CV must be 5 MB or smaller." } };
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.subarray(0, 5).toString("latin1") !== "%PDF-") return { ok: false, errors: { cv: "That file isn't a PDF. Save your CV as PDF and try again." } };

  let phoneE164: string | null = null;
  if (parsed.data.phone) {
    phoneE164 = toE164({ country: parsed.data.phoneCountry, number: parsed.data.phone });
    if (!phoneE164) return { ok: false, errors: { phone: "Check the phone number." } };
  }

  // CVs never live under a public path; the portal streams them to HR only.
  const dir = join(uploadDir(), "cv");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.pdf`;
  await writeFile(join(dir, name), buf, { mode: 0o640 });

  await prisma.jobApplication.create({
    data: {
      postingId: posting.id,
      name: parsed.data.name,
      email: parsed.data.email,
      phoneE164,
      cvPath: `cv/${name}`,
      coverNote: parsed.data.coverNote || null,
    },
  });

  const teamUrl = (process.env.NEXT_PUBLIC_TEAM_URL || "https://team.vizamore.com").replace(/\/$/, "");
  const careers = process.env.CAREERS_ALERT_EMAIL || "careers@vizamore.com";
  sendMail({ to: parsed.data.email, ...applicationReceivedEmail({ name: parsed.data.name, title: posting.title }), tag: "application" }).catch(() => {});
  sendMail({ to: careers, ...applicationAlertEmail({ name: parsed.data.name, email: parsed.data.email, title: posting.title, url: `${teamUrl}/careers/${posting.id}` }), tag: "application-alert" }).catch(() => {});
  return { ok: true };
}
