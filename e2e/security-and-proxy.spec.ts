import { test, expect } from '@playwright/test';

test.describe('Next.js 16 Proxy Convention & Security Telemetry', () => {
  test('should redirect unauthenticated /admin access to /admin/login with callbackUrl', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login\?callbackUrl=%2Fadmin/);

    // Login page branding
    await expect(page.locator('h1')).toContainText('Aeromax Admin Portal');
    await expect(page.getByText('Authorized Personnel & Lead Management Access')).toBeVisible();
    await expect(page.getByPlaceholder('admin@aeromaxengineering.com')).toBeVisible();
    await expect(page.getByPlaceholder('••••••••••••')).toBeVisible();
  });

  test('should redirect unauthenticated /admin/inquiries access to /admin/login', async ({ page }) => {
    await page.goto('/admin/inquiries');
    await expect(page).toHaveURL(/\/admin\/login\?callbackUrl=%2Fadmin%2Finquiries/);
  });

  test('should redirect unauthenticated /admin/projects access to /admin/login', async ({ page }) => {
    await page.goto('/admin/projects');
    await expect(page).toHaveURL(/\/admin\/login\?callbackUrl=%2Fadmin%2Fprojects/);
  });

  test('should redirect unauthenticated /admin/security access to /admin/login', async ({ page }) => {
    await page.goto('/admin/security');
    await expect(page).toHaveURL(/\/admin\/login\?callbackUrl=%2Fadmin%2Fsecurity/);
  });

  test('should inject security headers on responses (X-Frame-Options, X-Content-Type-Options)', async ({ page }) => {
    const response = await page.goto('/admin/login');
    expect(response).not.toBeNull();

    const headers = response!.headers();
    expect(headers['x-frame-options']?.toUpperCase()).toBe('DENY');
    expect(headers['x-content-type-options']?.toLowerCase()).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  });

  test('should display security notices on admin login', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.getByText('Protected by rate limiting & encrypted session cookies.')).toBeVisible();
    await expect(page.getByText('Unauthorized access attempts are audited and logged.')).toBeVisible();
  });
});
