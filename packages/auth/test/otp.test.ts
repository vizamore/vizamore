import { config } from "dotenv";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hashPassword, verifyPassword, sixDigitCode } from "../src/crypto";

config({ path: resolve(import.meta.dirname, "../../../.env"), quiet: true });

describe("password hashing", () => {
  it("verifies the right password and rejects others", async () => {
    const h = await hashPassword("Correct-horse-9");
    expect(h.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("Correct-horse-9", h)).toBe(true);
    expect(await verifyPassword("correct-horse-9", h)).toBe(false);
    expect(await verifyPassword("x", null)).toBe(false);
  });
  it("makes six-digit codes", () => {
    for (let i = 0; i < 50; i++) expect(sixDigitCode()).toMatch(/^\d{6}$/);
  });
});

// Integration: needs the local database (npm run db:start) with migrations applied.
describe("email OTP and rate limits", () => {
  let ok = false;
  let auth: typeof import("../src");
  let db: typeof import("@vizamore/db");
  const email = `otp-${Date.now()}@example.com`;

  beforeAll(async () => {
    try {
      db = await import("@vizamore/db");
      await db.prisma.$queryRaw`SELECT 1`;
      auth = await import("../src");
      ok = true;
    } catch {
      ok = false;
    }
  });
  afterAll(async () => {
    if (ok) {
      await db.prisma.otpChallenge.deleteMany({ where: { email } });
      await db.prisma.$disconnect();
    }
  });

  it("verifies a code once, counts wrong attempts and enforces the resend gap", async (ctx) => {
    if (!ok) ctx.skip();
    const started = await auth.startOtp({ email, purpose: "SIGNUP", name: "Test Person", nationality: "AE" });
    expect(started.ok).toBe(true);
    if (!started.ok) return;

    const again = await auth.startOtp({ email, purpose: "SIGNUP" });
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.reason).toBe("too-soon");

    const wrong = started.code === "000000" ? "111111" : "000000";
    const bad = await auth.verifyOtp(started.challengeId, wrong);
    expect(bad).toMatchObject({ ok: false, reason: "invalid", attemptsLeft: 4 });

    const good = await auth.verifyOtp(started.challengeId, started.code);
    expect(good).toMatchObject({ ok: true, email, name: "Test Person", nationality: "AE" });

    const reuse = await auth.verifyOtp(started.challengeId, started.code);
    expect(reuse.ok).toBe(false);
  });

  it("locks a challenge after five wrong codes", async (ctx) => {
    if (!ok) ctx.skip();
    await db.prisma.otpChallenge.deleteMany({ where: { email } });
    const started = await auth.startOtp({ email, purpose: "SIGNIN" });
    if (!started.ok) throw new Error("could not start");
    const wrong = started.code === "999999" ? "888888" : "999999";
    for (let i = 0; i < 4; i++) await auth.verifyOtp(started.challengeId, wrong);
    const last = await auth.verifyOtp(started.challengeId, wrong);
    expect(last).toMatchObject({ ok: false, reason: "too-many-attempts" });
    const thenRight = await auth.verifyOtp(started.challengeId, started.code);
    expect(thenRight).toMatchObject({ ok: false, reason: "too-many-attempts" });
  });

  it("rate limits by key", async (ctx) => {
    if (!ok) ctx.skip();
    const key = `test:${Date.now()}`;
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await auth.rateLimit(key, 3, 60));
    expect(results.map((r) => r.ok)).toEqual([true, true, true, false]);
    await auth.resetRateLimit(key);
    expect((await auth.rateLimit(key, 3, 60)).ok).toBe(true);
    await auth.resetRateLimit(key);
  });
});
