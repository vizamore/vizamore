import { prisma } from "@vizamore/db";
import { sha256 } from "./crypto";

/**
 * Fixed-window counter in Postgres. Returns whether this hit is allowed and
 * how many seconds until the window resets. Keys are hashed so phone numbers
 * and IPs don't sit in the table in clear.
 */
export async function rateLimit(
  rawKey: string,
  limit: number,
  windowSeconds: number,
): Promise<{ ok: boolean; remaining: number; retryAfter: number }> {
  const key = sha256(rawKey);
  // Prisma stores DateTime as UTC in "timestamp without time zone", so raw SQL
  // must use UTC too (timezone('UTC', now())), whatever the server's TimeZone.
  const win = Math.max(1, Math.floor(windowSeconds));
  const rows = await prisma.$queryRaw<{ count: number; retry: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, timezone('UTC', now()) + make_interval(secs => ${win}::int))
    ON CONFLICT ("key") DO UPDATE SET
      "count"   = CASE WHEN "RateLimit"."resetAt" < timezone('UTC', now()) THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" < timezone('UTC', now()) THEN timezone('UTC', now()) + make_interval(secs => ${win}::int) ELSE "RateLimit"."resetAt" END
    RETURNING "count", CEIL(EXTRACT(EPOCH FROM ("resetAt" - timezone('UTC', now()))))::int AS retry`;
  const row = rows[0]!;
  const count = Number(row.count);
  const retryAfter = Math.max(0, Number(row.retry));
  return { ok: count <= limit, remaining: Math.max(0, limit - count), retryAfter };
}

export async function resetRateLimit(rawKey: string) {
  await prisma.rateLimit.deleteMany({ where: { key: sha256(rawKey) } });
}

/** Removes expired windows. Called opportunistically. */
export async function pruneRateLimits() {
  await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: new Date(Date.now() - 3600_000) } } });
}
