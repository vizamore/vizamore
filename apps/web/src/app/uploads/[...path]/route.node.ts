import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { uploadDir } from "@vizamore/mail";

// Serves admin-uploaded package photos in development. In production nginx
// serves /uploads/packages/ straight from UPLOAD_DIR. CVs are never public.
const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif" };

export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  if (path[0] !== "packages") return new Response("Not found", { status: 404 });
  const root = resolve(uploadDir());
  const file = normalize(join(root, ...path));
  if (!file.startsWith(root + sep)) return new Response("Not found", { status: 404 });
  const type = TYPES[extname(file).toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });
  try {
    const body = await readFile(file);
    return new Response(body, { headers: { "content-type": type, "cache-control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
