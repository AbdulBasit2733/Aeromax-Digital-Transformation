# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin-hero-crud.spec.ts >> Admin Hero Slide Manager CRUD >> should open edit dialog with pre-filled data when clicking pencil icon
- Location: e2e\admin-hero-crud.spec.ts:89:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Hero Slide Manager')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Hero Slide Manager') with timeout 5000ms
  - waiting for getByText('Hero Slide Manager')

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
  3   | test.describe("Admin Hero Slide Manager CRUD", () => {
  4   |   test.beforeEach(async ({ page }) => {
  5   |     // Authenticate into admin console
  6   |     await page.goto("/admin/login");
  7   |     await page.fill('input[type="email"]', "admin@aeromaxengineering.com");
  8   |     await page.fill('input[type="password"]', "Aeromax@Admin2025!");
  9   |     await page.click('button[type="submit"]');
  10  |     await page.waitForURL(/\/admin/);
  11  | 
  12  |     // Navigate to hero manager and wait for content
  13  |     await page.goto("/admin/hero");
> 14  |     await expect(page.getByText("Hero Slide Manager")).toBeVisible();
      |                                                        ^ Error: expect(locator).toBeVisible() failed
  15  |   });
  16  | 
  17  |   test("should display all three seeded hero slides", async ({ page }) => {
  18  |     await expect(page.getByText("ABS Airtech Facility").first()).toBeVisible();
  19  |     await expect(
  20  |       page.getByText("Nathfoil Industrial Plant").first()
  21  |     ).toBeVisible();
  22  |     await expect(
  23  |       page.getByText("Warren Remedies Pharma Facility").first()
  24  |     ).toBeVisible();
  25  |   });
  26  | 
  27  |   test("should show slide metrics for ABS Airtech Facility", async ({
  28  |     page,
  29  |   }) => {
  30  |     // Metric 1 from the first slide
  31  |     await expect(page.getByText("Thermal COP").first()).toBeVisible();
  32  |     await expect(page.getByText("4.8 High-Efficiency").first()).toBeVisible();
  33  | 
  34  |     // Metric 2 from the first slide
  35  |     await expect(page.getByText("Hold Pressure").first()).toBeVisible();
  36  |     await expect(
  37  |       page.getByText("450 PSI • Nitrogen Held").first()
  38  |     ).toBeVisible();
  39  |   });
  40  | 
  41  |   test("should show DWG references and badge text for each slide", async ({
  42  |     page,
  43  |   }) => {
  44  |     await expect(
  45  |       page.getByText("DWG // AMX-VRF-88HP").first()
  46  |     ).toBeVisible();
  47  |     await expect(
  48  |       page.getByText("LIVE COMMISSIONED SPEC").first()
  49  |     ).toBeVisible();
  50  | 
  51  |     await expect(
  52  |       page.getByText("DWG // AMX-BLU-76HP").first()
  53  |     ).toBeVisible();
  54  |     await expect(
  55  |       page.getByText("HEAVY ROOFTOP NETWORK").first()
  56  |     ).toBeVisible();
  57  |   });
  58  | 
  59  |   test("should open add slide dialog when clicking Add Hero Slide button", async ({
  60  |     page,
  61  |   }) => {
  62  |     await page.getByRole("button", { name: /Add Hero Slide/i }).click();
  63  | 
  64  |     // Verify create dialog appears
  65  |     await expect(page.getByText("Add New Hero Slide")).toBeVisible();
  66  | 
  67  |     // Verify key form fields are present and empty
  68  |     const slideIdInput = page.locator('input[placeholder="e.g. 04"]');
  69  |     await expect(slideIdInput).toBeVisible();
  70  |     await expect(slideIdInput).toHaveValue("");
  71  | 
  72  |     const titleInput = page.locator(
  73  |       'input[placeholder="e.g. Endurance Technologies Facility"]'
  74  |     );
  75  |     await expect(titleInput).toBeVisible();
  76  |     await expect(titleInput).toHaveValue("");
  77  | 
  78  |     const dwgInput = page.locator(
  79  |       'input[placeholder="e.g. DWG // AMX-VRF-110HP"]'
  80  |     );
  81  |     await expect(dwgInput).toBeVisible();
  82  |     await expect(dwgInput).toHaveValue("");
  83  | 
  84  |     // Close dialog via Cancel
  85  |     await page.getByRole("button", { name: "Cancel" }).click();
  86  |     await expect(page.getByText("Add New Hero Slide")).not.toBeVisible();
  87  |   });
  88  | 
  89  |   test("should open edit dialog with pre-filled data when clicking pencil icon", async ({
  90  |     page,
  91  |   }) => {
  92  |     // Click edit button on the ABS Airtech slide
  93  |     const absSlide = page
  94  |       .locator(".bg-\\[\\#1e2438\\]")
  95  |       .filter({ hasText: "ABS Airtech Facility" });
  96  |     const editBtn = absSlide.locator("button").filter({ hasText: "" }).first();
  97  |     await editBtn.click();
  98  | 
  99  |     // Verify edit dialog appears
  100 |     await expect(page.getByText("Edit Hero Slide")).toBeVisible();
  101 | 
  102 |     // Verify pre-filled title
  103 |     const titleInput = page.locator(
  104 |       'input[placeholder="e.g. Endurance Technologies Facility"]'
  105 |     );
  106 |     await expect(titleInput).toHaveValue("ABS Airtech Facility");
  107 | 
  108 |     // Verify slide ID is disabled in edit mode
  109 |     const slideIdInput = page.locator('input[placeholder="e.g. 04"]');
  110 |     await expect(slideIdInput).toBeDisabled();
  111 | 
  112 |     // Close dialog
  113 |     await page.getByRole("button", { name: "Cancel" }).click();
  114 |   });
```