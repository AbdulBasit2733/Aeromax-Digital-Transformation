import { test, expect } from '@playwright/test';

test.describe('Aeromax Engineering Projects Catalog & Detail Pages', () => {
  test('should display project catalog at /projects with published industrial projects', async ({ page }) => {
    await page.goto('/projects');

    // Title and page heading
    await expect(page.locator('h1')).toContainText('Projects that perform.');

    // Project cards
    const projectCards = page.locator('article, a[href^="/projects/"]');
    await expect(projectCards.first()).toBeVisible();

    // Verify key projects exist in listing
    await expect(page.getByText('ABS Airtech').first()).toBeVisible();
    await expect(page.getByText('Nathfoil Project').first()).toBeVisible();
    await expect(page.getByText('Warren Remedies Pvt. Ltd.').first()).toBeVisible();
  });

  test('should navigate to ABS Airtech detail page and render engineering specs', async ({ page }) => {
    await page.goto('/projects/abs-airtech');

    // Heading matches project
    await expect(page.locator('h1')).toContainText('ABS Airtech');

    // Engineering parameters
    await expect(page.getByText('88 HP Midea VRF System', { exact: true })).toBeVisible();
    await expect(page.getByText('Chikaltha MIDC, Aurangabad').first()).toBeVisible();

    // Commissioning status tag
    await expect(page.getByText('Commercial Commissioning')).toBeVisible();

    // Back navigation link to /projects
    const backLink = page.getByRole('link', { name: /All Projects/i });
    await expect(backLink).toBeVisible();
    await backLink.click();
    await expect(page).toHaveURL(/\/projects/);
  });

  test('should navigate to Nathfoil Project detail page and render rooftop VRF specs', async ({ page }) => {
    await page.goto('/projects/nathfoil-project');

    await expect(page.locator('h1')).toContainText('Nathfoil Project');
    await expect(page.getByText('76 HP Bluestar VRF System', { exact: true })).toBeVisible();
    await expect(page.getByText('Shendra DMIC, Auric City, Aurangabad').first()).toBeVisible();
  });

  test('should navigate to Warren Remedies detail page and render cleanroom specs', async ({ page }) => {
    await page.goto('/projects/warren-remedies-pvt-ltd');

    await expect(page.locator('h1')).toContainText('Warren Remedies Pvt. Ltd.');
    await expect(page.getByText('66 HP Carrier VRF System', { exact: true })).toBeVisible();
    await expect(page.getByText('Shendra DMIC, Auric City, Aurangabad').first()).toBeVisible();
  });
});
