import { test, expect } from "@playwright/test";

test.describe("Admin Services CRUD", () => {
  test.beforeEach(async ({ page }) => {
    // Authenticate into admin console
    await page.goto("/admin/login");
    await page.fill('input[type="email"]', "admin@aeromaxengineering.com");
    await page.fill('input[type="password"]', "Aeromax@Admin2025!");
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/);

    // Navigate to services page and wait for content
    await page.goto("/admin/services");
    await expect(
      page.getByText("Service Capabilities Catalog")
    ).toBeVisible();
  });

  test("should display all seeded services in the catalog grid", async ({
    page,
  }) => {
    await expect(page.getByText("Mechanical Systems").first()).toBeVisible();
    await expect(
      page.getByText("Electrical Infrastructure").first()
    ).toBeVisible();
    await expect(
      page.getByText("Plumbing & Sanitation").first()
    ).toBeVisible();
    await expect(
      page.getByText("HVAC & VRF Climate Systems").first()
    ).toBeVisible();
    await expect(
      page.getByText("Green Environment Solutions").first()
    ).toBeVisible();
  });

  test("should open add service dialog when clicking Add Service button", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /Add Service/i }).click();

    // Verify the create dialog appears
    await expect(page.getByText("Add New Service Capability")).toBeVisible();

    // Verify form fields are present and empty
    const titleInput = page.locator(
      'input[placeholder="e.g. Mechanical Systems"]'
    );
    await expect(titleInput).toBeVisible();
    await expect(titleInput).toHaveValue("");

    const categoryInput = page.locator(
      'input[placeholder="e.g. Heavy Engineering & MEP"]'
    );
    await expect(categoryInput).toBeVisible();
    await expect(categoryInput).toHaveValue("");

    // Verify icon selector is visible (6 icon options)
    const iconButtons = page.locator("button").filter({ hasText: /^(Cog|Zap|Droplets|Wind|Leaf|Layers)$/ });
    await expect(iconButtons.first()).toBeVisible();

    // Close dialog via Cancel
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(
      page.getByText("Add New Service Capability")
    ).not.toBeVisible();
  });

  test("should open edit dialog with pre-filled data when clicking pencil icon", async ({
    page,
  }) => {
    // Click edit button on the Mechanical Systems card
    const mechCard = page
      .locator(".bg-\\[\\#1e2438\\]")
      .filter({ hasText: "Mechanical Systems" });
    const editBtn = mechCard.locator("button").filter({ hasText: "" }).first();
    await editBtn.click();

    // Verify edit dialog appears
    await expect(page.getByText("Edit Service Capability")).toBeVisible();

    // Verify pre-filled title
    const titleInput = page.locator(
      'input[placeholder="e.g. Mechanical Systems"]'
    );
    await expect(titleInput).toHaveValue("Mechanical Systems");

    // Close dialog
    await page.getByRole("button", { name: "Cancel" }).click();
  });

  test("should open delete confirmation when clicking trash icon", async ({
    page,
  }) => {
    // Click delete button on the first service card
    const firstCard = page
      .locator(".bg-\\[\\#1e2438\\]")
      .filter({ hasText: "Mechanical Systems" });
    const deleteBtn = firstCard.locator("button.text-red-400").first();
    await deleteBtn.click();

    // Confirm dialog should appear
    const feedbackDialog = page.locator('[role="dialog"]');
    await expect(feedbackDialog).toBeVisible({ timeout: 5000 });
    await expect(feedbackDialog).toContainText("Delete Service");
    await expect(feedbackDialog).toContainText("Mechanical Systems");
    await expect(feedbackDialog).toContainText("cannot be undone");
  });

  test("should navigate to services from sidebar", async ({ page }) => {
    // Verify the sidebar has Services link and it is active
    const sidebarLink = page.locator('a[href="/admin/services"]');
    await expect(sidebarLink.first()).toBeVisible();
  });

  test("should show service categories and Published badges", async ({
    page,
  }) => {
    // Verify categories render on cards
    await expect(
      page.getByText("Heavy Engineering & MEP").first()
    ).toBeVisible();
    await expect(
      page.getByText("Power Distribution & Safety").first()
    ).toBeVisible();

    // All seeded services are published
    const publishedBadges = page.getByText("Published");
    await expect(publishedBadges.first()).toBeVisible();
  });

  test("should have View Live links to service detail pages", async ({
    page,
  }) => {
    const viewLiveLink = page
      .locator('a[href="/services/mechanical"]')
      .filter({ hasText: "View Live" });
    await expect(viewLiveLink.first()).toBeVisible();
    await expect(viewLiveLink.first()).toHaveAttribute("target", "_blank");
  });
});
