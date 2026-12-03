import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, type Locator, type Page } from "@playwright/test";

// Playwright runs from the repo root.
const MAILDIR = resolve(process.cwd(), ".dev-mail");

/** Latest 6-digit code emailed to `to` by the console mail transport. */
export async function latestCode(to: string, since: number, timeoutMs = 15_000): Promise<string> {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    let files: string[] = [];
    try {
      files = readdirSync(MAILDIR).filter((f) => f.endsWith(".json")).sort().reverse();
    } catch {
      files = [];
    }
    for (const f of files) {
      const m = JSON.parse(readFileSync(join(MAILDIR, f), "utf8")) as { to: string; at: string; tag?: string; subject: string };
      if (m.to === to && m.tag === "otp" && Date.parse(m.at) >= since) {
        const code = m.subject.match(/\b(\d{6})\b/)?.[1];
        if (code) return code;
      }
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`No code emailed to ${to}`);
}

export const DEMO_PASSWORD = "Vizamore-dev-2026";

/** Seeded demo customer used by the sign-in test. */
export const RETURNING_CUSTOMER = "traveller@example.com";

/**
 * Clears rate-limit windows, and the demo customer's earlier codes, so repeated
 * local runs aren't refused by the per-IP limits or the 60-second resend gap.
 */
export async function clearRateLimits() {
  const { default: pg } = await import("pg");
  const c = new pg.Client({ connectionString: process.env.DATABASE_URL ?? "postgresql://vizamore:vizamore@127.0.0.1:54329/vizamore" });
  await c.connect();
  await c.query('DELETE FROM "RateLimit"');
  await c.query('DELETE FROM "OtpChallenge" WHERE "email" = $1', [RETURNING_CUSTOMER]);
  await c.end();
}

/**
 * Opens the Destination picker inside `scope` and returns its listbox. A click
 * that lands before the form has hydrated does nothing, so it retries until
 * the list actually opens.
 */
export async function openDestinationPicker(page: Page, scope: Locator): Promise<Locator> {
  const list = page.getByRole("listbox", { name: "Destination" });
  await expect(async () => {
    await scope.getByRole("button", { name: /Destination:/ }).first().click();
    await expect(list).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 30_000 });
  return list;
}

/**
 * Puts a demo staff account back on the demo password (copied from the
 * superadmin), so an interrupted password-change run can't lock later runs out.
 */
export async function restoreDemoPassword(email: string) {
  const { default: pg } = await import("pg");
  const c = new pg.Client({ connectionString: process.env.DATABASE_URL ?? "postgresql://vizamore:vizamore@127.0.0.1:54329/vizamore" });
  await c.connect();
  await c.query(
    'UPDATE "Employee" SET "passwordHash" = (SELECT "passwordHash" FROM "Employee" WHERE "email" = $2), "mustChangePassword" = false WHERE "email" = $1',
    [email, "superadmin@vizamore.com"],
  );
  await c.end();
}
