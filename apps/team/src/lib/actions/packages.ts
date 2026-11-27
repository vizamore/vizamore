"use server";

import { mkdir, readdir, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { z } from "zod";
import { prisma, audit, type Prisma } from "@vizamore/db";
import { COUNTRIES, slugify } from "@vizamore/core";
import { repoRoot, uploadDir } from "@vizamore/mail";
import { Forbidden, actionUser, requestMeta } from "@/lib/auth";

const CODES = new Set(COUNTRIES.map((c) => c.code));
const imagePath = z.string().max(300).regex(/^\/(images|uploads)\/[\w./-]+\.(jpe?g|png|webp|avif)$/i, "Pick an image from the library or upload one.");

const schema = z.object({
  title: z.string().trim().min(3, "Give the tour a title.").max(120),
  slug: z.string().trim().max(80).optional(),
  summary: z.string().trim().min(10, "Write a one or two sentence summary.").max(300),
  body: z.string().max(10000).default(""),
  destinations: z.array(z.string().trim().min(2).max(60)).min(1, "Add at least one destination name.").max(10),
  countryCodes: z.array(z.string().refine((c) => CODES.has(c))).max(15),
  category: z.string().trim().min(2, "Pick a holiday type.").max(40),
  nights: z.coerce.number().int().min(0).max(90),
  days: z.coerce.number().int().min(1).max(91),
  priceFrom: z.coerce.number().int().min(0).max(1_000_000).nullable(),
  priceNote: z.string().trim().max(160).nullable(),
  heroImage: imagePath,
  gallery: z.array(imagePath).max(8),
  inclusions: z.array(z.string().trim().min(1).max(200)).max(30),
  exclusions: z.array(z.string().trim().min(1).max(200)).max(30),
  itinerary: z.array(z.object({ day: z.coerce.number().int().min(1).max(91), title: z.string().trim().min(1).max(120), detail: z.string().trim().max(600) })).max(60),
  featured: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  isSample: z.boolean(),
});

export type PackageInput = z.input<typeof schema>;
export type SaveResult = { ok: true; id: string; message: string } | { ok: false; message: string; errors?: Record<string, string> };

async function blurFor(path: string): Promise<string | null> {
  try {
    const file = path.startsWith("/uploads/") ? join(uploadDir(), path.slice("/uploads/".length)) : join(repoRoot(), "apps/web/public", path);
    const buf = await sharp(file).resize(20, 20, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
    return `data:image/webp;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function savePackage(id: string | null, input: PackageInput): Promise<SaveResult> {
  try {
    const user = await actionUser("packages.manage");
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
      return { ok: false, message: "Check the highlighted fields.", errors };
    }
    const d = parsed.data;
    const slug = slugify(d.slug || d.title);
    if (!slug) return { ok: false, message: "The web address can't be empty.", errors: { slug: "Use letters and numbers." } };
    const clash = await prisma.tourPackage.findFirst({ where: { slug, ...(id ? { NOT: { id } } : {}) }, select: { id: true } });
    if (clash) return { ok: false, message: "Another tour already uses that web address.", errors: { slug: "Already taken." } };

    const existing = id ? await prisma.tourPackage.findUnique({ where: { id } }) : null;
    if (id && !existing) return { ok: false, message: "That tour no longer exists." };
    const data: Prisma.TourPackageUncheckedCreateInput = {
      slug,
      title: d.title,
      summary: d.summary,
      body: d.body,
      destinations: d.destinations,
      countryCodes: d.countryCodes,
      category: d.category,
      nights: d.nights,
      days: d.days,
      priceFrom: d.priceFrom,
      priceNote: d.priceNote || null,
      heroImage: d.heroImage,
      heroBlur: existing?.heroImage === d.heroImage ? existing.heroBlur : await blurFor(d.heroImage),
      gallery: d.gallery,
      inclusions: d.inclusions,
      exclusions: d.exclusions,
      itinerary: d.itinerary.sort((a, b) => a.day - b.day),
      featured: d.featured,
      sortOrder: d.sortOrder,
      status: d.status,
      isSample: d.isSample,
      publishedAt: d.status === "PUBLISHED" ? (existing?.publishedAt ?? new Date()) : existing?.publishedAt ?? null,
    };
    const saved = id ? await prisma.tourPackage.update({ where: { id }, data }) : await prisma.tourPackage.create({ data });
    const { ip } = await requestMeta();
    await audit(prisma, {
      actorId: user.id,
      action: id ? "package.updated" : "package.created",
      entity: "package",
      entityId: saved.id,
      summary: `${id ? "Updated" : "Created"} tour "${saved.title}" (${saved.status.toLowerCase()})`,
      ip,
    });
    revalidatePath("/packages");
    return { ok: true, id: saved.id, message: d.status === "PUBLISHED" ? "Saved and live on the website." : "Saved." };
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    throw e;
  }
}

export async function deletePackage(id: string): Promise<{ ok: boolean; message: string }> {
  try {
    const user = await actionUser("packages.manage");
    const p = await prisma.tourPackage.findUnique({ where: { id }, include: { _count: { select: { leads: true } } } });
    if (!p) return { ok: false, message: "That tour no longer exists." };
    const { ip } = await requestMeta();
    if (p._count.leads > 0) {
      // Enquiries point at it: keep the record, take it off the site.
      await prisma.tourPackage.update({ where: { id }, data: { status: "ARCHIVED", featured: false } });
      await audit(prisma, { actorId: user.id, action: "package.archived", entity: "package", entityId: id, summary: `Archived tour "${p.title}"`, ip });
      revalidatePath("/packages");
      return { ok: true, message: `"${p.title}" has enquiries linked to it, so it was archived instead of deleted.` };
    }
    await prisma.tourPackage.delete({ where: { id } });
    await audit(prisma, { actorId: user.id, action: "package.deleted", entity: "package", entityId: id, summary: `Deleted tour "${p.title}"`, ip });
    revalidatePath("/packages");
    return { ok: true, message: `"${p.title}" deleted.` };
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    throw e;
  }
}

const MAX_UPLOAD = 12 * 1024 * 1024;

/** Upload a tour photo: resized to 2400px max, saved as WebP under UPLOAD_DIR/packages. */
export async function uploadPackageImage(form: FormData): Promise<{ ok: true; path: string } | { ok: false; message: string }> {
  try {
    await actionUser("packages.manage");
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return { ok: false, message: "Choose an image." };
    if (file.size > MAX_UPLOAD) return { ok: false, message: "Images must be 12 MB or smaller." };
    const input = Buffer.from(await file.arrayBuffer());
    let meta: { format?: string; width?: number };
    try {
      meta = await sharp(input).metadata();
    } catch {
      return { ok: false, message: "That file isn't an image we can read. Use JPG, PNG or WebP." };
    }
    if (!meta.format || !["jpeg", "png", "webp", "avif", "heif"].includes(meta.format)) return { ok: false, message: "Use a JPG, PNG or WebP image." };
    if ((meta.width ?? 0) < 1200) return { ok: false, message: "That image is too small. Use one at least 1200 pixels wide." };
    const out = await sharp(input).rotate().resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    const name = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.webp`;
    const dir = join(uploadDir(), "packages");
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, name), out);
    return { ok: true, path: `/uploads/packages/${name}` };
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    throw e;
  }
}

/** Photos the editor can pick from: the site's destination photos and earlier uploads. */
export async function imageLibrary(): Promise<string[]> {
  await actionUser("packages.manage");
  const web = join(repoRoot(), "apps/web/public/images");
  const read = async (dir: string, prefix: string) =>
    (await readdir(dir).catch(() => [] as string[])).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => `${prefix}/${f}`);
  const [dest, packs, uploads] = await Promise.all([
    read(join(web, "destinations"), "/images/destinations"),
    read(join(web, "packages"), "/images/packages"),
    read(join(uploadDir(), "packages"), "/uploads/packages"),
  ]);
  return [...uploads.reverse(), ...dest, ...packs];
}
