# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: landing-page.spec.ts >> Aeromax Engineering Landing Page >> should render bottom engineering performance telemetry strip
- Location: e2e\landing-page.spec.ts:56:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('230+ HP')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('230+ HP') with timeout 5000ms
  - waiting for getByText('230+ HP')

```

```yaml
- banner:
  - link "Aeromax Engineering Home":
    - /url: /
    - img "Aeromax Engineering Logo"
    - text: AEROMAX ENGINEERING
  - navigation:
    - link "About":
      - /url: /#about
    - link "Services":
      - /url: /#services
    - link "Projects":
      - /url: /projects
    - link "Our Approach":
      - /url: /#approach
    - link "Start Conversation":
      - /url: /#contact
- main:
  - img "ABS Airtech Facility"
  - img "Nathfoil Industrial Plant"
  - img "Warren Remedies Pharma Facility"
  - text: CERTIFIED MEP & HVAC ENGINEERING • AURANGABAD MIDC & SHENDRA DMIC
  - heading "Precision MEP & Industrial HVAC. Built to endure." [level=1]
  - paragraph: Aeromax Engineering executes end-to-end commercial VRF climate systems, heavy mechanical pipe routing, and industrial electrical installations engineered with zero-leak nitrogen pressure testing and thermal modeling.
  - link "Explore Commissioned Projects":
    - /url: /projects
  - link "Request Engineering Audit":
    - /url: /#contact
  - link "Capabilities":
    - /url: /#services
  - text: ISO 9001:2015 Standards 450 PSI Nitrogen Verified High-COP Inverter Tech DWG // AMX-VRF-88HP LIVE COMMISSIONED SPEC Thermal COP 4.8 High-Efficiency Hold Pressure 450 PSI • Nitrogen Held
  - link "ABS Airtech Facility 88 HP Midea VRF System":
    - /url: /projects/abs-airtech
  - text: 01 / 03
  - button "Previous Project Slide"
  - button "Next Project Slide"
  - 'button "Jump to slide 01: ABS Airtech Facility"'
  - 'button "Jump to slide 02: Nathfoil Industrial Plant"'
  - 'button "Jump to slide 03: Warren Remedies Pharma Facility"'
  - text: 0+ HP Delivered VRF Capacity
  - paragraph: Chikaltha MIDC & Shendra DMIC commercial installations
  - text: 0 PSI Nitrogen Pressure Tested
  - paragraph: Zero-leak assurance across commercial refrigerant piping
  - text: 0% On-Time Commissioning
  - paragraph: Turnaround on schedule with manufacturer-certified sign-off
  - text: <0 mm Structural Alignment
  - paragraph: Vibration isolation and precision leveling on heavy rooftops
  - text: 01 // Who We Are
  - heading "Engineering with intention." [level=2]
  - text: ISO 9001:2015 & NBC Compliant Standards
  - paragraph: We believe the best engineering is felt before it is seen. It is the confidence in a structure, the ease of climate control, and the quiet assurance that every single detail has been considered.
  - paragraph: From complex industrial infrastructure in Aurangabad MIDC and Auric Smart City to purposeful commercial spaces, Aeromax brings technical rigour, precision calculation, and execution excellence together to build systems that stand the test of time.
  - text: "[01] Precision load modeling & psychrometric analysis [02] Zero-leak 450 PSI nitrogen pressure certification"
  - link "Discover Our Approach":
    - /url: /#approach
  - text: 02 // Capabilities
  - heading "Expertise that moves you forward." [level=2]
  - paragraph: Integrated mechanical, electrical, and HVAC services engineered for peak energy efficiency, durability, and full code compliance.
  - link "CAP // 01 Mechanical Systems Advanced mechanical design, fabrication, and thermal management systems engineered for maximum efficiency, industrial durability, and seamless integration across industrial and commercial facilities. Explore Capability":
    - /url: /services/mechanical
    - text: CAP // 01
    - heading "Mechanical Systems" [level=3]
    - paragraph: Advanced mechanical design, fabrication, and thermal management systems engineered for maximum efficiency, industrial durability, and seamless integration across industrial and commercial facilities.
    - text: Explore Capability
  - link "CAP // 02 Electrical Infrastructure High-reliability electrical distribution systems tailored to power modern industrial machinery and commercial facilities with stringent safety, fault tolerance, and power factor efficiency. Explore Capability":
    - /url: /services/electrical
    - text: CAP // 02
    - heading "Electrical Infrastructure" [level=3]
    - paragraph: High-reliability electrical distribution systems tailored to power modern industrial machinery and commercial facilities with stringent safety, fault tolerance, and power factor efficiency.
    - text: Explore Capability
  - link "CAP // 03 Plumbing & Sanitation Comprehensive plumbing and fluid networks for industrial process water supply, treated wastewater, storm drainage, and sanitation, ensuring reliable pressure maintenance and environmental compliance. Explore Capability":
    - /url: /services/plumbing
    - text: CAP // 03
    - heading "Plumbing & Sanitation" [level=3]
    - paragraph: Comprehensive plumbing and fluid networks for industrial process water supply, treated wastewater, storm drainage, and sanitation, ensuring reliable pressure maintenance and environmental compliance.
    - text: Explore Capability
  - link "CAP // 04 HVAC & VRF Climate Systems State-of-the-art Variable Refrigerant Flow (VRF) and centralized chiller systems providing precision zone temperature control, indoor air quality filtration, and lower operating lifecycle costs. Explore Capability":
    - /url: /services/hvac
    - text: CAP // 04
    - heading "HVAC & VRF Climate Systems" [level=3]
    - paragraph: State-of-the-art Variable Refrigerant Flow (VRF) and centralized chiller systems providing precision zone temperature control, indoor air quality filtration, and lower operating lifecycle costs.
    - text: Explore Capability
  - link "CAP // 05 Green Environment Solutions Eco-centric engineering solutions driving industrial decarbonization through renewable energy retrofits, waste heat recovery, water conservation, and high-efficiency thermal envelopes. Explore Capability":
    - /url: /services/green-environment-solutions
    - text: CAP // 05
    - heading "Green Environment Solutions" [level=3]
    - paragraph: Eco-centric engineering solutions driving industrial decarbonization through renewable energy retrofits, waste heat recovery, water conservation, and high-efficiency thermal envelopes.
    - text: Explore Capability
  - text: 03 // Selected Portfolio
  - heading "Made to matter." [level=2]
  - link "View Complete Portfolio":
    - /url: /projects
  - link "ABS Airtech DWG // AMX-PRJ-01 88 HP Midea VRF System ABS Airtech Chikaltha MIDC, Aurangabad View Specifications":
    - /url: /projects/abs-airtech
    - img "ABS Airtech"
    - text: DWG // AMX-PRJ-01 88 HP Midea VRF System
    - heading "ABS Airtech" [level=3]
    - text: Chikaltha MIDC, Aurangabad View Specifications
  - link "Nathfoil Project DWG // AMX-PRJ-02 76 HP Bluestar VRF System Nathfoil Project Shendra DMIC, Auric City, Aurangabad View Specifications":
    - /url: /projects/nathfoil-project
    - img "Nathfoil Project"
    - text: DWG // AMX-PRJ-02 76 HP Bluestar VRF System
    - heading "Nathfoil Project" [level=3]
    - text: Shendra DMIC, Auric City, Aurangabad View Specifications
  - link "Warren Remedies Pvt. Ltd. DWG // AMX-PRJ-03 66 HP Carrier VRF System Warren Remedies Pvt. Ltd. Shendra DMIC, Auric City, Aurangabad View Specifications":
    - /url: /projects/warren-remedies-pvt-ltd
    - img "Warren Remedies Pvt. Ltd."
    - text: DWG // AMX-PRJ-03 66 HP Carrier VRF System
    - heading "Warren Remedies Pvt. Ltd." [level=3]
    - text: Shendra DMIC, Auric City, Aurangabad View Specifications
  - text: 04 // Execution Methodology
  - heading "Clear thinking. Rigorous outcomes." [level=2]
  - paragraph: Engineering excellence requires an uncompromising commitment to listening, thermodynamic and fluid dynamic modeling, and disciplined on-site verification.
  - text: PHASE 01 // AUDIT
  - heading "Listen & Model" [level=3]
  - paragraph: Every installation begins with understanding architectural constraints, occupancy loads, and heat gain calculations with certified Carrier E20-II modeling.
  - text: PHASE 02 // SPECIFY
  - heading "Calculate & Route" [level=3]
  - paragraph: We turn complexity into compliant BIM schematics, refrigerant piping maps, and structural vibration isolation details before touching a single tool on site.
  - text: PHASE 03 // VERIFY
  - heading "Commission & Sign-off" [level=3]
  - paragraph: We verify each zone with 450 PSI nitrogen hold testing, acoustic decibel checks, and formal OEM manufacturer commissioning sign-offs.
  - text: 05 // Start a Project
  - heading "Let's build something lasting." [level=2]
  - paragraph: Have an industrial MEP or VRF HVAC project in mind, or want to audit your existing facility's energy footprint? Submit your specifications directly to our engineering desk.
  - text: Operational Facilities Shendra DMIC & Chikaltha MIDC, Aurangabad, MH, India
  - link "Engineering Inquiries hello@aeromaxengineering.com":
    - /url: mailto:hello@aeromaxengineering.com
  - text: Guaranteed Turnaround Technical review & initial consultation within 24 business hours
  - heading "Engineering Consultation" [level=3]
  - paragraph: Protected with sliding-window rate limiting and secure submission handling.
  - text: FORM // SECURE-SSL Full Name *
  - textbox "e.g. Sunil Deshmukh"
  - text: Corporate Email *
  - textbox "e.g. s.deshmukh@company.com"
  - text: Contact Number
  - textbox "+91 98000 00000"
  - text: Primary Service
  - combobox:
    - option "HVAC & VRF Systems" [selected]
    - option "Mechanical Engineering"
    - option "Electrical Installations"
    - option "Plumbing & Water Systems"
    - option "Green Energy Solutions"
  - text: Project Scope & Location *
  - textbox "Outline your building size, location (e.g. Shendra DMIC), tonnage/HP requirement, or project timeline..."
  - button "Send Inquiry to Engineering Desk"
- contentinfo:
  - link "Aeromax Engineering Logo AEROMAX ENGINEERING":
    - /url: /
    - img "Aeromax Engineering Logo"
    - text: AEROMAX ENGINEERING
  - paragraph: Industrial MEP engineering, commercial VRF climate systems, and precision structural coordination built for durability across Maharashtra's manufacturing corridors.
  - text: "REGIONAL OPERATIONS: Shendra DMIC • Chikaltha MIDC • Waluj • Auric City"
  - paragraph: Capabilities
  - list:
    - listitem:
      - link "VRF Climate Systems":
        - /url: /services/hvac
    - listitem:
      - link "Mechanical Systems":
        - /url: /services/mechanical
    - listitem:
      - link "Electrical Infrastructure":
        - /url: /services/electrical
    - listitem:
      - link "Plumbing & Sanitation":
        - /url: /services/plumbing
    - listitem:
      - link "Green Energy Retrofits":
        - /url: /services/green-environment-solutions
  - paragraph: Navigation
  - list:
    - listitem:
      - link "01 Who We Are":
        - /url: /#about
    - listitem:
      - link "02 Capabilities":
        - /url: /#services
    - listitem:
      - link "03 Project Portfolio":
        - /url: /projects
    - listitem:
      - link "04 Our Approach":
        - /url: /#approach
    - listitem:
      - link "05 Consultation Desk":
        - /url: /#contact
  - paragraph: Engineering Desk
  - paragraph: Consult with our senior MEP engineering team regarding technical site specifications.
  - link "hello@aeromaxengineering.com":
    - /url: mailto:hello@aeromaxengineering.com
  - text: "RESPONSE: < 24 BUSINESS HOURS"
  - paragraph: © 2026 Aeromax Engineering Solutions. All rights reserved.
  - text: ISO 9001:2015 Standards • 450 PSI Nitrogen Verified • Built to endure.
- alert
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Aeromax Engineering Landing Page', () => {
  4  |   test.beforeEach(async ({ page }) => {
  5  |     await page.goto('/');
  6  |   });
  7  | 
  8  |   test('should render hero section with brand headlines and industrial styling', async ({ page }) => {
  9  |     // Brand title in hero
  10 |     const heading = page.locator('h1');
  11 |     await expect(heading).toBeVisible();
  12 |     await expect(heading).toContainText('Precision MEP');
  13 |     await expect(heading).toContainText('Industrial HVAC');
  14 |     await expect(heading).toContainText('Built to endure');
  15 | 
  16 |     // Live engineering status badge
  17 |     await expect(page.getByText('CERTIFIED MEP & HVAC ENGINEERING')).toBeVisible();
  18 | 
  19 |     // Primary CTA buttons
  20 |     const projectsBtn = page.getByRole('link', { name: 'Explore Commissioned Projects' });
  21 |     await expect(projectsBtn).toBeVisible();
  22 |     await expect(projectsBtn).toHaveAttribute('href', '/projects');
  23 | 
  24 |     const auditBtn = page.getByRole('link', { name: 'Request Engineering Audit' });
  25 |     await expect(auditBtn).toBeVisible();
  26 |   });
  27 | 
  28 |   test('should cycle hero slider imagery and allow manual slide navigation', async ({ page }) => {
  29 |     // Initial active slide title
  30 |     const activeProjectLink = page.locator('#home a[href^="/projects/"]').first();
  31 |     await expect(activeProjectLink).toBeVisible();
  32 | 
  33 |     // Verify slide controls (next / prev)
  34 |     const nextBtn = page.getByRole('button', { name: 'Next Project Slide' });
  35 |     const prevBtn = page.getByRole('button', { name: 'Previous Project Slide' });
  36 |     await expect(nextBtn).toBeVisible();
  37 |     await expect(prevBtn).toBeVisible();
  38 | 
  39 |     // Verify slide indicator buttons
  40 |     const slide1Btn = page.getByRole('button', { name: /Jump to slide 01/i });
  41 |     const slide2Btn = page.getByRole('button', { name: /Jump to slide 02/i });
  42 |     const slide3Btn = page.getByRole('button', { name: /Jump to slide 03/i });
  43 |     await expect(slide1Btn).toBeVisible();
  44 |     await expect(slide2Btn).toBeVisible();
  45 |     await expect(slide3Btn).toBeVisible();
  46 | 
  47 |     // Click next slide button
  48 |     await nextBtn.click();
  49 |     await expect(page.getByText(/Nathfoil Industrial Plant|Warren Remedies|ABS Airtech/i).first()).toBeVisible();
  50 | 
  51 |     // Jump to slide 03
  52 |     await slide3Btn.click();
  53 |     await expect(page.getByText('Warren Remedies Pharma Facility')).toBeVisible();
  54 |   });
  55 | 
  56 |   test('should render bottom engineering performance telemetry strip', async ({ page }) => {
> 57 |     await expect(page.getByText('230+ HP')).toBeVisible();
     |                                             ^ Error: expect(locator).toBeVisible() failed
  58 |     await expect(page.getByText('Delivered VRF Capacity')).toBeVisible();
  59 |     await expect(page.locator('#home').getByText('450 PSI', { exact: true })).toBeVisible();
  60 |     await expect(page.getByText('Nitrogen Pressure Tested')).toBeVisible();
  61 |   });
  62 | 
  63 |   test('INVIOLABLE CONSTRAINT: no admin or login links present on public landing page', async ({ page }) => {
  64 |     // Assert no visible or hidden links to /admin or /admin/login anywhere in document
  65 |     const adminLinks = page.locator('a[href="/admin"], a[href="/admin/login"], a[href^="/admin/"]');
  66 |     await expect(adminLinks).toHaveCount(0);
  67 |   });
  68 | 
  69 |   test('should display corporate header with official Aeromax logo', async ({ page }) => {
  70 |     const logo = page.locator('header img[alt="Aeromax Engineering Logo"]');
  71 |     await expect(logo).toBeVisible();
  72 | 
  73 |     // Main header links
  74 |     await expect(page.locator('header').getByRole('link', { name: 'Services' })).toBeVisible();
  75 |     await expect(page.locator('header').getByRole('link', { name: 'Projects' })).toBeVisible();
  76 |     await expect(page.locator('header').getByRole('link', { name: 'About' })).toBeVisible();
  77 |   });
  78 | 
  79 |   test('should display industrial footer with certifications and contact desk info', async ({ page }) => {
  80 |     const footer = page.locator('footer');
  81 |     await expect(footer).toBeVisible();
  82 |     await expect(footer.getByText('AEROMAX ENGINEERING').first()).toBeVisible();
  83 |     await expect(footer.getByText('hello@aeromaxengineering.com')).toBeVisible();
  84 |     await expect(footer.getByText('ISO 9001:2015')).toBeVisible();
  85 |   });
  86 | });
  87 | 
```