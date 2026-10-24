import { test, expect } from "@playwright/test";

test.describe("Admin Project CRUD (Edit & Delete)", () => {
  test.beforeEach(async ({ page }) => {
    // Authenticate into admin console
    await page.goto("/admin/login");
    await page.fill('input[type="email"]', "admin@aeromaxengineering.com");
    await page.fill('input[type="password"]', "Aeromax@Admin2025!");
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/);

    // Navigate to projects page and wait for content
    await page.goto("/admin/projects");
    await expect(page.getByText("Engineering Projects Catalog")).toBeVisible();
  });

  test("should display existing seeded projects in the catalog grid", async ({
    page,
  }) => {
    await expect(page.getByText("ABS Airtech").first()).toBeVisible();
    await expect(page.getByText("Nathfoil Project").first()).toBeVisible();
    await expect(
      page.getByText("Warren Remedies Pvt. Ltd.").first()
    ).toBeVisible();
  });

  test("should display Add Engineering Project button", async ({ page }) => {
    const addBtn = page.getByRole("button", {
      name: /Add Engineering Project/i,
    });
    await expect(addBtn).toBeVisible();
  });

  test("should open edit dialog with pre-filled data when clicking pencil icon", async ({
    page,
  }) => {
    // Click the edit (Pencil) button on the first project card
    const firstCard = page
      .locator(".bg-\\[\\#1e2438\\]")
      .filter({ hasText: "ABS Airtech" });
    const editBtn = firstCard.locator("button").filter({ hasText: "" }).first();
    await editBtn.click();

    // Wait for the edit dialog to appear
    await expect(page.getByText("Edit Engineering Project")).toBeVisible();

    // Verify form is pre-filled with project title
    const titleInput = page.locator(
      'input[placeholder="e.g. Endurance Technologies"]'
    );
    await expect(titleInput).toHaveValue("ABS Airtech");

    // Verify other pre-filled fields
    const typeInput = page.locator(
      'input[placeholder="e.g. 110 HP Daikin VRV System"]'
    );
    await expect(typeInput).toHaveValue("88 HP Midea VRF System");

    const locationInput = page.locator(
      'input[placeholder="e.g. Waluj MIDC, Aurangabad"]'
    );
    await expect(locationInput).toHaveValue("Chikaltha MIDC, Aurangabad");

    // Close dialog via Cancel
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(
      page.getByText("Edit Engineering Project")
    ).not.toBeVisible();
  });

  test("should open delete confirmation dialog when clicking trash icon", async ({
    page,
  }) => {
    // Find the first project card and its delete button (red-styled trash icon)
    const firstCard = page
      .locator(".bg-\\[\\#1e2438\\]")
      .filter({ hasText: "ABS Airtech" });
    const deleteBtn = firstCard.locator("button.text-red-400").first();
    await deleteBtn.click();

    // The global feedback confirm dialog should appear with "Delete Project" title
    const feedbackDialog = page.locator('[role="dialog"]');
    await expect(feedbackDialog).toBeVisible({ timeout: 5000 });
    await expect(feedbackDialog).toContainText("Delete Project");
    await expect(feedbackDialog).toContainText("ABS Airtech");
    await expect(feedbackDialog).toContainText("cannot be undone");
  });

  test("should show Published/Draft badge on project cards", async ({
    page,
  }) => {
    // All initial projects are published
    const publishedBadges = page.getByText("Published");
    await expect(publishedBadges.first()).toBeVisible();
  });

  test("should have View Live link opening project detail page", async ({
    page,
  }) => {
    const viewLiveLink = page
      .locator('a[href="/projects/abs-airtech"]')
      .filter({ hasText: "View Live" });
    await expect(viewLiveLink.first()).toBeVisible();
    await expect(viewLiveLink.first()).toHaveAttribute("target", "_blank");
  });
});
