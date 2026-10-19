import { test, expect } from '@playwright/test';

test.describe('Aeromax Mobile Navigation Drawer', () => {
  test.use({ viewport: { width: 375, height: 667 } }); // Mobile viewport (iPhone SE / small mobile)

  test('should display hamburger menu on mobile and toggle open/close', async ({ page }) => {
    await page.goto('/');

    const toggleBtn = page.getByRole('button', { name: 'Toggle navigation menu' });
    await expect(toggleBtn).toBeVisible();
    await expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');

    // Click to open drawer
    await toggleBtn.click();
    await expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');

    // Verify mobile menu drawer is visible
    const mobileMenu = page.getByText('NAV // AMX-MENU');
    await expect(mobileMenu).toBeVisible();

    // Verify mobile nav links
    await expect(page.getByRole('link', { name: /01 \/\/ About/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /02 \/\/ Services/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /03 \/\/ Projects/i })).toBeVisible();

    // Click toggle button again to close
    await toggleBtn.click();
    await expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
  });

  test('should navigate to /projects when clicking mobile Projects link', async ({ page }) => {
    await page.goto('/');

    const toggleBtn = page.getByRole('button', { name: 'Toggle navigation menu' });
    await toggleBtn.click();

    const projectsLink = page.getByRole('link', { name: /03 \/\/ Projects/i });
    await projectsLink.click();

    await expect(page).toHaveURL(/\/projects/);
  });
});
