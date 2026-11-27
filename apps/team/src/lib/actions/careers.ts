"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma, audit } from "@vizamore/db";
import { slugify } from "@vizamore/core";
import { Forbidden, actionUser, requestMeta } from "@/lib/auth";

const schema = z.object({
  title: z.string().trim().min(3, "Give the role a title.").max(120),
  slug: z.string().trim().max(80).optional(),
  departmentId: z.string().max(40).nullable(),
  location: z.string().trim().min(2).max(80),
  employmentType: z.enum(["Full-time", "Part-time", "Contract", "Internship"]),
  workMode: z.enum(["On-site", "Hybrid", "Remote"]),
  summary: z.string().trim().min(10, "Write a one-line summary.").max(240),
  body: z.string().trim().min(20, "Describe the role.").max(12000),
  status: z.enum(["DRAFT", "OPEN", "CLOSED"]),
  closesAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")).optional(),
});

export type PostingInput = z.input<typeof schema>;
type R = { ok: true; id: string; message: string } | { ok: false; message: string; errors?: Record<string, string> };

export async function savePosting(id: string | null, input: PostingInput): Promise<R> {
  try {
    const user = await actionUser("careers.manage");
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
      return { ok: false, message: "Check the highlighted fields.", errors };
    }
    const d = parsed.data;
    const slug = slugify(d.slug || d.title);
    const clash = await prisma.careerPosting.findFirst({ where: { slug, ...(id ? { NOT: { id } } : {}) } });
    if (clash) return { ok: false, message: "Another posting uses that web address.", errors: { slug: "Already taken." } };
    const existing = id ? await prisma.careerPosting.findUnique({ where: { id } }) : null;
    const data = {
      slug,
      title: d.title,
      departmentId: d.departmentId || null,
      location: d.location,
      employmentType: d.employmentType,
      workMode: d.workMode,
      summary: d.summary,
      body: d.body,
      status: d.status,
      closesAt: d.closesAt ? new Date(`${d.closesAt}T23:59:59+04:00`) : null,
      publishedAt: d.status === "OPEN" ? (existing?.publishedAt ?? new Date()) : (existing?.publishedAt ?? null),
    };
    const saved = id ? await prisma.careerPosting.update({ where: { id }, data }) : await prisma.careerPosting.create({ data });
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: id ? "posting.updated" : "posting.created", entity: "posting", entityId: saved.id, summary: `${id ? "Updated" : "Created"} job posting "${saved.title}" (${saved.status.toLowerCase()})`, ip });
    revalidatePath("/careers");
    return { ok: true, id: saved.id, message: d.status === "OPEN" ? "Saved. It's live on the careers page." : "Saved." };
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    throw e;
  }
}

export async function deletePosting(id: string): Promise<{ ok: boolean; message: string }> {
  try {
    const user = await actionUser("careers.manage");
    const p = await prisma.careerPosting.findUnique({ where: { id }, include: { _count: { select: { applications: true } } } });
    if (!p) return { ok: false, message: "Already removed." };
    if (p._count.applications) {
      await prisma.careerPosting.update({ where: { id }, data: { status: "CLOSED" } });
      return { ok: true, message: "It has applications, so it was closed instead of deleted." };
    }
    await prisma.careerPosting.delete({ where: { id } });
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: "posting.deleted", entity: "posting", entityId: id, summary: `Deleted job posting "${p.title}"`, ip });
    revalidatePath("/careers");
    return { ok: true, message: "Posting deleted." };
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    throw e;
  }
}

export async function setApplicationStatus(id: string, status: string, notes?: string): Promise<{ ok: boolean; message: string }> {
  try {
    const user = await actionUser("careers.manage");
    const s = z.enum(["NEW", "REVIEWING", "SHORTLISTED", "REJECTED", "HIRED"]).parse(status);
    const a = await prisma.jobApplication.update({ where: { id }, data: { status: s, ...(notes !== undefined ? { notes: notes.slice(0, 4000) } : {}) } });
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: "application.updated", entity: "application", entityId: id, summary: `Application from ${a.name} set to ${s.toLowerCase()}`, ip });
    revalidatePath(`/careers/${a.postingId}`);
    return { ok: true, message: "Saved." };
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    throw e;
  }
}
