import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Dovecot-compatible {SSHA512} hash, the default scheme iRedMail writes:
 * base64( SHA512(password || salt) || salt ).
 */
export function ssha512(password: string, salt: Buffer = randomBytes(8)): string {
  const digest = createHash("sha512").update(Buffer.concat([Buffer.from(password, "utf8"), salt])).digest();
  return "{SSHA512}" + Buffer.concat([digest, salt]).toString("base64");
}

export function verifySsha512(password: string, stored: string): boolean {
  if (!stored.startsWith("{SSHA512}")) return false;
  const raw = Buffer.from(stored.slice("{SSHA512}".length), "base64");
  if (raw.length <= 64) return false;
  const digest = raw.subarray(0, 64);
  const salt = raw.subarray(64);
  const check = createHash("sha512").update(Buffer.concat([Buffer.from(password, "utf8"), salt])).digest();
  return timingSafeEqual(digest, check);
}
