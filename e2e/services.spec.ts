import { test, expect } from '@playwright/test';

test.describe('Aeromax Engineering Services Dynamic Routes', () => {
  test('should render Mechanical Systems service page with ASHRAE standards', async ({ page }) => {
    await page.goto('/services/mechanical');

    await expect(page.locator('h1')).toContainText('Mechanical Systems');
    await expect(page.getByText('ASHRAE / ISHRAE / NBC Standards')).toBeVisible();
    await expect(page.getByText('Custom ductwork and ventilation airflow optimization')).toBeVisible();

    // Verify CTA to consult engineering desk
    const auditBtn = page.getByRole('link', { name: /Consult Engineering Desk/i });
    await expect(auditBtn).toBeVisible();
  });

  test('should render Electrical Infrastructure service page with IEC standards', async ({ page }) => {
    await page.goto('/services/electrical');

    await expect(page.locator('h1')).toContainText('Electrical Infrastructure');
    await expect(page.getByText('IEC / IEEE / Bureau of Indian Standards')).toBeVisible();
    await expect(page.getByText('HT/LT electrical panel design and load balancing')).toBeVisible();
  });

  test('should render Plumbing & Sanitation service page', async ({ page }) => {
    await page.goto('/services/plumbing');

    await expect(page.locator('h1')).toContainText('Plumbing & Sanitation');
    await expect(page.getByText('Uniform Plumbing Code (UPC-I) / NBC')).toBeVisible();
  });

  test('should render HVAC & VRF Climate Systems service page', async ({ page }) => {
    await page.goto('/services/hvac');

    await expect(page.locator('h1')).toContainText('HVAC & VRF Climate Systems');
    await expect(page.getByText(/Variable Refrigerant Flow \(VRF\)/i)).toBeVisible();
  });

  test('should return 404 for non-existent service slug', async ({ page }) => {
    const res = await page.goto('/services/non-existent-subsystem');
    expect(res?.status()).toBe(404);
    await expect(page.getByText(/Page Not Found/i)).toBeVisible();
  });
});
