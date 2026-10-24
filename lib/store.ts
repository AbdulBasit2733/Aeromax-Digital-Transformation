import { prisma } from "@/lib/prisma";

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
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
  image: string; // Legacy field - kept for backward compatibility
  images?: ProjectImage[]; // Multi-image gallery support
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
  sortOrder: number;
  published: boolean;
}

export interface HeroSlideItem {
  id: string;
  dwg: string;
  title: string;
  slug: string;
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

// Global in-memory storage persisted across hot-reloads in Node runtime
declare global {
  var __aeromaxInquiries: Inquiry[] | undefined;
  var __aeromaxProjects: ProjectItem[] | undefined;
  var __aeromaxServices: ServiceItem[] | undefined;
  var __aeromaxHeroSlides: HeroSlideItem[] | undefined;
  var __aeromaxSecurityLogs: SecurityLog[] | undefined;
}

const initialProjects: ProjectItem[] = [
  {
    slug: "abs-airtech",
    title: "ABS Airtech",
    type: "88 HP Midea VRF System",
    location: "Chikaltha MIDC, Aurangabad",
    duration: "1 week",
    scope: "Installation and commissioning of an advanced VRF HVAC system to ensure efficient climate control for the facility.",
    outcome: "The project was completed within the stipulated time frame, ensuring seamless operation and optimal performance of the system.",
    image: "/aeromax-hero.png",
    images: [
      { id: "img-abs-1", url: "/aeromax-hero.png", order: 0, isPrimary: true },
    ],
    published: true,
  },
  {
    slug: "nathfoil-project",
    title: "Nathfoil Project",
    type: "76 HP Bluestar VRF System",
    location: "Shendra DMIC, Auric City, Aurangabad",
    duration: "3 weeks",
    scope: "Supply, installation, and testing commissioning of an advanced VRF HVAC system to ensure efficient climate control for the facility.",
    outcome: "The project was completed within the stipulated time frame, ensuring seamless operation and optimal performance of the system.",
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
    scope: "Execution, testing, and commissioning of an advanced VRF HVAC system to ensure efficient climate control for the facility.",
    outcome: "The project was completed within the stipulated time frame, ensuring seamless operation and optimal performance of the system.",
    image: "/project-warren.jpg",
    images: [
      { id: "img-war-1", url: "/project-warren.jpg", order: 0, isPrimary: true },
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
      "Advanced mechanical design, fabrication, and thermal management systems engineered for maximum efficiency, industrial durability, and seamless integration across industrial and commercial facilities.",
    highlights: [
      "Custom ductwork and ventilation airflow optimization",
      "Vibration isolation and sound attenuation engineering",
      "Pump and piping pressure distribution calculations",
      "Full compliance with international mechanical codes",
    ],
    standards: "ASHRAE / ISHRAE / NBC Standards",
    icon: "Cog",
    sortOrder: 1,
    published: true,
  },
  {
    slug: "electrical",
    title: "Electrical Infrastructure",
    category: "Power Distribution & Safety",
    overview:
      "High-reliability electrical distribution systems tailored to power modern industrial machinery and commercial facilities with stringent safety, fault tolerance, and power factor efficiency.",
    highlights: [
      "HT/LT electrical panel design and load balancing",
      "Transformer and backup generator synchronization",
      "Harmonic suppression and power quality audits",
      "Earthing and lightning protection grid networks",
    ],
    standards: "IEC / IEEE / Bureau of Indian Standards",
    icon: "Zap",
    sortOrder: 2,
    published: true,
  },
  {
    slug: "plumbing",
    title: "Plumbing & Sanitation",
    category: "Fluid Dynamics & Water Treatment",
    overview:
      "Comprehensive plumbing and fluid networks for industrial process water supply, treated wastewater, storm drainage, and sanitation, ensuring reliable pressure maintenance and environmental compliance.",
    highlights: [
      "Hydro-pneumatic booster pumping systems",
      "Effluent and sewage treatment plant (STP/ETP) interconnects",
      "Water recycling and rainwater harvesting networks",
      "Backflow prevention and precision metering",
    ],
    standards: "Uniform Plumbing Code (UPC-I) / NBC",
    icon: "Droplets",
    sortOrder: 3,
    published: true,
  },
  {
    slug: "hvac",
    title: "HVAC & VRF Climate Systems",
    category: "Thermal Comfort & Clean Air",
    overview:
      "State-of-the-art Variable Refrigerant Flow (VRF) and centralized chiller systems providing precision zone temperature control, indoor air quality filtration, and lower operating lifecycle costs.",
    highlights: [
      "VRF/VRV multi-split inverter technology installation",
      "HEPA air filtration and positive/negative pressure rooms",
      "Smart central BMS automation and remote telemetry",
      "Carrier, Blue Star, and Midea certified installation",
    ],
    standards: "ASHRAE Standard 62.1 & 90.1 Compliance",
    icon: "Wind",
    sortOrder: 4,
    published: true,
  },
  {
    slug: "green-environment-solutions",
    title: "Green Environment Solutions",
    category: "Sustainability & Renewable Systems",
    overview:
      "Eco-centric engineering solutions driving industrial decarbonization through renewable energy retrofits, waste heat recovery, water conservation, and high-efficiency thermal envelopes.",
    highlights: [
      "Solar rooftop integration and net metering planning",
      "Heat recovery ventilation and thermal insulation",
      "Energy auditing and IGBC / LEED green building compliance",
      "Zero liquid discharge (ZLD) planning assistance",
    ],
    standards: "IGBC / LEED / BEE Star Rating Protocols",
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
    dwg: "DWG // AMX-VRF-88HP",
    title: "ABS Airtech Facility",
    slug: "abs-airtech",
    type: "88 HP Midea VRF System",
    location: "Chikaltha MIDC, Aurangabad",
    image: "/aeromax-hero.png",
    metric1Label: "Thermal COP",
    metric1Val: "4.8 High-Efficiency",
    metric2Label: "Hold Pressure",
    metric2Val: "450 PSI • Nitrogen Held",
    badge: "LIVE COMMISSIONED SPEC",
    sortOrder: 0,
    published: true,
  },
  {
    id: "02",
    dwg: "DWG // AMX-BLU-76HP",
    title: "Nathfoil Industrial Plant",
    slug: "nathfoil-project",
    type: "76 HP Bluestar Heavy VRF System",
    location: "Shendra DMIC, Auric Smart City",
    image: "/project-nathfoil.jpg",
    metric1Label: "Delivered Capacity",
    metric1Val: "76 HP Multi-Split",
    metric2Label: "Structural Alignment",
    metric2Val: "<0.3 mm Leveling",
    badge: "HEAVY ROOFTOP NETWORK",
    sortOrder: 1,
    published: true,
  },
  {
    id: "03",
    dwg: "DWG // AMX-CAR-66HP",
    title: "Warren Remedies Pharma Facility",
    slug: "warren-remedies-pvt-ltd",
    type: "66 HP Carrier VRF Cleanroom Network",
    location: "Shendra DMIC, Maharashtra",
    image: "/project-warren.jpg",
    metric1Label: "Cleanroom Standard",
    metric1Val: "ISO Class 7 • HEPA AHU",
    metric2Label: "Thermal Drift",
    metric2Val: "±0.5°C Continuous PID",
    badge: "PHARMA HVAC COMMISSIONING",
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
  getInquiries(): Inquiry[] {
    if (!global.__aeromaxInquiries) {
      global.__aeromaxInquiries = [...initialInquiries];
    }
    return global.__aeromaxInquiries;
  },

  addInquiry(data: Omit<Inquiry, "id" | "status" | "createdAt">): Inquiry {
    const inquiries = this.getInquiries();
    const newInquiry: Inquiry = {
      ...data,
      id: `inq-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      status: "new",
      createdAt: new Date().toISOString(),
    };
    inquiries.unshift(newInquiry);
    this.addSecurityLog("inquiry_received", "127.0.0.1", `New inquiry from ${data.email} (${data.service})`);

    // Async sync to Supabase PostgreSQL via Prisma if DATABASE_URL is connected
    if (process.env.DATABASE_URL) {
      prisma.inquiry
        .create({
          data: {
            id: newInquiry.id,
            name: newInquiry.name,
            email: newInquiry.email,
            phone: newInquiry.phone || null,
            service: newInquiry.service,
            message: newInquiry.message,
            status: "NEW",
          },
        })
        .catch((err) => console.warn("Prisma background sync notice:", err.message));
    }

    return newInquiry;
  },

  updateInquiryStatus(id: string, status: Inquiry["status"]): boolean {
    const inquiries = this.getInquiries();
    const item = inquiries.find((i) => i.id === id);
    if (item) {
      item.status = status;
      this.addSecurityLog("status_updated", "127.0.0.1", `Inquiry ${id} status changed to ${status}`);

      if (process.env.DATABASE_URL) {
        const prismaStatus = status.toUpperCase() as "NEW" | "REVIEWED" | "RESPONDED" | "ARCHIVED";
        prisma.inquiry
          .update({
            where: { id },
            data: { status: prismaStatus },
          })
          .catch((err) => console.warn("Prisma status update sync notice:", err.message));
      }

      return true;
    }
    return false;
  },

  getProjects(): ProjectItem[] {
    if (!global.__aeromaxProjects) {
      global.__aeromaxProjects = [...initialProjects];
    }
    return global.__aeromaxProjects;
  },

  getProjectBySlug(slug: string): ProjectItem | undefined {
    return this.getProjects().find((p) => p.slug === slug);
  },

  addProject(project: ProjectItem): ProjectItem {
    const projects = this.getProjects();
    const existingIdx = projects.findIndex((p) => p.slug === project.slug);
    if (existingIdx >= 0) {
      projects[existingIdx] = project;
    } else {
      projects.push(project);
    }

    if (process.env.DATABASE_URL) {
      const imagesCreate = project.images?.length
        ? { images: { create: project.images.map((img) => ({ url: img.url, order: img.order, isPrimary: img.isPrimary })) } }
        : {};
      prisma.project
        .upsert({
          where: { slug: project.slug },
          update: {
            title: project.title,
            type: project.type,
            location: project.location,
            duration: project.duration,
            scope: project.scope,
            outcome: project.outcome,
            image: project.image,
            published: project.published,
          },
          create: {
            slug: project.slug,
            title: project.title,
            type: project.type,
            location: project.location,
            duration: project.duration,
            scope: project.scope,
            outcome: project.outcome,
            image: project.image,
            published: project.published,
            ...imagesCreate,
          },
        })
        .catch((err: unknown) => console.warn("Prisma project sync notice:", err instanceof Error ? err.message : String(err)));
    }

    return project;
  },

  updateProject(slug: string, updates: Partial<Omit<ProjectItem, "slug">>): ProjectItem | null {
    const projects = this.getProjects();
    const project = projects.find((p) => p.slug === slug);
    if (!project) return null;

    Object.assign(project, updates);

    if (process.env.DATABASE_URL) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { images: _rel, ...scalarUpdates } = updates;
      prisma.project
        .update({
          where: { slug },
          data: scalarUpdates,
        })
        .then(async (dbProject) => {
          if (updates.images) {
            await prisma.projectImage.deleteMany({ where: { projectId: dbProject.id } });
            if (updates.images.length > 0) {
              await prisma.projectImage.createMany({
                data: updates.images.map((img) => ({
                  projectId: dbProject.id,
                  url: img.url,
                  order: img.order,
                  isPrimary: img.isPrimary,
                })),
              });
            }
          }
        })
        .catch((err: unknown) => console.warn("Prisma project update sync notice:", err instanceof Error ? err.message : String(err)));
    }

    return project;
  },

  deleteProject(slug: string): boolean {
    const projects = this.getProjects();
    const idx = projects.findIndex((p) => p.slug === slug);
    if (idx < 0) return false;

    projects.splice(idx, 1);

    if (process.env.DATABASE_URL) {
      prisma.project
        .delete({
          where: { slug },
        })
        .catch((err) => console.warn("Prisma project delete sync notice:", err.message));
    }

    return true;
  },

  getServices(): ServiceItem[] {
    if (!global.__aeromaxServices) {
      global.__aeromaxServices = [...initialServices];
    }
    return global.__aeromaxServices;
  },

  getServiceBySlug(slug: string): ServiceItem | undefined {
    return this.getServices().find((s) => s.slug === slug);
  },

  addService(service: ServiceItem): ServiceItem {
    const services = this.getServices();
    const existingIdx = services.findIndex((s) => s.slug === service.slug);
    if (existingIdx >= 0) {
      services[existingIdx] = service;
    } else {
      services.push(service);
    }

    if (process.env.DATABASE_URL) {
      prisma.service
        .upsert({
          where: { slug: service.slug },
          update: {
            title: service.title,
            category: service.category,
            overview: service.overview,
            highlights: service.highlights,
            standards: service.standards,
            icon: service.icon,
            sortOrder: service.sortOrder,
            published: service.published,
          },
          create: {
            slug: service.slug,
            title: service.title,
            category: service.category,
            overview: service.overview,
            highlights: service.highlights,
            standards: service.standards,
            icon: service.icon,
            sortOrder: service.sortOrder,
            published: service.published,
          },
        })
        .catch((err: unknown) => console.warn("Prisma service sync notice:", err instanceof Error ? err.message : String(err)));
    }

    return service;
  },

  updateService(slug: string, updates: Partial<Omit<ServiceItem, "slug">>): ServiceItem | null {
    const services = this.getServices();
    const service = services.find((s) => s.slug === slug);
    if (!service) return null;

    Object.assign(service, updates);

    if (process.env.DATABASE_URL) {
      prisma.service
        .update({
          where: { slug },
          data: updates,
        })
        .catch((err: unknown) => console.warn("Prisma service update sync notice:", err instanceof Error ? err.message : String(err)));
    }

    return service;
  },

  deleteService(slug: string): boolean {
    const services = this.getServices();
    const idx = services.findIndex((s) => s.slug === slug);
    if (idx < 0) return false;

    services.splice(idx, 1);

    if (process.env.DATABASE_URL) {
      prisma.service
        .delete({
          where: { slug },
        })
        .catch((err: unknown) => console.warn("Prisma service delete sync notice:", err instanceof Error ? err.message : String(err)));
    }

    return true;
  },

  getHeroSlides(): HeroSlideItem[] {
    if (!global.__aeromaxHeroSlides) {
      global.__aeromaxHeroSlides = [...initialHeroSlides];
    }
    return global.__aeromaxHeroSlides;
  },

  getHeroSlideById(id: string): HeroSlideItem | undefined {
    return this.getHeroSlides().find((s) => s.id === id);
  },

  addHeroSlide(slide: HeroSlideItem): HeroSlideItem {
    const slides = this.getHeroSlides();
    const existingIdx = slides.findIndex((s) => s.id === slide.id);
    if (existingIdx >= 0) {
      slides[existingIdx] = slide;
    } else {
      slides.push(slide);
    }

    if (process.env.DATABASE_URL) {
      prisma.heroSlide
        .upsert({
          where: { slideNumber: slide.id },
          update: {
            dwg: slide.dwg,
            title: slide.title,
            slug: slide.slug,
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
          create: {
            slideNumber: slide.id,
            dwg: slide.dwg,
            title: slide.title,
            slug: slide.slug,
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
        })
        .catch((err: unknown) => console.warn("Prisma hero slide sync notice:", err instanceof Error ? err.message : String(err)));
    }

    return slide;
  },

  updateHeroSlide(id: string, updates: Partial<Omit<HeroSlideItem, "id">>): HeroSlideItem | null {
    const slides = this.getHeroSlides();
    const slide = slides.find((s) => s.id === id);
    if (!slide) return null;

    Object.assign(slide, updates);

    if (process.env.DATABASE_URL) {
      prisma.heroSlide
        .update({
          where: { slideNumber: id },
          data: updates,
        })
        .catch((err: unknown) => console.warn("Prisma hero slide update sync notice:", err instanceof Error ? err.message : String(err)));
    }

    return slide;
  },

  deleteHeroSlide(id: string): boolean {
    const slides = this.getHeroSlides();
    const idx = slides.findIndex((s) => s.id === id);
    if (idx < 0) return false;

    slides.splice(idx, 1);

    if (process.env.DATABASE_URL) {
      prisma.heroSlide
        .delete({
          where: { slideNumber: id },
        })
        .catch((err: unknown) => console.warn("Prisma hero slide delete sync notice:", err instanceof Error ? err.message : String(err)));
    }

    return true;
  },

  getSecurityLogs(): SecurityLog[] {
    if (!global.__aeromaxSecurityLogs) {
      global.__aeromaxSecurityLogs = [...initialLogs];
    }
    return global.__aeromaxSecurityLogs;
  },

  addSecurityLog(event: SecurityLog["event"], ip: string, detail: string) {
    const logs = this.getSecurityLogs();
    const newLog: SecurityLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      event,
      ip,
      detail,
    };
    logs.unshift(newLog);
    if (logs.length > 100) {
      logs.length = 100;
    }

    if (process.env.DATABASE_URL) {
      prisma.securityLog
        .create({
          data: {
            id: newLog.id,
            event: newLog.event,
            ip: newLog.ip,
            detail: newLog.detail,
          },
        })
        .catch((err) => console.warn("Prisma security log sync notice:", err.message));
    }
  },
};
