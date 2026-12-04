import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const state = process.env.E2E_STORAGE_STATE;
const projectKey = process.env.E2E_PROJECT_KEY ?? "WEB";

test.skip(!state, "Set E2E_STORAGE_STATE to run signed-in tests");
test.use({ storageState: state });

async function scan(page: Page) {
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        // Clerk's widgets are third-party DOM we can't fix. We test OUR markup.
        .exclude(".cl-rootBox")
        .analyze();
    expect(results.violations).toEqual([]);
}

for (const path of ["/dashboard", "/projects", `/projects/${projectKey}`, "/inbox", "/activity", "/settings"]) {
    test(`no axe violations on ${path}`, async ({ page }) => {
        await page.goto(path);
        await expect(page.getByRole("main")).toBeVisible();
        await scan(page);
    });
}

for (const view of ["List", "Calendar"]) {
    test(`board ${view} view has no axe violations`, async ({ page }) => {
        await page.goto(`/projects/${projectKey}`);
        await page.getByRole("button", { name: view, exact: true }).click();
        await scan(page);
    });
}

test("open task panel has no axe violations", async ({ page }) => {
    await page.goto(`/projects/${projectKey}?task=1`);
    await expect(page.getByRole("dialog", { name: "Task details" })).toBeVisible();
    await scan(page);
});