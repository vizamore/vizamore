import { expect, test, type Page } from "@playwright/test";
import { DEMO_PASSWORD, clearRateLimits, restoreDemoPassword } from "./helpers";

test.beforeAll(async () => {
  await clearRateLimits();
});

const TEAM = "http://localhost:3001";

async function signIn(page: Page, email: string) {
  await page.goto(`${TEAM}/login`);
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(`${TEAM}/`);
}

test("sales see only their own leads and no admin pages", async ({ page }) => {
  await signIn(page, "aisha@vizamore.com");
  const nav = page.getByRole("navigation", { name: "Portal" });
  await expect(nav.getByRole("link", { name: "Leads" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Mailboxes" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Roles" })).toHaveCount(0);

  await page.goto(`${TEAM}/leads?status=all`);
  const rows = page.locator("tbody tr");
  const assigned = page.locator("tbody td[data-label='Assigned']");
  await expect(rows.first()).toBeVisible();
  for (const text of await assigned.allTextContents()) expect(text.trim()).toBe("Aisha Rahman");
  await expect(page.getByRole("link", { name: /Export CSV/ })).toHaveCount(0);

  // Pages a role can't use render the not-found screen (HTTP 200 because the
  // portal's loading skeleton has already started streaming).
  await page.goto(`${TEAM}/settings/roles`);
  await expect(page.getByRole("heading", { name: /doesn't exist, or your role can't open it/ })).toBeVisible();
  await expect(page.getByText("Roles and permissions")).toHaveCount(0);
});

test("HR can't open leads but can manage careers", async ({ page }) => {
  await signIn(page, "hr@vizamore.com");
  await page.goto(`${TEAM}/leads`);
  await expect(page.getByRole("heading", { name: /doesn't exist, or your role can't open it/ })).toBeVisible();
  await expect(page.locator("tbody tr")).toHaveCount(0);
  await page.goto(`${TEAM}/careers`);
  await expect(page.getByRole("heading", { name: "Careers" })).toBeVisible();

  // A mistyped portal URL gets the portal's own 404, not Next's default page.
  await page.goto(`${TEAM}/no-such-page`);
  await expect(page.getByRole("heading", { name: /doesn't exist, or your role can't open it/ })).toBeVisible();
});

test("superadmin publishes a tour that appears on the website", async ({ page }) => {
  await signIn(page, "superadmin@vizamore.com");
  const title = `E2E Muscat Weekend ${Date.now().toString(36)}`;
  await page.goto(`${TEAM}/packages/new`);
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Summary").fill("Two nights by the sea in Muscat, with a dhow cruise and the old souq.");
  await page.getByLabel("Destination names").fill("Muscat");
  await page.getByRole("textbox", { name: "Holiday type" }).fill("City breaks");
  await page.getByLabel("Nights").fill("2");
  await page.getByLabel("Days").fill("3");
  await page.getByRole("button", { name: /Main photo|Change/ }).first().click();
  await page.getByRole("dialog").getByRole("button").filter({ has: page.locator("img") }).first().click();
  await page.getByRole("radio", { name: "Published" }).or(page.getByRole("button", { name: "Published" })).first().click();
  await page.getByRole("button", { name: "Save and publish" }).click();
  await expect(page).toHaveURL(/\/packages\/[a-z0-9]+$/);

  await page.goto("http://localhost:3000/tours");
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
});

test("staff can change their own password", async ({ page }) => {
  // Start from the demo password, even if an earlier run stopped half way through.
  await restoreDemoPassword("marketing@vizamore.com");
  await signIn(page, "marketing@vizamore.com");
  const change = async (from: string, to: string) => {
    await page.goto(`${TEAM}/account`);
    await page.getByLabel("Current password").fill(from);
    await page.getByLabel("New password", { exact: true }).fill(to);
    await page.getByLabel("New password again").fill(to);
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.getByText(/Password changed/).first()).toBeVisible();
  };
  await change(DEMO_PASSWORD, "Temp-change-2026");
  // Always put the demo password back, even if a later step fails.
  await change("Temp-change-2026", DEMO_PASSWORD);
});
