import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting Aeromax Database Seeding...");

  // 1. Seed Admin User if not exists
  const adminEmail = process.env.ADMIN_EMAIL || "admin@aeromaxengineering.com";
  const passwordHash =
    process.env.ADMIN_PASSWORD_HASH ||
    "$2b$10$uMHVC4oAB29Hi4Z7JnSC2.N/sZncCoIxOWD02FKFVxBhCg9L/c.Ei";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        passwordHash,
        name: "Aeromax Admin",
        role: "ADMIN",
      },
    });
    console.log(`✓ Admin user created: ${adminEmail}`);
  } else {
    console.log(`- Admin user already exists: ${adminEmail}`);
  }

  // 2. Seed Projects (Legacy compatibility)
  const initialProjects = [
    {
      slug: "abs-airtech",
      title: "ABS Airtech",
      type: "88 HP Midea VRF System",
      location: "Chikaltha MIDC, Aurangabad",
      duration: "1 week",
      scope:
        "Supply, installation, and complete commissioning of an 88 HP central VRF air conditioning system for the industrial plant.",
      outcome:
        "Delivered on schedule with smooth, reliable cooling across all plant floors.",
      image: "/aeromax-hero.png",
      published: true,
      images: [
        { url: "/aeromax-hero.png", order: 0, isPrimary: true },
      ],
    },
    {
      slug: "nathfoil-project",
      title: "Nathfoil Industrial Plant",
      type: "76 HP Bluestar VRF System",
      location: "Shendra DMIC, Auric City, Aurangabad",
      duration: "3 weeks",
      scope:
        "Ducting fabrication, refrigerant piping, electrical panel setup, and testing commissioning for heavy manufacturing zones.",
      outcome:
        "Handed over on time with optimal energy efficiency and leak-proof certified piping.",
      image: "/project-nathfoil.jpg",
      published: true,
      images: [
        { url: "/project-nathfoil.jpg", order: 0, isPrimary: true },
      ],
    },
    {
      slug: "warren-remedies-pvt-ltd",
      title: "Warren Remedies Pvt. Ltd.",
      type: "66 HP Carrier VRF System",
      location: "Shendra DMIC, Auric City, Aurangabad",
      duration: "2 weeks",
      scope:
        "Cleanroom HVAC air handling unit (AHU) connection, temperature calibration, and high-efficiency VRF installation.",
      outcome:
        "Achieved strict cleanroom temperature and humidity standards with zero operational downtime.",
      image: "/project-warren.jpg",
      published: true,
      images: [
        { url: "/project-warren.jpg", order: 0, isPrimary: true },
      ],
    },
  ];

  for (const p of initialProjects) {
    const existing = await prisma.project.findUnique({
      where: { slug: p.slug },
      include: { images: true },
    });

    if (!existing) {
      await prisma.project.create({
        data: {
          slug: p.slug,
          title: p.title,
          type: p.type,
          location: p.location,
          duration: p.duration,
          scope: p.scope,
          outcome: p.outcome,
          image: p.image,
          published: p.published,
          images: {
            create: p.images.map((img) => ({
              url: img.url,
              order: img.order,
              isPrimary: img.isPrimary,
            })),
          },
        },
      });
      console.log(`✓ Project created: ${p.title}`);
    } else {
      console.log(`- Project already exists: ${p.title}`);
    }
  }

  // 3. Seed Commercial Products (Preserving original images)
  const initialProducts = [
    {
      slug: "midea-v8-vrf-system",
      title: "Midea V8 Series VRF System",
      category: "VRF & Central Air Conditioning",
      brand: "Midea",
      capacity: "88 HP Modular Capacity",
      warranty: "5 Years Compressor Warranty",
      description:
        "High-efficiency commercial Variable Refrigerant Flow (VRF) air conditioning solution with HyperLink communication technology and all-DC inverter compressors for modern commercial towers and factories.",
      keyFeatures:
        "ShieldBox enclosed electrical architecture, continuous heating during defrost, up to 1000m total piping length, smart BMS cloud control integration.",
      image: "/aeromax-hero.png",
      published: true,
      images: [
        { url: "/aeromax-hero.png", order: 0, isPrimary: true },
      ],
    },
    {
      slug: "blue-star-heavy-duty-vrf",
      title: "Blue Star Heavy-Duty VRF System",
      category: "Commercial HVAC Systems",
      brand: "Blue Star",
      capacity: "76 HP Heavy-Duty Cooling",
      warranty: "3 Years Comprehensive Warranty",
      description:
        "Heavy-duty industrial VRF systems engineered for high-ambient Indian weather conditions, featuring high-COP tandem scroll compressors and anti-corrosive gold fin coils.",
      keyFeatures:
        "Engineered for 52°C extreme ambient conditions, intelligent oil return management, low noise aero-blade fans, fast pull-down cooling.",
      image: "/project-nathfoil.jpg",
      published: true,
      images: [
        { url: "/project-nathfoil.jpg", order: 0, isPrimary: true },
      ],
    },
    {
      slug: "carrier-cleanroom-ahu-vrf",
      title: "Carrier Cleanroom AHU & VRF Package",
      category: "Pharma & Cleanroom HVAC",
      brand: "Carrier",
      capacity: "66 HP Dual-Stage VRF + AHU",
      warranty: "3 Years Unit Warranty",
      description:
        "Specialized cleanroom HVAC and Air Handling Unit (AHU) package engineered for pharmaceutical plants, precision laboratories, and electronics manufacturing facilities.",
      keyFeatures:
        "HEPA filtration compatibility, precise ±0.5°C temperature calibration, dynamic relative humidity control, airtight double-skin casing.",
      image: "/project-warren.jpg",
      published: true,
      images: [
        { url: "/project-warren.jpg", order: 0, isPrimary: true },
      ],
    },
  ];

  for (const prod of initialProducts) {
    const existing = await prisma.product.findUnique({
      where: { slug: prod.slug },
      include: { images: true },
    });

    if (!existing) {
      await prisma.product.create({
        data: {
          slug: prod.slug,
          title: prod.title,
          category: prod.category,
          brand: prod.brand,
          capacity: prod.capacity,
          warranty: prod.warranty,
          description: prod.description,
          keyFeatures: prod.keyFeatures,
          image: prod.image,
          published: prod.published,
          images: {
            create: prod.images.map((img) => ({
              url: img.url,
              order: img.order,
              isPrimary: img.isPrimary,
            })),
          },
        },
      });
      console.log(`✓ Product created: ${prod.title}`);
    } else {
      console.log(`- Product already exists: ${prod.title}`);
    }
  }

  // 4. Seed Services
  const initialServices = [
    {
      slug: "mechanical",
      title: "Mechanical Systems",
      category: "Heavy Engineering & MEP",
      overview:
        "Complete mechanical design, fabrication, and piping systems engineered for maximum durability, energy efficiency, and smooth operation across industrial and commercial facilities in Maharashtra.",
      highlights: [
        "Custom ductwork fabrication and airflow optimization",
        "Equipment vibration control and noise reduction",
        "Industrial pump and piping pressure calculations",
        "Full compliance with National Building Code and safety standards",
      ],
      standards: "NBC & Industry Engineering Standards",
      icon: "Cog",
      sortOrder: 1,
      published: true,
    },
    {
      slug: "electrical",
      title: "Electrical Infrastructure",
      category: "Power Distribution & Safety",
      overview:
        "Reliable electrical panels, power wiring, and distribution systems built to run factory machines and commercial spaces safely with minimal power loss.",
      highlights: [
        "HT/LT electrical panel design and load balancing",
        "Diesel generator and transformer integration",
        "Power quality checks and harmonic suppression",
        "Earthing pits and lightning protection grid networks",
      ],
      standards: "IS / Bureau of Indian Standards & NBC",
      icon: "Zap",
      sortOrder: 2,
      published: true,
    },
    {
      slug: "plumbing",
      title: "Plumbing & Water Systems",
      category: "Water Management & Drainage",
      overview:
        "Complete water supply, drainage, and treatment piping for industrial plants and commercial buildings, ensuring smooth water pressure and zero leakage.",
      highlights: [
        "Hydro-pneumatic booster pumping systems",
        "Water treatment (STP/ETP) pipeline connections",
        "Rainwater harvesting and storage systems",
        "Heavy-duty backflow preventers and flow meters",
      ],
      standards: "Uniform Plumbing Code (UPC-I) & NBC",
      icon: "Droplets",
      sortOrder: 3,
      published: true,
    },
    {
      slug: "hvac",
      title: "HVAC & VRF Air Conditioning",
      category: "Commercial Cooling & Ventilation",
      overview:
        "Energy-saving VRF/VRV central air conditioning systems that keep indoor areas comfortably cool while lowering monthly electricity bills.",
      highlights: [
        "VRF/VRV multi-split inverter system installation",
        "Cleanroom air filtration and ventilation ducting",
        "Central thermostat and BMS automation controls",
        "Certified installation for Carrier, Blue Star, Daikin, and Midea",
      ],
      standards: "ISHRAE & ASHRAE Guidelines",
      icon: "Wind",
      sortOrder: 4,
      published: true,
    },
    {
      slug: "green-environment-solutions",
      title: "Green Energy Solutions",
      category: "Renewable Power & Energy Saving",
      overview:
        "Eco-friendly engineering to help factories cut electricity consumption and reduce carbon footprint through solar power and heat recovery.",
      highlights: [
        "Rooftop solar panel setup and net-metering support",
        "Heat recovery ventilation and roof insulation",
        "Energy saving audits and IGBC green building assistance",
        "Water saving and recycling system planning",
      ],
      standards: "BEE Star Rating & IGBC Guidelines",
      icon: "Leaf",
      sortOrder: 5,
      published: true,
    },
  ];

  for (const s of initialServices) {
    const existing = await prisma.service.findUnique({
      where: { slug: s.slug },
    });

    if (!existing) {
      await prisma.service.create({
        data: s,
      });
      console.log(`✓ Service created: ${s.title}`);
    } else {
      console.log(`- Service already exists: ${s.title}`);
    }
  }

  // 5. Seed Hero Slides
  const initialHeroSlides = [
    {
      slideNumber: "01",
      dwg: "Product #1",
      title: "ABS Airtech Facility",
      slug: "midea-v8-vrf-system",
      type: "88 HP Midea VRF System",
      location: "Chikaltha MIDC, Aurangabad",
      image: "/aeromax-hero.png",
      metric1Label: "Cooling Efficiency",
      metric1Val: "High Energy Savings",
      metric2Label: "Testing Verification",
      metric2Val: "Leak-Proof Tested",
      badge: "Running Successfully",
      sortOrder: 0,
      published: true,
    },
    {
      slideNumber: "02",
      dwg: "Product #2",
      title: "Nathfoil Industrial Plant",
      slug: "blue-star-heavy-duty-vrf",
      type: "76 HP Bluestar Heavy VRF System",
      location: "Shendra DMIC, Auric City",
      image: "/project-nathfoil.jpg",
      metric1Label: "Delivered Capacity",
      metric1Val: "76 HP Heavy Duty",
      metric2Label: "Mounting Precision",
      metric2Val: "Vibration Controlled",
      badge: "Heavy Rooftop Setup",
      sortOrder: 1,
      published: true,
    },
    {
      slideNumber: "03",
      dwg: "Product #3",
      title: "Warren Remedies Pharma Facility",
      slug: "carrier-cleanroom-ahu-vrf",
      type: "66 HP Carrier VRF Cleanroom Network",
      location: "Shendra DMIC, Maharashtra",
      image: "/project-warren.jpg",
      metric1Label: "Air Quality Setup",
      metric1Val: "Pharma Cleanroom AHU",
      metric2Label: "Temperature Control",
      metric2Val: "±0.5°C Precision Control",
      badge: "Pharma Cleanroom Setup",
      sortOrder: 2,
      published: true,
    },
  ];

  for (const h of initialHeroSlides) {
    const existing = await prisma.heroSlide.findUnique({
      where: { slideNumber: h.slideNumber },
    });

    if (!existing) {
      await prisma.heroSlide.create({
        data: h,
      });
      console.log(`✓ Hero slide created: ${h.title}`);
    } else {
      console.log(`- Hero slide already exists: ${h.title}`);
    }
  }

  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
