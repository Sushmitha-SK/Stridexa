import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("landing page explains the product and links to sign in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
});

test("landing page has no detectable accessibility violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test("app routes redirect signed-out visitors to sign in", async ({ page }) => {
  await page.goto("/projects");
  await expect(page).toHaveURL(/sign-in/);
});

test("landing board: selecting a card moves it forward and announces it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^WEB-1 / }).click();
  await expect(page.getByRole("status")).toHaveText("WEB-1 moved to In progress");
  await expect(
    page.getByRole("list", { name: "In progress" }).getByRole("button", { name: /^WEB-1 / }),
  ).toBeVisible();
});
