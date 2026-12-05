import { prisma } from "@/lib/prisma";

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  service: string;
  message: string;
  status: "new" | "reviewed" | "responded" | "archived";
  createdAt: string;
}

export interface ProjectImage {
  id: string;
  url: string;
  order: number;
  isPrimary: boolean;
}

export interface ProjectItem {
  slug: string;
  title: string;
  type: string;
  location: string;
  duration: string;
  scope: string;
  outcome: string;
  image: string; // Legacy field / Cover photo URL
  images?: ProjectImage[]; // Multi-image gallery support
  published: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  order: number;
  isPrimary: boolean;
}

export interface ProductItem {
  slug: string;
  title: string;
  modelNumber?: string;
  category: string;
  brand: string;
  capacity: string;
  warranty: string;
  description: string;
  keyFeatures: string;
  image: string;
  images?: ProductImage[];
  published: boolean;
}

export interface ServiceItem {
  slug: string;
  title: string;
  category: string;
  overview: string;
  highlights: string[];
  standards: string;
  icon: string;
  image?: string;
  sortOrder: number;
  published: boolean;
}

export interface HeroSlideItem {
  id: string;
  dwg: string;
  title: string;
  slug: string;
  targetType?: "project" | "product";
  type: string;
  location: string;
  image: string;
  metric1Label: string;
  metric1Val: string;
  metric2Label: string;
  metric2Val: string;
  badge: string;
  sortOrder: number;
  published: boolean;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  event: "login_success" | "login_failed" | "rate_limited" | "inquiry_received" | "status_updated";
  ip: string;
  detail: string;
}

interface RawProductWithModel {
  modelNumber?: string | null;
}

interface RawServiceWithImage {
  image?: string | null;
}

interface RawHeroSlideWithType {
  targetType?: string | null;
}

// Global in-memory storage persisted across hot-reloads in Node runtime
declare global {
  var __aeromaxInquiries: Inquiry[] | undefined;
  var __aeromaxProjects: ProjectItem[] | undefined;
  var __aeromaxProducts: ProductItem[] | undefined;
  var __aeromaxServices: ServiceItem[] | undefined;
  var __aeromaxHeroSlides: HeroSlideItem[] | undefined;
  var __aeromaxSecurityLogs: SecurityLog[] | undefined;
}

const initialProjects: ProjectItem[] = [
  {
    slug: "abs-airtech",
    title: "ABS Airtech",
    type: "88 HP Midea VRF System",
    location: "Chikalthana MIDC, Chhatrapati Sambhajinagar (Aurangabad)",
    duration: "1 week",
    scope: "Supply, installation, and complete commissioning of an 88 HP central VRF air conditioning system for the industrial plant.",
    outcome: "Delivered on schedule with smooth, reliable cooling across all plant floors.",
    image: "/aeromax-hero.png",
    images: [
      { id: "img-abs-1", url: "/aeromax-hero.png", order: 0, isPrimary: true },
    ],
    published: true,
  },
  {
    slug: "nathfoil-project",
    title: "Nathfoil Industrial Plant",
    type: "76 HP Bluestar VRF System",
    location: "Shendra DMIC, Auric City, Aurangabad",
    duration: "3 weeks",
    scope: "Ducting fabrication, refrigerant piping, electrical panel setup, and testing commissioning for heavy manufacturing zones.",
    outcome: "Handed over on time with optimal energy efficiency and leak-proof certified piping.",
    image: "/project-nathfoil.jpg",
    images: [
      { id: "img-nath-1", url: "/project-nathfoil.jpg", order: 0, isPrimary: true },
    ],
    published: true,
  },
  {
    slug: "warren-remedies-pvt-ltd",
    title: "Warren Remedies Pvt. Ltd.",
    type: "66 HP Carrier VRF System",
    location: "Shendra DMIC, Auric City, Aurangabad",
    duration: "2 weeks",
    scope: "Cleanroom HVAC air handling unit (AHU) connection, temperature calibration, and high-efficiency VRF installation.",
    outcome: "Achieved strict cleanroom temperature and humidity standards with zero operational downtime.",
    image: "/project-warren.jpg",
    images: [
      { id: "img-war-1", url: "/project-warren.jpg", order: 0, isPrimary: true },
    ],
    published: true,
  },
];

const initialProducts: ProductItem[] = [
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
    images: [
      { id: "p-img-1", url: "/aeromax-hero.png", order: 0, isPrimary: true },
    ],
    published: true,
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
    images: [
      { id: "p-img-2", url: "/project-nathfoil.jpg", order: 0, isPrimary: true },
    ],
    published: true,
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
    images: [
      { id: "p-img-3", url: "/project-warren.jpg", order: 0, isPrimary: true },
    ],
    published: true,
  },
];

const initialServices: ServiceItem[] = [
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

const initialInquiries: Inquiry[] = [
  {
    id: "inq-101",
    name: "Rajesh Sharma",
    email: "rajesh@midc-tech.in",
    phone: "+91 98220 12345",
    service: "HVAC",
    message: "Requirement for 120 HP centralized VRF HVAC system at our new manufacturing unit in Waluj MIDC.",
    status: "new",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: "inq-102",
    name: "Sunil Deshmukh",
    email: "s.deshmukh@auricbuilders.com",
    phone: "+91 94231 67890",
    service: "Electrical & Plumbing",
    message: "Seeking complete MEP tender execution for a commercial IT tower in Auric Smart City.",
    status: "reviewed",
    createdAt: new Date(Date.now() - 3600000 * 26).toISOString(),
  },
];

const initialHeroSlides: HeroSlideItem[] = [
  {
    id: "01",
    dwg: "Project #1",
    title: "ABS Airtech Facility",
    slug: "abs-airtech",
    targetType: "project",
    type: "88 HP Midea VRF System",
    location: "Chikalthana MIDC, Chhatrapati Sambhajinagar (Aurangabad)",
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
    id: "02",
    dwg: "Project #2",
    title: "Nathfoil Industrial Plant",
    slug: "nathfoil-project",
    targetType: "project",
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
    id: "03",
    dwg: "Project #3",
    title: "Warren Remedies Pharma Facility",
    slug: "warren-remedies-pvt-ltd",
    targetType: "project",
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

const initialLogs: SecurityLog[] = [
  {
    id: "log-1",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    event: "login_success",
    ip: "127.0.0.1",
    detail: "Admin login successful for admin@aeromaxengineering.com",
  },
];

export const store = {
  // In-memory accessor helpers
  getInMemoryInquiries(): Inquiry[] {
    if (!global.__aeromaxInquiries) {
      global.__aeromaxInquiries = [...initialInquiries];
    }
    return global.__aeromaxInquiries;
  },

  getInMemoryProjects(): ProjectItem[] {
    if (!global.__aeromaxProjects) {
      global.__aeromaxProjects = [...initialProjects];
    }
    return global.__aeromaxProjects;
  },

  getInMemoryProducts(): ProductItem[] {
    if (!global.__aeromaxProducts) {
      global.__aeromaxProducts = [...initialProducts];
    }
    return global.__aeromaxProducts;
  },

  getInMemoryServices(): ServiceItem[] {
    if (!global.__aeromaxServices) {
      global.__aeromaxServices = [...initialServices];
    }
    return global.__aeromaxServices;
  },

  getInMemoryHeroSlides(): HeroSlideItem[] {
    if (!global.__aeromaxHeroSlides) {
      global.__aeromaxHeroSlides = [...initialHeroSlides];
    }
    return global.__aeromaxHeroSlides;
  },

  // --------------------------------------------------------------------------
  // Inquiries
  // --------------------------------------------------------------------------
  async getInquiries(): Promise<Inquiry[]> {
    if (process.env.DATABASE_URL) {
      try {
        const dbItems = await prisma.inquiry.findMany({
          orderBy: { createdAt: "desc" },
        });
        if (dbItems.length > 0) {
          return dbItems.map((i) => ({
            id: i.id,
            name: i.name,
            email: i.email,
            phone: i.phone,
            service: i.service,
            message: i.message,
            status: i.status.toLowerCase() as Inquiry["status"],
            createdAt: i.createdAt.toISOString(),
          }));
        }
      } catch (err) {
        console.warn("DB getInquiries fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }
    return this.getInMemoryInquiries();
  },

  async addInquiry(data: Omit<Inquiry, "id" | "status" | "createdAt">): Promise<Inquiry> {
    const newInquiry: Inquiry = {
      id: `inq-${Date.now()}`,
      ...data,
      status: "new",
      createdAt: new Date().toISOString(),
    };

    const inMem = this.getInMemoryInquiries();
    inMem.unshift(newInquiry);
    await this.addSecurityLog("inquiry_received", "127.0.0.1", `New inquiry from ${data.email} (${data.service})`);

    if (process.env.DATABASE_URL) {
      try {
        await prisma.inquiry.create({
          data: {
            id: newInquiry.id,
            name: newInquiry.name,
            email: newInquiry.email,
            phone: newInquiry.phone || null,
            service: newInquiry.service,
            message: newInquiry.message,
            status: "NEW",
          },
        });
      } catch (err) {
        console.warn("DB addInquiry fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return newInquiry;
  },

  async updateInquiryStatus(id: string, status: Inquiry["status"]): Promise<boolean> {
    const inMem = this.getInMemoryInquiries();
    const item = inMem.find((i) => i.id === id);
    if (item) {
      item.status = status;
    }
    await this.addSecurityLog("status_updated", "127.0.0.1", `Inquiry ${id} status changed to ${status}`);

    if (process.env.DATABASE_URL) {
      try {
        const prismaStatus = status.toUpperCase() as "NEW" | "REVIEWED" | "RESPONDED" | "ARCHIVED";
        await prisma.inquiry.update({
          where: { id },
          data: { status: prismaStatus },
        });
        return true;
      } catch (err) {
        console.warn("DB updateInquiryStatus notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return item !== undefined;
  },

  // --------------------------------------------------------------------------
  // Projects
  // --------------------------------------------------------------------------
  async getProjects(): Promise<ProjectItem[]> {
    if (process.env.DATABASE_URL) {
      try {
        const dbProjects = await prisma.project.findMany({
          include: { images: { orderBy: { order: "asc" } } },
          orderBy: { createdAt: "desc" },
        });

        if (dbProjects.length > 0) {
          return dbProjects.map((p) => {
            const primaryImg = p.images.find((img) => img.isPrimary) || p.images[0];
            const cover = primaryImg?.url || p.image || "/aeromax-hero.png";
            return {
              slug: p.slug,
              title: p.title,
              type: p.type,
              location: p.location,
              duration: p.duration,
              scope: p.scope,
              outcome: p.outcome,
              image: cover,
              images: p.images.map((img) => ({
                id: img.id,
                url: img.url,
                order: img.order,
                isPrimary: img.isPrimary,
              })),
              published: p.published,
            };
          });
        }
      } catch (err) {
        console.warn("DB getProjects fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }
    return this.getInMemoryProjects();
  },

  async getProjectBySlug(slug: string): Promise<ProjectItem | undefined> {
    if (process.env.DATABASE_URL) {
      try {
        const p = await prisma.project.findUnique({
          where: { slug },
          include: { images: { orderBy: { order: "asc" } } },
        });
        if (p) {
          const primaryImg = p.images.find((img) => img.isPrimary) || p.images[0];
          const cover = primaryImg?.url || p.image || "/aeromax-hero.png";
          return {
            slug: p.slug,
            title: p.title,
            type: p.type,
            location: p.location,
            duration: p.duration,
            scope: p.scope,
            outcome: p.outcome,
            image: cover,
            images: p.images.map((img) => ({
              id: img.id,
              url: img.url,
              order: img.order,
              isPrimary: img.isPrimary,
            })),
            published: p.published,
          };
        }
      } catch (err) {
        console.warn("DB getProjectBySlug fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }
    return this.getInMemoryProjects().find((p) => p.slug === slug);
  },

  async addProject(project: ProjectItem): Promise<ProjectItem> {
    const inMem = this.getInMemoryProjects();
    const existingIdx = inMem.findIndex((p) => p.slug === project.slug);
    if (existingIdx >= 0) {
      inMem[existingIdx] = project;
    } else {
      inMem.unshift(project);
    }

    if (process.env.DATABASE_URL) {
      try {
        const primaryImg = project.images?.find((i) => i.isPrimary) || project.images?.[0];
        const cover = primaryImg?.url || project.image || "/aeromax-hero.png";

        const created = await prisma.project.create({
          data: {
            slug: project.slug,
            title: project.title,
            type: project.type,
            location: project.location,
            duration: project.duration,
            scope: project.scope,
            outcome: project.outcome,
            image: cover,
            published: project.published,
            images: project.images && project.images.length > 0
              ? {
                  create: project.images.map((img, idx) => ({
                    url: img.url,
                    order: idx,
                    isPrimary: primaryImg ? img.url === primaryImg.url : idx === 0,
                  })),
                }
              : undefined,
          },
          include: { images: { orderBy: { order: "asc" } } },
        });

        return {
          slug: created.slug,
          title: created.title,
          type: created.type,
          location: created.location,
          duration: created.duration,
          scope: created.scope,
          outcome: created.outcome,
          image: created.image,
          images: created.images.map((img) => ({
            id: img.id,
            url: img.url,
            order: img.order,
            isPrimary: img.isPrimary,
          })),
          published: created.published,
        };
      } catch (err) {
        console.warn("DB addProject sync notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return project;
  },

  async updateProject(slug: string, updates: Partial<Omit<ProjectItem, "slug">>): Promise<ProjectItem | null> {
    const inMem = this.getInMemoryProjects();
    const project = inMem.find((p) => p.slug === slug);
    if (project) {
      Object.assign(project, updates);
    }

    if (process.env.DATABASE_URL) {
      try {
        const { images: updatedImages, ...scalarUpdates } = updates;

        // Perform transactional update for scalars and image relations
        const dbProject = await prisma.project.findUnique({
          where: { slug },
          include: { images: true },
        });

        if (!dbProject) return project || null;

        await prisma.$transaction(async (tx) => {
          if (Object.keys(scalarUpdates).length > 0) {
            await tx.project.update({
              where: { slug },
              data: scalarUpdates,
            });
          }

          if (updatedImages !== undefined) {
            await tx.projectImage.deleteMany({ where: { projectId: dbProject.id } });
            if (updatedImages.length > 0) {
              const primaryImg = updatedImages.find((i) => i.isPrimary) || updatedImages[0];
              await tx.projectImage.createMany({
                data: updatedImages.map((img, idx) => ({
                  projectId: dbProject.id,
                  url: img.url,
                  order: idx,
                  isPrimary: primaryImg ? img.url === primaryImg.url : idx === 0,
                })),
              });
              await tx.project.update({
                where: { id: dbProject.id },
                data: { image: primaryImg.url },
              });
            }
          }
        });

        const refreshed = await prisma.project.findUnique({
          where: { slug },
          include: { images: { orderBy: { order: "asc" } } },
        });

        if (refreshed) {
          const res: ProjectItem = {
            slug: refreshed.slug,
            title: refreshed.title,
            type: refreshed.type,
            location: refreshed.location,
            duration: refreshed.duration,
            scope: refreshed.scope,
            outcome: refreshed.outcome,
            image: refreshed.image,
            images: refreshed.images.map((img) => ({
              id: img.id,
              url: img.url,
              order: img.order,
              isPrimary: img.isPrimary,
            })),
            published: refreshed.published,
          };
          if (project) Object.assign(project, res);
          return res;
        }
      } catch (err) {
        console.warn("DB updateProject sync notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return project || null;
  },

  async deleteProject(slug: string): Promise<boolean> {
    const inMem = this.getInMemoryProjects();
    const idx = inMem.findIndex((p) => p.slug === slug);
    if (idx >= 0) {
      inMem.splice(idx, 1);
    }

    if (process.env.DATABASE_URL) {
      try {
        await prisma.project.delete({
          where: { slug },
        });
        return true;
      } catch (err) {
        console.warn("DB deleteProject notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return idx >= 0;
  },

  // --------------------------------------------------------------------------
  // Products
  // --------------------------------------------------------------------------
  async getProducts(): Promise<ProductItem[]> {
    if (process.env.DATABASE_URL) {
      try {
        const dbProducts = await prisma.product.findMany({
          include: { images: { orderBy: { order: "asc" } } },
          orderBy: { createdAt: "desc" },
        });

        if (dbProducts.length > 0) {
          return dbProducts.map((p) => {
            const primaryImg = p.images.find((img) => img.isPrimary) || p.images[0];
            const cover = primaryImg?.url || p.image || "/aeromax-hero.png";
            return {
              slug: p.slug,
              title: p.title,
              modelNumber: (p as unknown as RawProductWithModel).modelNumber ?? undefined,
              category: p.category,
              brand: p.brand,
              capacity: p.capacity,
              warranty: p.warranty,
              description: p.description,
              keyFeatures: p.keyFeatures,
              image: cover,
              images: p.images.map((img) => ({
                id: img.id,
                url: img.url,
                order: img.order,
                isPrimary: img.isPrimary,
              })),
              published: p.published,
            };
          });
        }
      } catch (err) {
        console.warn("DB getProducts fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }
    return this.getInMemoryProducts();
  },

  async getProductBySlug(slug: string): Promise<ProductItem | undefined> {
    if (process.env.DATABASE_URL) {
      try {
        const p = await prisma.product.findUnique({
          where: { slug },
          include: { images: { orderBy: { order: "asc" } } },
        });
        if (p) {
          const primaryImg = p.images.find((img) => img.isPrimary) || p.images[0];
          const cover = primaryImg?.url || p.image || "/aeromax-hero.png";
          return {
            slug: p.slug,
            title: p.title,
            modelNumber: (p as unknown as RawProductWithModel).modelNumber ?? undefined,
            category: p.category,
            brand: p.brand,
            capacity: p.capacity,
            warranty: p.warranty,
            description: p.description,
            keyFeatures: p.keyFeatures,
            image: cover,
            images: p.images.map((img) => ({
              id: img.id,
              url: img.url,
              order: img.order,
              isPrimary: img.isPrimary,
            })),
            published: p.published,
          };
        }
      } catch (err) {
        console.warn("DB getProductBySlug fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }
    return this.getInMemoryProducts().find((p) => p.slug === slug);
  },

  async addProduct(product: ProductItem): Promise<ProductItem> {
    const inMem = this.getInMemoryProducts();
    const existingIdx = inMem.findIndex((p) => p.slug === product.slug);
    if (existingIdx >= 0) {
      inMem[existingIdx] = product;
    } else {
      inMem.unshift(product);
    }

    if (process.env.DATABASE_URL) {
      try {
        const primaryImg = product.images?.find((i) => i.isPrimary) || product.images?.[0];
        const cover = primaryImg?.url || product.image || "/aeromax-hero.png";

        const created = await prisma.product.create({
          data: {
            slug: product.slug,
            title: product.title,
            modelNumber: product.modelNumber,
            category: product.category,
            brand: product.brand,
            capacity: product.capacity,
            warranty: product.warranty,
            description: product.description,
            keyFeatures: product.keyFeatures,
            image: cover,
            published: product.published,
            images: product.images && product.images.length > 0
              ? {
                  create: product.images.map((img, idx) => ({
                    url: img.url,
                    order: idx,
                    isPrimary: primaryImg ? img.url === primaryImg.url : idx === 0,
                  })),
                }
              : undefined,
          },
          include: { images: { orderBy: { order: "asc" } } },
        });

        return {
          slug: created.slug,
          title: created.title,
          modelNumber: (created as unknown as RawProductWithModel).modelNumber ?? undefined,
          category: created.category,
          brand: created.brand,
          capacity: created.capacity,
          warranty: created.warranty,
          description: created.description,
          keyFeatures: created.keyFeatures,
          image: created.image,
          images: created.images.map((img) => ({
            id: img.id,
            url: img.url,
            order: img.order,
            isPrimary: img.isPrimary,
          })),
          published: created.published,
        };
      } catch (err) {
        console.warn("DB addProduct sync notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return product;
  },

  async updateProduct(slug: string, updates: Partial<Omit<ProductItem, "slug">>): Promise<ProductItem | null> {
    const inMem = this.getInMemoryProducts();
    const product = inMem.find((p) => p.slug === slug);
    if (product) {
      Object.assign(product, updates);
    }

    if (process.env.DATABASE_URL) {
      try {
        const { images: updatedImages, ...scalarUpdates } = updates;

        const dbProduct = await prisma.product.findUnique({
          where: { slug },
          include: { images: true },
        });

        if (!dbProduct) return product || null;

        await prisma.$transaction(async (tx) => {
          if (Object.keys(scalarUpdates).length > 0) {
            await tx.product.update({
              where: { slug },
              data: scalarUpdates,
            });
          }

          if (updatedImages !== undefined) {
            await tx.productImage.deleteMany({ where: { productId: dbProduct.id } });
            if (updatedImages.length > 0) {
              const primaryImg = updatedImages.find((i) => i.isPrimary) || updatedImages[0];
              await tx.productImage.createMany({
                data: updatedImages.map((img, idx) => ({
                  productId: dbProduct.id,
                  url: img.url,
                  order: idx,
                  isPrimary: primaryImg ? img.url === primaryImg.url : idx === 0,
                })),
              });
              await tx.product.update({
                where: { id: dbProduct.id },
                data: { image: primaryImg.url },
              });
            }
          }
        });

        const refreshed = await prisma.product.findUnique({
          where: { slug },
          include: { images: { orderBy: { order: "asc" } } },
        });

        if (refreshed) {
          const res: ProductItem = {
            slug: refreshed.slug,
            title: refreshed.title,
            modelNumber: (refreshed as unknown as RawProductWithModel).modelNumber ?? undefined,
            category: refreshed.category,
            brand: refreshed.brand,
            capacity: refreshed.capacity,
            warranty: refreshed.warranty,
            description: refreshed.description,
            keyFeatures: refreshed.keyFeatures,
            image: refreshed.image,
            images: refreshed.images.map((img) => ({
              id: img.id,
              url: img.url,
              order: img.order,
              isPrimary: img.isPrimary,
            })),
            published: refreshed.published,
          };
          if (product) Object.assign(product, res);
          return res;
        }
      } catch (err) {
        console.warn("DB updateProduct sync notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return product || null;
  },

  async deleteProduct(slug: string): Promise<boolean> {
    const inMem = this.getInMemoryProducts();
    const idx = inMem.findIndex((p) => p.slug === slug);
    if (idx >= 0) {
      inMem.splice(idx, 1);
    }

    if (process.env.DATABASE_URL) {
      try {
        await prisma.product.delete({
          where: { slug },
        });
        return true;
      } catch (err) {
        console.warn("DB deleteProduct notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return idx >= 0;
  },

  // --------------------------------------------------------------------------
  // Services
  // --------------------------------------------------------------------------
  async getServices(): Promise<ServiceItem[]> {
    if (process.env.DATABASE_URL) {
      try {
        const dbServices = await prisma.service.findMany({
          orderBy: { sortOrder: "asc" },
        });
        if (dbServices.length > 0) {
          return dbServices.map((s) => ({
            slug: s.slug,
            title: s.title,
            category: s.category,
            overview: s.overview,
            highlights: s.highlights,
            standards: s.standards,
            icon: s.icon,
            image: (s as unknown as RawServiceWithImage).image || "/aeromax-hero.png",
            sortOrder: s.sortOrder,
            published: s.published,
          }));
        }
      } catch (err) {
        console.warn("DB getServices fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }
    return this.getInMemoryServices();
  },

  async getServiceBySlug(slug: string): Promise<ServiceItem | undefined> {
    if (process.env.DATABASE_URL) {
      try {
        const s = await prisma.service.findUnique({
          where: { slug },
        });
        if (s) {
          return {
            slug: s.slug,
            title: s.title,
            category: s.category,
            overview: s.overview,
            highlights: s.highlights,
            standards: s.standards,
            icon: s.icon,
            image: (s as unknown as RawServiceWithImage).image || "/aeromax-hero.png",
            sortOrder: s.sortOrder,
            published: s.published,
          };
        }
      } catch (err) {
        console.warn("DB getServiceBySlug fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }
    return this.getInMemoryServices().find((s) => s.slug === slug);
  },

  async addService(service: ServiceItem): Promise<ServiceItem> {
    const inMem = this.getInMemoryServices();
    const existingIdx = inMem.findIndex((s) => s.slug === service.slug);
    if (existingIdx >= 0) {
      inMem[existingIdx] = service;
    } else {
      inMem.push(service);
    }

    if (process.env.DATABASE_URL) {
      try {
        await prisma.service.create({
          data: {
            slug: service.slug,
            title: service.title,
            category: service.category,
            overview: service.overview,
            highlights: service.highlights,
            standards: service.standards,
            icon: service.icon,
            image: service.image || "/aeromax-hero.png",
            sortOrder: service.sortOrder,
            published: service.published,
          },
        });
      } catch (err) {
        console.warn("DB addService notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return service;
  },

  async updateService(slug: string, updates: Partial<Omit<ServiceItem, "slug">>): Promise<ServiceItem | null> {
    const inMem = this.getInMemoryServices();
    const service = inMem.find((s) => s.slug === slug);
    if (service) {
      Object.assign(service, updates);
    }

    if (process.env.DATABASE_URL) {
      try {
        const updated = await prisma.service.update({
          where: { slug },
          data: updates,
        });
        return {
          slug: updated.slug,
          title: updated.title,
          category: updated.category,
          overview: updated.overview,
          highlights: updated.highlights,
          standards: updated.standards,
          icon: updated.icon,
          image: (updated as unknown as RawServiceWithImage).image || "/aeromax-hero.png",
          sortOrder: updated.sortOrder,
          published: updated.published,
        };
      } catch (err) {
        console.warn("DB updateService notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return service || null;
  },

  async deleteService(slug: string): Promise<boolean> {
    const inMem = this.getInMemoryServices();
    const idx = inMem.findIndex((s) => s.slug === slug);
    if (idx >= 0) {
      inMem.splice(idx, 1);
    }

    if (process.env.DATABASE_URL) {
      try {
        await prisma.service.delete({
          where: { slug },
        });
        return true;
      } catch (err) {
        console.warn("DB deleteService notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return idx >= 0;
  },

  // --------------------------------------------------------------------------
  // Hero Slides
  // --------------------------------------------------------------------------
  async getHeroSlides(): Promise<HeroSlideItem[]> {
    if (process.env.DATABASE_URL) {
      try {
        const dbSlides = await prisma.heroSlide.findMany({
          orderBy: { sortOrder: "asc" },
        });
        if (dbSlides.length > 0) {
          return dbSlides.map((s) => ({
            id: s.slideNumber,
            dwg: s.dwg,
            title: s.title,
            slug: s.slug,
            targetType: ((s as unknown as RawHeroSlideWithType).targetType as "project" | "product") || "project",
            type: s.type,
            location: s.location,
            image: s.image,
            metric1Label: s.metric1Label,
            metric1Val: s.metric1Val,
            metric2Label: s.metric2Label,
            metric2Val: s.metric2Val,
            badge: s.badge,
            sortOrder: s.sortOrder,
            published: s.published,
          }));
        }
      } catch (err) {
        console.warn("DB getHeroSlides fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }
    return this.getInMemoryHeroSlides();
  },

  async getHeroSlideById(id: string): Promise<HeroSlideItem | undefined> {
    if (process.env.DATABASE_URL) {
      try {
        const s = await prisma.heroSlide.findUnique({
          where: { slideNumber: id },
        });
        if (s) {
          return {
            id: s.slideNumber,
            dwg: s.dwg,
            title: s.title,
            slug: s.slug,
            targetType: ((s as unknown as RawHeroSlideWithType).targetType as "project" | "product") || "project",
            type: s.type,
            location: s.location,
            image: s.image,
            metric1Label: s.metric1Label,
            metric1Val: s.metric1Val,
            metric2Label: s.metric2Label,
            metric2Val: s.metric2Val,
            badge: s.badge,
            sortOrder: s.sortOrder,
            published: s.published,
          };
        }
      } catch (err) {
        console.warn("DB getHeroSlideById fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }
    return this.getInMemoryHeroSlides().find((s) => s.id === id);
  },

  async addHeroSlide(slide: HeroSlideItem): Promise<HeroSlideItem> {
    const inMem = this.getInMemoryHeroSlides();
    const existingIdx = inMem.findIndex((s) => s.id === slide.id);
    if (existingIdx >= 0) {
      inMem[existingIdx] = slide;
    } else {
      inMem.push(slide);
    }

    if (process.env.DATABASE_URL) {
      try {
        await prisma.heroSlide.create({
          data: {
            slideNumber: slide.id,
            dwg: slide.dwg,
            title: slide.title,
            slug: slide.slug,
            targetType: slide.targetType || "project",
            type: slide.type,
            location: slide.location,
            image: slide.image,
            metric1Label: slide.metric1Label,
            metric1Val: slide.metric1Val,
            metric2Label: slide.metric2Label,
            metric2Val: slide.metric2Val,
            badge: slide.badge,
            sortOrder: slide.sortOrder,
            published: slide.published,
          },
        });
      } catch (err) {
        console.warn("DB addHeroSlide notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return slide;
  },

  async updateHeroSlide(id: string, updates: Partial<Omit<HeroSlideItem, "id">>): Promise<HeroSlideItem | null> {
    const inMem = this.getInMemoryHeroSlides();
    const slide = inMem.find((s) => s.id === id);
    if (slide) {
      Object.assign(slide, updates);
    }

    if (process.env.DATABASE_URL) {
      try {
        const updated = await prisma.heroSlide.update({
          where: { slideNumber: id },
          data: updates,
        });
        return {
          id: updated.slideNumber,
          dwg: updated.dwg,
          title: updated.title,
          slug: updated.slug,
          targetType: ((updated as unknown as RawHeroSlideWithType).targetType as "project" | "product") || "project",
          type: updated.type,
          location: updated.location,
          image: updated.image,
          metric1Label: updated.metric1Label,
          metric1Val: updated.metric1Val,
          metric2Label: updated.metric2Label,
          metric2Val: updated.metric2Val,
          badge: updated.badge,
          sortOrder: updated.sortOrder,
          published: updated.published,
        };
      } catch (err) {
        console.warn("DB updateHeroSlide notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return slide || null;
  },

  async deleteHeroSlide(id: string): Promise<boolean> {
    const inMem = this.getInMemoryHeroSlides();
    const idx = inMem.findIndex((s) => s.id === id);
    if (idx >= 0) {
      inMem.splice(idx, 1);
    }

    if (process.env.DATABASE_URL) {
      try {
        await prisma.heroSlide.delete({
          where: { slideNumber: id },
        });
        return true;
      } catch (err) {
        console.warn("DB deleteHeroSlide notice:", err instanceof Error ? err.message : String(err));
      }
    }

    return idx >= 0;
  },

  // --------------------------------------------------------------------------
  // Security Logs
  // --------------------------------------------------------------------------
  async getSecurityLogs(): Promise<SecurityLog[]> {
    if (process.env.DATABASE_URL) {
      try {
        const dbLogs = await prisma.securityLog.findMany({
          orderBy: { timestamp: "desc" },
          take: 100,
        });
        if (dbLogs.length > 0) {
          return dbLogs.map((l) => ({
            id: l.id,
            timestamp: l.timestamp.toISOString(),
            event: l.event as SecurityLog["event"],
            ip: l.ip,
            detail: l.detail,
          }));
        }
      } catch (err) {
        console.warn("DB getSecurityLogs fallback notice:", err instanceof Error ? err.message : String(err));
      }
    }
    if (!global.__aeromaxSecurityLogs) {
      global.__aeromaxSecurityLogs = [...initialLogs];
    }
    return global.__aeromaxSecurityLogs;
  },

  async addSecurityLog(event: SecurityLog["event"], ip: string, detail: string) {
    if (!global.__aeromaxSecurityLogs) {
      global.__aeromaxSecurityLogs = [...initialLogs];
    }
    const newLog: SecurityLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      event,
      ip,
      detail,
    };
    global.__aeromaxSecurityLogs.unshift(newLog);
    if (global.__aeromaxSecurityLogs.length > 100) {
      global.__aeromaxSecurityLogs.length = 100;
    }

    if (process.env.DATABASE_URL) {
      try {
        await prisma.securityLog.create({
          data: {
            id: newLog.id,
            event: newLog.event,
            ip: newLog.ip,
            detail: newLog.detail,
          },
        });
      } catch (err) {
        console.warn("DB addSecurityLog notice:", err instanceof Error ? err.message : String(err));
      }
    }
  },
};
