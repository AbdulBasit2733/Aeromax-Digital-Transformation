import { test, expect } from "@playwright/test";

test.describe("Admin Hero Slide Manager CRUD", () => {
  test.beforeEach(async ({ page }) => {
    // Authenticate into admin console
    await page.goto("/admin/login");
    await page.fill('input[type="email"]', "admin@aeromaxengineering.com");
    await page.fill('input[type="password"]', "Aeromax@Admin2025!");
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/);

    // Navigate to hero manager and wait for content
    await page.goto("/admin/hero");
    await expect(page.getByText("Hero Slide Manager")).toBeVisible();
  });

  test("should display all three seeded hero slides", async ({ page }) => {
    await expect(page.getByText("ABS Airtech Facility").first()).toBeVisible();
    await expect(
      page.getByText("Nathfoil Industrial Plant").first()
    ).toBeVisible();
    await expect(
      page.getByText("Warren Remedies Pharma Facility").first()
    ).toBeVisible();
  });

  test("should show slide metrics for ABS Airtech Facility", async ({
    page,
  }) => {
    // Metric 1 from the first slide
    await expect(page.getByText("Thermal COP").first()).toBeVisible();
    await expect(page.getByText("4.8 High-Efficiency").first()).toBeVisible();

    // Metric 2 from the first slide
    await expect(page.getByText("Hold Pressure").first()).toBeVisible();
    await expect(
      page.getByText("450 PSI • Nitrogen Held").first()
    ).toBeVisible();
  });

  test("should show DWG references and badge text for each slide", async ({
    page,
  }) => {
    await expect(
      page.getByText("DWG // AMX-VRF-88HP").first()
    ).toBeVisible();
    await expect(
      page.getByText("LIVE COMMISSIONED SPEC").first()
    ).toBeVisible();

    await expect(
      page.getByText("DWG // AMX-BLU-76HP").first()
    ).toBeVisible();
    await expect(
      page.getByText("HEAVY ROOFTOP NETWORK").first()
    ).toBeVisible();
  });

  test("should open add slide dialog when clicking Add Hero Slide button", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /Add Hero Slide/i }).click();

    // Verify create dialog appears
    await expect(page.getByText("Add New Hero Slide")).toBeVisible();

    // Verify key form fields are present and empty
    const slideIdInput = page.locator('input[placeholder="e.g. 04"]');
    await expect(slideIdInput).toBeVisible();
    await expect(slideIdInput).toHaveValue("");

    const titleInput = page.locator(
      'input[placeholder="e.g. Endurance Technologies Facility"]'
    );
    await expect(titleInput).toBeVisible();
    await expect(titleInput).toHaveValue("");

    const dwgInput = page.locator(
      'input[placeholder="e.g. DWG // AMX-VRF-110HP"]'
    );
    await expect(dwgInput).toBeVisible();
    await expect(dwgInput).toHaveValue("");

    // Close dialog via Cancel
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByText("Add New Hero Slide")).not.toBeVisible();
  });

  test("should open edit dialog with pre-filled data when clicking pencil icon", async ({
    page,
  }) => {
    // Click edit button on the ABS Airtech slide
    const absSlide = page
      .locator(".bg-\\[\\#1e2438\\]")
      .filter({ hasText: "ABS Airtech Facility" });
    const editBtn = absSlide.locator("button").filter({ hasText: "" }).first();
    await editBtn.click();

    // Verify edit dialog appears
    await expect(page.getByText("Edit Hero Slide")).toBeVisible();

    // Verify pre-filled title
    const titleInput = page.locator(
      'input[placeholder="e.g. Endurance Technologies Facility"]'
    );
    await expect(titleInput).toHaveValue("ABS Airtech Facility");

    // Verify slide ID is disabled in edit mode
    const slideIdInput = page.locator('input[placeholder="e.g. 04"]');
    await expect(slideIdInput).toBeDisabled();

    // Close dialog
    await page.getByRole("button", { name: "Cancel" }).click();
  });

  test("should open delete confirmation when clicking trash icon", async ({
    page,
  }) => {
    // Click delete button on the first slide
    const firstSlide = page
      .locator(".bg-\\[\\#1e2438\\]")
      .filter({ hasText: "ABS Airtech Facility" });
    const deleteBtn = firstSlide.locator("button.text-red-400").first();
    await deleteBtn.click();

    // Confirm dialog should appear
    const feedbackDialog = page.locator('[role="dialog"]');
    await expect(feedbackDialog).toBeVisible({ timeout: 5000 });
    await expect(feedbackDialog).toContainText("Delete Hero Slide");
    await expect(feedbackDialog).toContainText("ABS Airtech Facility");
    await expect(feedbackDialog).toContainText("cannot be undone");
  });

  test("should navigate to hero manager from sidebar", async ({ page }) => {
    const sidebarLink = page.locator('a[href="/admin/hero"]');
    await expect(sidebarLink.first()).toBeVisible();
  });

  test("should display Published badges on all seeded slides", async ({
    page,
  }) => {
    const publishedBadges = page.getByText("Published");
    // All 3 slides are published
    await expect(publishedBadges.first()).toBeVisible();
    expect(await publishedBadges.count()).toBeGreaterThanOrEqual(3);
  });
});
