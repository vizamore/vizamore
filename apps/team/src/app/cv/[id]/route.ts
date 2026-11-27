import { readFile } from "node:fs/promises";
import { join, normalize, resolve, sep } from "node:path";
import { prisma, audit } from "@vizamore/db";
import { uploadDir } from "@vizamore/mail";
import { currentStaff, requestMeta } from "@/lib/auth";

/** Streams an applicant's CV to staff who manage careers. CVs are never public. */
export async function GET(_req: Request, ctx: RouteContext<"/cv/[id]">) {
  const user = await currentStaff();
  if (!user || !user.perms.has("careers.manage")) return new Response("Not found", { status: 404 });
  const { id } = await ctx.params;
  const app = await prisma.jobApplication.findUnique({ where: { id }, include: { posting: { select: { title: true } } } });
  if (!app) return new Response("Not found", { status: 404 });
  const root = resolve(uploadDir());
  const file = normalize(join(root, app.cvPath));
  if (!file.startsWith(root + sep)) return new Response("Not found", { status: 404 });
  const body = await readFile(file).catch(() => null);
  if (!body) return new Response("The file is missing from the server.", { status: 410 });
  const { ip } = await requestMeta();
  await audit(prisma, { actorId: user.id, action: "cv.downloaded", entity: "application", entityId: id, summary: `Downloaded ${app.name}'s CV (${app.posting.title})`, ip });
  const name = `${app.name.replace(/[^\w -]/g, "").trim() || "cv"} - CV.pdf`;
  return new Response(body, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
