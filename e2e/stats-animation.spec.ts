import { test, expect } from "@playwright/test";

test.describe("Landing Page Stats Animation & Telemetry Strip", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should display stat descriptions in the telemetry strip", async ({
    page,
  }) => {
    // These labels are always rendered regardless of animation state
    await expect(page.getByText("Delivered VRF Capacity")).toBeVisible();
    await expect(page.getByText("Nitrogen Pressure Tested")).toBeVisible();
    await expect(page.getByText("On-Time Commissioning")).toBeVisible();
    await expect(page.getByText("Structural Alignment")).toBeVisible();
  });

  test("should display animated stat final values after scrolling into view", async ({
    page,
  }) => {
    // Scroll the telemetry strip into the viewport to trigger IntersectionObserver
    await page.evaluate(() => {
      const statsGrid = document.querySelector(
        ".grid.grid-cols-2.lg\\:grid-cols-4"
      );
      if (statsGrid) {
        statsGrid.scrollIntoView({ behavior: "instant" });
      }
    });

    // Wait for the count-up animation to complete (2s duration + buffer)
    await page.waitForTimeout(3000);

    // Verify final animated values are displayed
    await expect(page.getByText("230+ HP")).toBeVisible();
    await expect(
      page.locator("#home").getByText("450 PSI", { exact: true })
    ).toBeVisible();
    await expect(page.getByText("100%")).toBeVisible();
    await expect(page.getByText("<0.5 mm")).toBeVisible();
  });

  test("should display supporting descriptions beneath each stat", async ({
    page,
  }) => {
    // Sub-descriptions under each stat
    await expect(
      page.getByText("Chikaltha MIDC & Shendra DMIC commercial installations")
    ).toBeVisible();
    await expect(
      page.getByText(
        "Zero-leak assurance across commercial refrigerant piping"
      )
    ).toBeVisible();
    await expect(
      page.getByText(
        "Turnaround on schedule with manufacturer-certified sign-off"
      )
    ).toBeVisible();
    await expect(
      page.getByText(
        "Vibration isolation and precision leveling on heavy rooftops"
      )
    ).toBeVisible();
  });

  test("should render the telemetry strip within the hero section", async ({
    page,
  }) => {
    // The stats grid lives inside the #home hero section
    const heroSection = page.locator("#home");
    const statsGrid = heroSection.locator(".grid.grid-cols-2.lg\\:grid-cols-4");
    await expect(statsGrid).toBeVisible();

    // Verify all 4 stat blocks are present
    const statBlocks = statsGrid.locator("> div");
    expect(await statBlocks.count()).toBe(4);
  });
});
