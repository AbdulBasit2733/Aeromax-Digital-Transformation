# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin-projects-crud.spec.ts >> Admin Project CRUD (Edit & Delete) >> should open edit dialog with pre-filled data when clicking pencil icon
- Location: e2e\admin-projects-crud.spec.ts:34:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Engineering Projects Catalog')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Engineering Projects Catalog') with timeout 5000ms
  - waiting for getByText('Engineering Projects Catalog')

```

```yaml
- link "Return to Website":
  - /url: /
- img "Aeromax Engineering Logo"
- heading "Aeromax Admin Portal" [level=1]
- paragraph: Authorized Personnel & Lead Management Access
- text: Administrator Email
- textbox "admin@aeromaxengineering.com"
- text: Password Bcrypt Protected
- textbox "••••••••••••"
- button
- button "Sign In to Console"
- paragraph:
  - text: Testing credentials configured in
  - code: .env.local
- button "Fill Default Admin Credentials"
- paragraph: Protected by rate limiting & encrypted session cookies.
- paragraph: Unauthorized access attempts are audited and logged.
- alert
```

# Test source

```ts
  1   | import { test, expect } from "@playwright/test";
  2   | 
  3   | test.describe("Admin Project CRUD (Edit & Delete)", () => {
  4   |   test.beforeEach(async ({ page }) => {
  5   |     // Authenticate into admin console
  6   |     await page.goto("/admin/login");
  7   |     await page.fill('input[type="email"]', "admin@aeromaxengineering.com");
  8   |     await page.fill('input[type="password"]', "Aeromax@Admin2025!");
  9   |     await page.click('button[type="submit"]');
  10  |     await page.waitForURL(/\/admin/);
  11  | 
  12  |     // Navigate to projects page and wait for content
  13  |     await page.goto("/admin/projects");
> 14  |     await expect(page.getByText("Engineering Projects Catalog")).toBeVisible();
      |                                                                  ^ Error: expect(locator).toBeVisible() failed
  15  |   });
  16  | 
  17  |   test("should display existing seeded projects in the catalog grid", async ({
  18  |     page,
  19  |   }) => {
  20  |     await expect(page.getByText("ABS Airtech").first()).toBeVisible();
  21  |     await expect(page.getByText("Nathfoil Project").first()).toBeVisible();
  22  |     await expect(
  23  |       page.getByText("Warren Remedies Pvt. Ltd.").first()
  24  |     ).toBeVisible();
  25  |   });
  26  | 
  27  |   test("should display Add Engineering Project button", async ({ page }) => {
  28  |     const addBtn = page.getByRole("button", {
  29  |       name: /Add Engineering Project/i,
  30  |     });
  31  |     await expect(addBtn).toBeVisible();
  32  |   });
  33  | 
  34  |   test("should open edit dialog with pre-filled data when clicking pencil icon", async ({
  35  |     page,
  36  |   }) => {
  37  |     // Click the edit (Pencil) button on the first project card
  38  |     const firstCard = page
  39  |       .locator(".bg-\\[\\#1e2438\\]")
  40  |       .filter({ hasText: "ABS Airtech" });
  41  |     const editBtn = firstCard.locator("button").filter({ hasText: "" }).first();
  42  |     await editBtn.click();
  43  | 
  44  |     // Wait for the edit dialog to appear
  45  |     await expect(page.getByText("Edit Engineering Project")).toBeVisible();
  46  | 
  47  |     // Verify form is pre-filled with project title
  48  |     const titleInput = page.locator(
  49  |       'input[placeholder="e.g. Endurance Technologies"]'
  50  |     );
  51  |     await expect(titleInput).toHaveValue("ABS Airtech");
  52  | 
  53  |     // Verify other pre-filled fields
  54  |     const typeInput = page.locator(
  55  |       'input[placeholder="e.g. 110 HP Daikin VRV System"]'
  56  |     );
  57  |     await expect(typeInput).toHaveValue("88 HP Midea VRF System");
  58  | 
  59  |     const locationInput = page.locator(
  60  |       'input[placeholder="e.g. Waluj MIDC, Aurangabad"]'
  61  |     );
  62  |     await expect(locationInput).toHaveValue("Chikaltha MIDC, Aurangabad");
  63  | 
  64  |     // Close dialog via Cancel
  65  |     await page.getByRole("button", { name: "Cancel" }).click();
  66  |     await expect(
  67  |       page.getByText("Edit Engineering Project")
  68  |     ).not.toBeVisible();
  69  |   });
  70  | 
  71  |   test("should open delete confirmation dialog when clicking trash icon", async ({
  72  |     page,
  73  |   }) => {
  74  |     // Find the first project card and its delete button (red-styled trash icon)
  75  |     const firstCard = page
  76  |       .locator(".bg-\\[\\#1e2438\\]")
  77  |       .filter({ hasText: "ABS Airtech" });
  78  |     const deleteBtn = firstCard.locator("button.text-red-400").first();
  79  |     await deleteBtn.click();
  80  | 
  81  |     // The global feedback confirm dialog should appear with "Delete Project" title
  82  |     const feedbackDialog = page.locator('[role="dialog"]');
  83  |     await expect(feedbackDialog).toBeVisible({ timeout: 5000 });
  84  |     await expect(feedbackDialog).toContainText("Delete Project");
  85  |     await expect(feedbackDialog).toContainText("ABS Airtech");
  86  |     await expect(feedbackDialog).toContainText("cannot be undone");
  87  |   });
  88  | 
  89  |   test("should show Published/Draft badge on project cards", async ({
  90  |     page,
  91  |   }) => {
  92  |     // All initial projects are published
  93  |     const publishedBadges = page.getByText("Published");
  94  |     await expect(publishedBadges.first()).toBeVisible();
  95  |   });
  96  | 
  97  |   test("should have View Live link opening project detail page", async ({
  98  |     page,
  99  |   }) => {
  100 |     const viewLiveLink = page
  101 |       .locator('a[href="/projects/abs-airtech"]')
  102 |       .filter({ hasText: "View Live" });
  103 |     await expect(viewLiveLink.first()).toBeVisible();
  104 |     await expect(viewLiveLink.first()).toHaveAttribute("target", "_blank");
  105 |   });
  106 | });
  107 | 
```