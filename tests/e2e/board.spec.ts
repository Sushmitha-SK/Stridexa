import { expect, test, type Page } from "@playwright/test";

const state = process.env.E2E_STORAGE_STATE;
const projectKey = process.env.E2E_PROJECT_KEY ?? "WEB";

test.skip(!state, "Set E2E_STORAGE_STATE to run signed-in tests");
test.use({ storageState: state });

/** Keyboard-moves the first "To do" card one column to the right and returns its key. */
async function moveFirstTodoRight(page: Page) {
    const todo = page.getByRole("region", { name: "To do" });
    const handle = todo.getByRole("button", { name: /^Drag / }).first();
    const label = await handle.getAttribute("aria-label");
    const taskKey = label?.match(/Drag (\S+)\./)?.[1] ?? "";
    await handle.focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");
    return { taskKey, todo };
}

test("creates a task with the C shortcut", async ({ page }) => {
    await page.goto(`/projects/${projectKey}`);
    await page.keyboard.press("c");
    const title = `E2E task ${Date.now()}`;
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByRole("button", { name: "Create task" }).click();
    await expect(page.getByRole("button", { name: title })).toBeVisible();
});

test("moves a card to another column with the keyboard", async ({ page }) => {
    await page.goto(`/projects/${projectKey}`);
    const { taskKey } = await moveFirstTodoRight(page);
    const moved = page.getByRole("region", { name: "In progress" });
    await expect(moved.getByRole("button", { name: new RegExp(`Drag ${taskKey}\\.`) })).toBeVisible();
});

test("undo puts a moved card back", async ({ page }) => {
    await page.goto(`/projects/${projectKey}`);
    const { taskKey, todo } = await moveFirstTodoRight(page);
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(todo.getByRole("button", { name: new RegExp(`Drag ${taskKey}\\.`) })).toBeVisible();
});

test("filters by search text and clears", async ({ page }) => {
    await page.goto(`/projects/${projectKey}`);
    await page.getByLabel("Search tasks").fill("zzz-no-match");
    await expect(page.getByText("Showing 0 of")).toBeAttached();
    await page.getByRole("button", { name: "Clear filters" }).click();
});

test("switches views with G then L, K and B", async ({ page }) => {
    await page.goto(`/projects/${projectKey}`);
    await page.keyboard.press("g");
    await page.keyboard.press("l");
    await expect(page.getByRole("table")).toBeVisible();
    await page.keyboard.press("g");
    await page.keyboard.press("k");
    await expect(page.getByRole("table", { name: /Tasks by due date/ })).toBeVisible();
    await page.keyboard.press("g");
    await page.keyboard.press("b");
    await expect(page.getByRole("region", { name: "To do" })).toBeVisible();
});

test("exports the visible tasks as CSV", async ({ page }) => {
    await page.goto(`/projects/${projectKey}`);
    const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: "Export CSV" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe(`${projectKey}-tasks.csv`);
});

test("opens the command palette with Ctrl+K", async ({ page }) => {
    await page.goto("/dashboard");
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog", { name: "Command palette" })).toBeVisible();
});

test("takes an unassigned task with Assign to me", async ({ page }) => {
    await page.goto(`/projects/${projectKey}`);
    const take = page.getByRole("button", { name: "Assign to me" }).first();
    test.skip((await take.count()) === 0, "No unassigned tasks in this project");
    await take.click();
    await expect(page.getByText("Needs triage")).toBeVisible();
});

test("opens a task from a shared link", async ({ page }) => {
    await page.goto(`/projects/${projectKey}?task=1`);
    await expect(page.getByRole("dialog", { name: "Task details" })).toBeVisible();
});