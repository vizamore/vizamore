import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { DEMO_PASSWORD, clearRateLimits } from "./helpers";

const SITE = "http://localhost:3000";
const TEAM = "http://localhost:3001";
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");

test.beforeAll(async () => {
  await clearRateLimits();
});

/** Last email the console transport wrote to `to` with this tag, after `since`. */
function lastMail(to: string, tag: string, since: number) {
  const dir = resolve(process.cwd(), ".dev-mail");
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".json")).sort().reverse()) {
    const m = JSON.parse(readFileSync(join(dir, f), "utf8")) as { to: string; tag?: string; at: string; text: string };
    if (m.to === to && m.tag === tag && Date.parse(m.at) >= since) return m;
  }
  return null;
}

test("track by reference and phone, then talk to staff with files both ways", async ({ page, browser }) => {
  const phone = `50 ${String(Date.now()).slice(-7, -4)} ${String(Date.now()).slice(-4)}`;

  // 1. Enquiry without an account.
  await page.goto(SITE);
  const bar = page.locator("[data-hero-bar]");
  await expect(async () => {
    await bar.getByRole("button", { name: /Destination/ }).first().click();
    await expect(page.getByRole("listbox", { name: "Destination" })).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 30_000 });
  await page.getByRole("listbox", { name: "Destination" }).getByRole("option", { name: /Canada/ }).first().click();
  await bar.getByLabel("Phone number").fill(phone);
  await page.waitForTimeout(2200);
  await bar.getByRole("button", { name: /Get info/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("We have your enquiry")).toBeVisible();
  const ref = (await dialog.locator(".sr-only").filter({ hasText: /^VZ-\d{2}-\d{5}$/ }).first().textContent())!.trim();
  await dialog.getByRole("button", { name: "Maybe later" }).click();

  // 2. Track it with the reference and phone number, and write with a file.
  await page.goto(`${SITE}/track`);
  await expect(async () => {
    await page.getByRole("tab", { name: /Reference/ }).click();
    await page.getByLabel("Reference").fill(ref);
    await expect(page.getByLabel("Reference")).toHaveValue(ref, { timeout: 1000 });
  }).toPass({ timeout: 30_000 });
  await page.getByLabel("Phone number").fill(phone);
  await page.getByRole("button", { name: /Find my enquiry/ }).click();
  await expect(page).toHaveURL(/\/track\/[A-Za-z0-9_-]{16,}$/);
  const trackUrl = page.url();
  await expect(page.getByText(ref).first()).toBeVisible();
  await page.getByPlaceholder("Write to your consultant…").fill("Here is my passport copy.");
  await page.locator('input[type="file"]').setInputFiles({ name: "passport.pdf", mimeType: "application/pdf", buffer: PDF });
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Here is my passport copy.")).toBeVisible();
  await expect(page.getByRole("link", { name: /passport\.pdf/ })).toBeVisible();

  // 3. Staff: add the email, send the tracking link, reply with a file.
  const staff = await browser.newPage();
  await staff.goto(`${TEAM}/login`);
  await staff.getByLabel("Work email").fill("superadmin@vizamore.com");
  await staff.getByLabel("Password", { exact: true }).fill(DEMO_PASSWORD);
  await staff.getByRole("button", { name: "Sign in" }).click();
  await expect(staff).toHaveURL(`${TEAM}/`);
  await staff.goto(`${TEAM}/leads?q=${encodeURIComponent(ref)}&status=all`);
  await staff.getByRole("link", { name: ref }).first().click();
  await expect(staff.getByText("Here is my passport copy.")).toBeVisible();

  const email = `track-${Date.now()}@example.com`;
  const since = Date.now() - 1000;
  await staff.getByLabel("Email", { exact: true }).fill(email);
  await staff.getByRole("button", { name: "Email it" }).click();
  await expect(staff.getByText(`Tracking link emailed to ${email}.`)).toBeVisible();
  const linkMail = lastMail(email, "tracking-link", since);
  expect(linkMail?.text).toContain(trackUrl);

  await staff.getByPlaceholder("Write to the customer…").fill("Thanks, got it. Here is your checklist.");
  await staff.locator('input[type="file"]').setInputFiles({ name: "checklist.pdf", mimeType: "application/pdf", buffer: PDF });
  await staff.getByRole("button", { name: "Send" }).click();
  await expect(staff.getByText("Thanks, got it. Here is your checklist.")).toBeVisible();
  // Staff can open the customer's file.
  const custFile = await staff.getByRole("link", { name: /passport\.pdf/ }).getAttribute("href");
  const staffDl = await staff.request.get(`${TEAM}${custFile}`);
  expect(staffDl.status()).toBe(200);
  expect(lastMail(email, "message", since)).not.toBeNull();

  // 4. Customer sees the reply and can open the staff file via the tracking link only.
  await page.reload();
  await expect(page.getByText("Thanks, got it. Here is your checklist.")).toBeVisible();
  const href = await page.getByRole("link", { name: /checklist\.pdf/ }).getAttribute("href");
  expect((await page.request.get(`${SITE}${href}`)).status()).toBe(200);
  const bare = href!.split("?")[0];
  expect((await browser.newContext().then((c) => c.request.get(`${SITE}${bare}`))).status()).toBe(404);
});
