# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: services.spec.ts >> Aeromax Engineering Services Dynamic Routes >> should return 404 for non-existent service slug
- Location: e2e\services.spec.ts:38:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 404
Received: 200
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - img "Aeromax Engineering Logo" [ref=e5]
    - paragraph [ref=e6]: "404"
    - generic [ref=e7]:
      - heading "Page Not Found" [level=1] [ref=e8]
      - paragraph [ref=e9]: The engineering specification, project, or page you are looking for does not exist or has been relocated.
    - generic [ref=e10]:
      - link "Aeromax Home" [ref=e11] [cursor=pointer]:
        - /url: /
      - link "View Projects" [ref=e15] [cursor=pointer]:
        - /url: /projects
  - alert [ref=e18]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Aeromax Engineering Services Dynamic Routes', () => {
  4  |   test('should render Mechanical Systems service page with ASHRAE standards', async ({ page }) => {
  5  |     await page.goto('/services/mechanical');
  6  | 
  7  |     await expect(page.locator('h1')).toContainText('Mechanical Systems');
  8  |     await expect(page.getByText('ASHRAE / ISHRAE / NBC Standards')).toBeVisible();
  9  |     await expect(page.getByText('Custom ductwork and ventilation airflow optimization')).toBeVisible();
  10 | 
  11 |     // Verify CTA to consult engineering desk
  12 |     const auditBtn = page.getByRole('link', { name: /Consult Engineering Desk/i });
  13 |     await expect(auditBtn).toBeVisible();
  14 |   });
  15 | 
  16 |   test('should render Electrical Infrastructure service page with IEC standards', async ({ page }) => {
  17 |     await page.goto('/services/electrical');
  18 | 
  19 |     await expect(page.locator('h1')).toContainText('Electrical Infrastructure');
  20 |     await expect(page.getByText('IEC / IEEE / Bureau of Indian Standards')).toBeVisible();
  21 |     await expect(page.getByText('HT/LT electrical panel design and load balancing')).toBeVisible();
  22 |   });
  23 | 
  24 |   test('should render Plumbing & Sanitation service page', async ({ page }) => {
  25 |     await page.goto('/services/plumbing');
  26 | 
  27 |     await expect(page.locator('h1')).toContainText('Plumbing & Sanitation');
  28 |     await expect(page.getByText('Uniform Plumbing Code (UPC-I) / NBC')).toBeVisible();
  29 |   });
  30 | 
  31 |   test('should render HVAC & VRF Climate Systems service page', async ({ page }) => {
  32 |     await page.goto('/services/hvac');
  33 | 
  34 |     await expect(page.locator('h1')).toContainText('HVAC & VRF Climate Systems');
  35 |     await expect(page.getByText(/Variable Refrigerant Flow \(VRF\)/i)).toBeVisible();
  36 |   });
  37 | 
  38 |   test('should return 404 for non-existent service slug', async ({ page }) => {
  39 |     const res = await page.goto('/services/non-existent-subsystem');
> 40 |     expect(res?.status()).toBe(404);
     |                           ^ Error: expect(received).toBe(expected) // Object.is equality
  41 |     await expect(page.getByText(/Page Not Found/i)).toBeVisible();
  42 |   });
  43 | });
  44 | 
```