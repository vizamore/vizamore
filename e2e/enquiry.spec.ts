import { expect, test } from "@playwright/test";
import { latestCode, clearRateLimits, RETURNING_CUSTOMER } from "./helpers";

test.beforeAll(async () => {
  await clearRateLimits();
});

const SITE = "http://localhost:3000";

test("visa enquiry, signup with an emailed code, then tracking in the account", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;
  await page.goto(SITE);
  const bar = page.locator("[data-hero-bar]");
  await expect(bar.getByRole("tab", { name: "Visas" })).toHaveAttribute("aria-selected", "true");

  // Destination: the popular group lists Schengen first.
  await bar.getByRole("button", { name: /Destination:/ }).click();
  const list = page.getByRole("listbox", { name: "Destination" });
  await list.getByRole("option", { name: /Schengen Area/ }).first().click();
  await expect(bar.getByRole("button", { name: /Destination: Schengen Area/ })).toBeVisible();

  await bar.getByRole("radio", { name: "Business" }).or(bar.getByRole("button", { name: "Business" })).first().click();
  await bar.getByLabel("Phone number").fill("50 765 4321");

  // The form refuses submissions faster than two seconds (bot check).
  await page.waitForTimeout(2200);
  await bar.getByRole("button", { name: /Get info/ }).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("We have your enquiry")).toBeVisible();
  const ref = (await dialog.locator(".sr-only").filter({ hasText: /^VZ-\d{2}-\d{5}$/ }).first().textContent())!.trim();
  expect(ref).toMatch(/^VZ-\d{2}-\d{5}$/);

  // Track it online.
  await dialog.getByLabel("Your name").fill("Test Traveller");
  await dialog.getByLabel("Email").fill(email);
  await dialog.getByRole("button", { name: /Nationality/ }).click();
  await page.getByRole("searchbox", { name: "Search nationalities" }).fill("Indian");
  await page.getByRole("option", { name: /Indian/ }).first().click();
  const sentAt = Date.now() - 1000;
  await dialog.getByRole("button", { name: "Email me a code" }).click();

  await expect(dialog.getByText("Check your email")).toBeVisible();
  const code = await latestCode(email, sentAt);
  await dialog.getByLabel("6-digit code").fill(code);

  await expect(dialog.getByText(/You're all set, Test/)).toBeVisible();
  await dialog.getByRole("link", { name: /Go to my account/ }).click();

  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("heading", { name: "Hi Test" })).toBeVisible();
  await expect(page.getByText(ref)).toBeVisible();
  await expect(page.getByText("Schengen Area business visa")).toBeVisible();
});

test("a returning customer can sign in with a code", async ({ page }) => {
  await page.goto(`${SITE}/account/sign-in`);
  const sentAt = Date.now() - 1000;
  // The dev server can take a few seconds to hydrate; until then a submit
  // never reaches the action, so retry until the code step appears.
  await expect(async () => {
    await page.getByLabel("Email").fill(RETURNING_CUSTOMER);
    await page.getByRole("button", { name: "Email me a code" }).click();
    await expect(page.getByText("Check your email")).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 30_000 });
  const code = await latestCode(RETURNING_CUSTOMER, sentAt);
  await page.getByLabel("6-digit code").fill(code);
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("heading", { name: "Hi Noor" })).toBeVisible();
});

test("validation explains what's missing", async ({ page }) => {
  await page.goto(SITE);
  const bar = page.locator("[data-hero-bar]");
  // Retry until hydrated: before that the tab click does nothing.
  await expect(async () => {
    await bar.getByRole("tab", { name: "Tours" }).click();
    await expect(bar.getByRole("tab", { name: "Tours" })).toHaveAttribute("aria-selected", "true", { timeout: 2000 });
  }).toPass({ timeout: 30_000 });
  await bar.getByRole("button", { name: /Get info/ }).click();
  await expect(bar.getByText("Pick at least one destination.")).toBeVisible();
  await expect(bar.getByText("Enter your phone number.")).toBeVisible();
});

test("a mistyped URL shows the branded 404 inside the site", async ({ page }) => {
  await page.goto(`${SITE}/no-such-page/at-all`);
  await expect(page.getByRole("heading", { name: "This page has wandered off" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
});
