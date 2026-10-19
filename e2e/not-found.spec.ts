import { test, expect } from '@playwright/test';

test.describe('Aeromax 404 Recovery Page', () => {
  test('should render custom branded 404 page when navigating to invalid URL', async ({ page }) => {
    const response = await page.goto('/engineering-route-does-not-exist');
    expect(response?.status()).toBe(404);

    // 404 code and headline
    await expect(page.getByText('404')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Page Not Found');
    await expect(page.getByText('The engineering specification, project, or page you are looking for does not exist')).toBeVisible();

    // Recovery action buttons
    const homeBtn = page.getByRole('link', { name: /Aeromax Home/i });
    const projectsBtn = page.getByRole('link', { name: /View Projects/i });
    await expect(homeBtn).toBeVisible();
    await expect(projectsBtn).toBeVisible();

    // Click Home button and verify landing on /
    await homeBtn.click();
    await expect(page).toHaveURL('/');
  });
});
