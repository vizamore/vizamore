// Files shared in enquiry and profile conversations. Stored under UPLOAD_DIR,
// never served directly: each app streams them through a route that checks
// who is asking.
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { uploadDir } from "./paths";

export const ATTACH_MAX_BYTES = 10 * 1024 * 1024;
export const ATTACH_MAX_FILES = 5;

/** What people can share: documents and photos of documents. */
const TYPES: { mime: string; ext: string; sniff: (b: Buffer, name: string) => boolean; staffOnly?: boolean }[] = [
  { mime: "application/pdf", ext: ".pdf", sniff: (b) => b.subarray(0, 5).toString("latin1") === "%PDF-" },
  { mime: "image/jpeg", ext: ".jpg", sniff: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/png", ext: ".png", sniff: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: "image/webp", ext: ".webp", sniff: (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" },
  {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ext: ".docx",
    sniff: (b, name) => isZip(b) && !/\.zip$/i.test(name),
  },
  // Zip archives: staff only (see saveAttachment), so the public can't upload them.
  { mime: "application/zip", ext: ".zip", sniff: (b, name) => isZip(b) && /\.zip$/i.test(name), staffOnly: true },
];

function isZip(b: Buffer) {
  return b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04;
}

export const ATTACH_ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.docx";
export const ATTACH_ACCEPT_STAFF = ".pdf,.jpg,.jpeg,.png,.webp,.docx,.zip";
export const ATTACH_HELP = "PDF, JPG, PNG, WebP or Word, up to 10 MB each, 5 at a time.";

export type StoredFile = { fileName: string; mime: string; size: number; storagePath: string };

export class AttachmentError extends Error {}

function cleanName(name: string) {
  const base = name.replace(/[/\\?%*:|"<>\x00-\x1f]/g, "").trim().slice(0, 120);
  return base || "file";
}

/** Validates (size, real type by content) and stores one file. Zip archives only when `allowZip` (staff). */
export async function saveAttachment(file: File, opts: { allowZip?: boolean } = {}): Promise<StoredFile> {
  if (file.size === 0) throw new AttachmentError(`${file.name} is empty.`);
  if (file.size > ATTACH_MAX_BYTES) throw new AttachmentError(`${file.name} is over 10 MB.`);
  const buf = Buffer.from(await file.arrayBuffer());
  const type = TYPES.find((t) => t.sniff(buf, file.name) && (!t.staffOnly || opts.allowZip));
  if (!type) throw new AttachmentError(`${file.name} isn't a PDF, image or Word file${opts.allowZip ? " or a zip archive" : ""}.`);
  const month = new Date().toISOString().slice(0, 7);
  const dir = join(uploadDir(), "messages", month);
  await mkdir(dir, { recursive: true });
  const stored = `${randomUUID()}${type.ext}`;
  await writeFile(join(dir, stored), buf, { mode: 0o640 });
  let fileName = cleanName(file.name);
  if (extname(fileName).toLowerCase() !== type.ext && !(type.ext === ".jpg" && /\.jpe?g$/i.test(fileName))) fileName += type.ext;
  return { fileName, mime: type.mime, size: buf.length, storagePath: `messages/${month}/${stored}` };
}

/** Reads a stored file, refusing anything outside UPLOAD_DIR. */
export async function readStoredFile(storagePath: string): Promise<Buffer | null> {
  const root = resolve(uploadDir());
  const file = normalize(join(root, storagePath));
  if (!file.startsWith(root + sep)) return null;
  return readFile(file).catch(() => null);
}

/** Headers for streaming an attachment back. Images inline, everything else as a download. */
export function attachmentHeaders(a: { fileName: string; mime: string }) {
  const inline = a.mime.startsWith("image/") || a.mime === "application/pdf";
  const ascii = a.fileName.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
  return {
    "content-type": a.mime,
    "content-disposition": `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(a.fileName)}`,
    "cache-control": "private, no-store",
    "x-content-type-options": "nosniff",
    "content-security-policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
  };
}
