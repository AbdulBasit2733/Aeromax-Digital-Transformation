import { test, expect } from '@playwright/test';

test.describe('Aeromax Engineering Landing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should render hero section with brand headlines and industrial styling', async ({ page }) => {
    // Brand title in hero
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();
    await expect(heading).toContainText('Precision MEP');
    await expect(heading).toContainText('Industrial HVAC');
    await expect(heading).toContainText('Built to endure');

    // Live engineering status badge
    await expect(page.getByText('CERTIFIED MEP & HVAC ENGINEERING')).toBeVisible();

    // Primary CTA buttons
    const projectsBtn = page.getByRole('link', { name: 'Explore Commissioned Projects' });
    await expect(projectsBtn).toBeVisible();
    await expect(projectsBtn).toHaveAttribute('href', '/projects');

    const auditBtn = page.getByRole('link', { name: 'Request Engineering Audit' });
    await expect(auditBtn).toBeVisible();
  });

  test('should cycle hero slider imagery and allow manual slide navigation', async ({ page }) => {
    // Initial active slide title
    const activeProjectLink = page.locator('#home a[href^="/projects/"]').first();
    await expect(activeProjectLink).toBeVisible();

    // Verify slide controls (next / prev)
    const nextBtn = page.getByRole('button', { name: 'Next Project Slide' });
    const prevBtn = page.getByRole('button', { name: 'Previous Project Slide' });
    await expect(nextBtn).toBeVisible();
    await expect(prevBtn).toBeVisible();

    // Verify slide indicator buttons
    const slide1Btn = page.getByRole('button', { name: /Jump to slide 01/i });
    const slide2Btn = page.getByRole('button', { name: /Jump to slide 02/i });
    const slide3Btn = page.getByRole('button', { name: /Jump to slide 03/i });
    await expect(slide1Btn).toBeVisible();
    await expect(slide2Btn).toBeVisible();
    await expect(slide3Btn).toBeVisible();

    // Click next slide button
    await nextBtn.click();
    await expect(page.getByText(/Nathfoil Industrial Plant|Warren Remedies|ABS Airtech/i).first()).toBeVisible();

    // Jump to slide 03
    await slide3Btn.click();
    await expect(page.getByText('Warren Remedies Pharma Facility')).toBeVisible();
  });

  test('should render bottom engineering performance telemetry strip', async ({ page }) => {
    await expect(page.getByText('230+ HP')).toBeVisible();
    await expect(page.getByText('Delivered VRF Capacity')).toBeVisible();
    await expect(page.locator('#home').getByText('450 PSI', { exact: true })).toBeVisible();
    await expect(page.getByText('Nitrogen Pressure Tested')).toBeVisible();
  });

  test('INVIOLABLE CONSTRAINT: no admin or login links present on public landing page', async ({ page }) => {
    // Assert no visible or hidden links to /admin or /admin/login anywhere in document
    const adminLinks = page.locator('a[href="/admin"], a[href="/admin/login"], a[href^="/admin/"]');
    await expect(adminLinks).toHaveCount(0);
  });

  test('should display corporate header with official Aeromax logo', async ({ page }) => {
    const logo = page.locator('header img[alt="Aeromax Engineering Logo"]');
    await expect(logo).toBeVisible();

    // Main header links
    await expect(page.locator('header').getByRole('link', { name: 'Services' })).toBeVisible();
    await expect(page.locator('header').getByRole('link', { name: 'Projects' })).toBeVisible();
    await expect(page.locator('header').getByRole('link', { name: 'About' })).toBeVisible();
  });

  test('should display industrial footer with certifications and contact desk info', async ({ page }) => {
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
    await expect(footer.getByText('AEROMAX ENGINEERING').first()).toBeVisible();
    await expect(footer.getByText('hello@aeromaxengineering.com')).toBeVisible();
    await expect(footer.getByText('ISO 9001:2015')).toBeVisible();
  });
});
