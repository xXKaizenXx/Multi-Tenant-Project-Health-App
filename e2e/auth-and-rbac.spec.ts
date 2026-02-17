import { test, expect } from "@playwright/test";

/**
 * E2E: Auth flow and RBAC (viewer vs editor).
 * Requires DB seeded: npm run db:seed
 * - editor@example.com → Acme Corp (editor)
 * - admin@example.com → Acme (admin), Globex (viewer)
 */
test.describe("Auth and RBAC", () => {
  test("unauthenticated user is redirected to login from tenant dashboard", async ({
    page,
  }) => {
    await page.goto("/t/acme/dashboard");
    await expect(page).toHaveURL(/\/login\?returnTo=/);
  });

  test("login redirects to choose-org and org list is shown", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("editor@example.com");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page).toHaveURL("/choose-org");
    await expect(page.getByText("Choose organization")).toBeVisible();
    await expect(page.getByText("Acme Corp")).toBeVisible();
  });

  test("editor in Acme sees create project form and edit/delete capabilities", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("editor@example.com");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page).toHaveURL("/choose-org");
    await page.getByRole("link", { name: /Acme Corp/ }).click();
    await expect(page).toHaveURL(/\/t\/acme\/dashboard/);

    // Editor can create: "New project" section with form
    await expect(page.getByRole("heading", { name: "New project" })).toBeVisible();
    await expect(page.getByPlaceholder("Project name")).toBeVisible();
    await expect(page.getByRole("button", { name: "Create" })).toBeVisible();

    // Editor can edit: at least one Edit button if there are projects
    const editButtons = page.getByRole("button", { name: "Edit" });
    const count = await editButtons.count();
    if (count > 0) {
      await expect(editButtons.first()).toBeVisible();
    }

    // Editor cannot delete (only Admin can)
    await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);
  });

  test("viewer in Globex sees projects but no create form or edit/delete", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("admin@example.com");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page).toHaveURL("/choose-org");
    // Admin is viewer in Globex
    await page.getByRole("link", { name: /Globex/ }).click();
    await expect(page).toHaveURL(/\/t\/globex\/dashboard/);

    // Viewer must not see "New project" heading (create form)
    await expect(page.getByRole("heading", { name: "New project" })).toHaveCount(0);
    await expect(page.getByPlaceholder("Project name")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Create" })).toHaveCount(0);

    // No Edit or Delete buttons
    await expect(page.getByRole("button", { name: "Edit" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);

    // Can still see projects list (read-only)
    await expect(page.getByRole("heading", { name: "Projects" })).toBeVisible();
  });

  test("Members and Settings are reachable when authenticated", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("editor@example.com");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("link", { name: /Acme Corp/ }).click();
    await expect(page).toHaveURL(/\/t\/acme\/dashboard/);

    await page.getByRole("link", { name: "Members" }).click();
    await expect(page).toHaveURL(/\/t\/acme\/members/);
    await expect(page.getByRole("heading", { name: "Members" })).toBeVisible();

    await page.getByRole("link", { name: "Settings" }).click();
    await expect(page).toHaveURL(/\/t\/acme\/settings/);
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  });
});
