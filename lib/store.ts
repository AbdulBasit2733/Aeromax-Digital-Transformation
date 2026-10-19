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

export interface ProjectItem {
  slug: string;
  title: string;
  type: string;
  location: string;
  duration: string;
  scope: string;
  outcome: string;
  image: string;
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
          },
        })
        .catch((err) => console.warn("Prisma project sync notice:", err.message));
    }

    return project;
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
