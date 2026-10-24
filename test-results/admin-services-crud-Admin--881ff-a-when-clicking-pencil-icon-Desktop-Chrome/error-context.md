# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin-services-crud.spec.ts >> Admin Services CRUD >> should open edit dialog with pre-filled data when clicking pencil icon
- Location: e2e\admin-services-crud.spec.ts:69:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Service Capabilities Catalog')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Service Capabilities Catalog') with timeout 5000ms
  - waiting for getByText('Service Capabilities Catalog')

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
  3   | test.describe("Admin Services CRUD", () => {
  4   |   test.beforeEach(async ({ page }) => {
  5   |     // Authenticate into admin console
  6   |     await page.goto("/admin/login");
  7   |     await page.fill('input[type="email"]', "admin@aeromaxengineering.com");
  8   |     await page.fill('input[type="password"]', "Aeromax@Admin2025!");
  9   |     await page.click('button[type="submit"]');
  10  |     await page.waitForURL(/\/admin/);
  11  | 
  12  |     // Navigate to services page and wait for content
  13  |     await page.goto("/admin/services");
  14  |     await expect(
  15  |       page.getByText("Service Capabilities Catalog")
> 16  |     ).toBeVisible();
      |       ^ Error: expect(locator).toBeVisible() failed
  17  |   });
  18  | 
  19  |   test("should display all seeded services in the catalog grid", async ({
  20  |     page,
  21  |   }) => {
  22  |     await expect(page.getByText("Mechanical Systems").first()).toBeVisible();
  23  |     await expect(
  24  |       page.getByText("Electrical Infrastructure").first()
  25  |     ).toBeVisible();
  26  |     await expect(
  27  |       page.getByText("Plumbing & Sanitation").first()
  28  |     ).toBeVisible();
  29  |     await expect(
  30  |       page.getByText("HVAC & VRF Climate Systems").first()
  31  |     ).toBeVisible();
  32  |     await expect(
  33  |       page.getByText("Green Environment Solutions").first()
  34  |     ).toBeVisible();
  35  |   });
  36  | 
  37  |   test("should open add service dialog when clicking Add Service button", async ({
  38  |     page,
  39  |   }) => {
  40  |     await page.getByRole("button", { name: /Add Service/i }).click();
  41  | 
  42  |     // Verify the create dialog appears
  43  |     await expect(page.getByText("Add New Service Capability")).toBeVisible();
  44  | 
  45  |     // Verify form fields are present and empty
  46  |     const titleInput = page.locator(
  47  |       'input[placeholder="e.g. Mechanical Systems"]'
  48  |     );
  49  |     await expect(titleInput).toBeVisible();
  50  |     await expect(titleInput).toHaveValue("");
  51  | 
  52  |     const categoryInput = page.locator(
  53  |       'input[placeholder="e.g. Heavy Engineering & MEP"]'
  54  |     );
  55  |     await expect(categoryInput).toBeVisible();
  56  |     await expect(categoryInput).toHaveValue("");
  57  | 
  58  |     // Verify icon selector is visible (6 icon options)
  59  |     const iconButtons = page.locator("button").filter({ hasText: /^(Cog|Zap|Droplets|Wind|Leaf|Layers)$/ });
  60  |     await expect(iconButtons.first()).toBeVisible();
  61  | 
  62  |     // Close dialog via Cancel
  63  |     await page.getByRole("button", { name: "Cancel" }).click();
  64  |     await expect(
  65  |       page.getByText("Add New Service Capability")
  66  |     ).not.toBeVisible();
  67  |   });
  68  | 
  69  |   test("should open edit dialog with pre-filled data when clicking pencil icon", async ({
  70  |     page,
  71  |   }) => {
  72  |     // Click edit button on the Mechanical Systems card
  73  |     const mechCard = page
  74  |       .locator(".bg-\\[\\#1e2438\\]")
  75  |       .filter({ hasText: "Mechanical Systems" });
  76  |     const editBtn = mechCard.locator("button").filter({ hasText: "" }).first();
  77  |     await editBtn.click();
  78  | 
  79  |     // Verify edit dialog appears
  80  |     await expect(page.getByText("Edit Service Capability")).toBeVisible();
  81  | 
  82  |     // Verify pre-filled title
  83  |     const titleInput = page.locator(
  84  |       'input[placeholder="e.g. Mechanical Systems"]'
  85  |     );
  86  |     await expect(titleInput).toHaveValue("Mechanical Systems");
  87  | 
  88  |     // Close dialog
  89  |     await page.getByRole("button", { name: "Cancel" }).click();
  90  |   });
  91  | 
  92  |   test("should open delete confirmation when clicking trash icon", async ({
  93  |     page,
  94  |   }) => {
  95  |     // Click delete button on the first service card
  96  |     const firstCard = page
  97  |       .locator(".bg-\\[\\#1e2438\\]")
  98  |       .filter({ hasText: "Mechanical Systems" });
  99  |     const deleteBtn = firstCard.locator("button.text-red-400").first();
  100 |     await deleteBtn.click();
  101 | 
  102 |     // Confirm dialog should appear
  103 |     const feedbackDialog = page.locator('[role="dialog"]');
  104 |     await expect(feedbackDialog).toBeVisible({ timeout: 5000 });
  105 |     await expect(feedbackDialog).toContainText("Delete Service");
  106 |     await expect(feedbackDialog).toContainText("Mechanical Systems");
  107 |     await expect(feedbackDialog).toContainText("cannot be undone");
  108 |   });
  109 | 
  110 |   test("should navigate to services from sidebar", async ({ page }) => {
  111 |     // Verify the sidebar has Services link and it is active
  112 |     const sidebarLink = page.locator('a[href="/admin/services"]');
  113 |     await expect(sidebarLink.first()).toBeVisible();
  114 |   });
  115 | 
  116 |   test("should show service categories and Published badges", async ({
```