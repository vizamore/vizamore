import { expect, test } from "@playwright/test";

const SITE = "http://localhost:3000";

test("Arabic pages are right to left and keep the visitor in Arabic", async ({ page }) => {
  await page.goto(`${SITE}/ar`);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar-AE");
  await expect(page.locator("h1").first()).toContainText("عطلات");

  // Internal links stay under /ar.
  await page.getByRole("navigation", { name: "الرئيسية" }).getByRole("link", { name: "التأشيرات" }).click();
  await expect(page).toHaveURL(/\/ar\/visas$/);
  await expect(page.locator("h1")).toContainText("تأشيرات");

  // The language switch goes to the same page in English, at the bare URL.
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(`${SITE}/visas`);
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("a visa page's form shows that visa, not the one picked on another page", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto(`${SITE}/visas/japan`);
  const form = page.locator("[data-enquire-anchor]").filter({ hasText: "Ask about this visa" });
  await expect(form.getByRole("button", { name: /Destination: Japan/ })).toBeVisible();

  // Pick something else, then open another guide from the related links.
  await form.getByRole("button", { name: /Destination:/ }).click();
  await page.getByRole("listbox", { name: "Destination" }).getByRole("option", { name: /United Kingdom/ }).first().click();
  await expect(form.getByRole("button", { name: /Destination: United Kingdom/ })).toBeVisible();

  await page.getByRole("link", { name: "Schengen Area" }).first().click();
  await expect(page).toHaveURL(/\/visas\/schengen$/);
  const next = page.locator("[data-enquire-anchor]").filter({ hasText: "Ask about this visa" });
  await expect(next.getByRole("button", { name: /Destination: Schengen Area/ })).toBeVisible();
});

test("light is the default, and the toggle switches to dark and remembers it", async ({ page }) => {
  // Even a device set to dark starts on the light site.
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(SITE);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  // aria-pressed appears once the toggle has hydrated and read the theme.
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
