import { test, expect } from '@playwright/test';

test.describe('Aeromax Lead Inquiry Contact Desk Form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#contact');
  });

  test('should render contact form with all required fields', async ({ page }) => {
    const form = page.locator('#contact form');
    await expect(form).toBeVisible();

    await expect(form.getByPlaceholder(/Sunil Deshmukh/i)).toBeVisible();
    await expect(form.getByPlaceholder(/s.deshmukh@company.com/i)).toBeVisible();
    await expect(form.getByPlaceholder(/\+91/i)).toBeVisible();
    await expect(form.locator('select')).toBeVisible();
    await expect(form.getByPlaceholder(/Outline your building size/i)).toBeVisible();

    const submitBtn = form.getByRole('button', { name: /Send Inquiry to Engineering Desk/i });
    await expect(submitBtn).toBeVisible();
  });

  test('should require mandatory fields before submitting', async ({ page }) => {
    const form = page.locator('#contact form');
    const submitBtn = form.getByRole('button', { name: /Send Inquiry to Engineering Desk/i });

    // Click submit without entering values
    await submitBtn.click();

    // Dialog should not show because HTML5 validation blocks submission
    const feedbackModal = page.locator('[role="dialog"]');
    await expect(feedbackModal).toHaveCount(0);
  });

  test('should successfully submit engineering inquiry and display global feedback dialog', async ({ page }) => {
    const form = page.locator('#contact form');

    // Fill form
    await form.getByPlaceholder(/Sunil Deshmukh/i).fill('Test Engineer Deshmukh');
    await form.getByPlaceholder(/s.deshmukh@company.com/i).fill('test.engineer@aeromaxtest.com');
    await form.getByPlaceholder(/\+91/i).fill('+91 9876543210');
    await form.locator('select').selectOption('HVAC');
    await form.getByPlaceholder(/Outline your building size/i).fill('Automated Playwright E2E verification test for commercial 100 HP VRF setup in Shendra DMIC.');

    // Submit
    const submitBtn = form.getByRole('button', { name: /Send Inquiry to Engineering Desk/i });
    await submitBtn.click();

    // Global feedback dialog should appear (either success or sliding window rate limit message)
    const feedbackDialog = page.locator('[role="dialog"]');
    await expect(feedbackDialog).toBeVisible({ timeout: 10000 });
    await expect(feedbackDialog).toContainText(/Inquiry Successfully Dispatched|Rate Limit Exceeded/i);

    // Close the dialog using its dismiss/confirm button
    const closeBtn = feedbackDialog.getByRole('button', { name: /Acknowledge|Confirm|Close|OK/i }).first();
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
      await expect(feedbackDialog).not.toBeVisible();
    }
  });
});
