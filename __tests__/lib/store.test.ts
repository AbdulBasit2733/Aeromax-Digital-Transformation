import { vi, describe, it, expect, beforeEach } from "vitest";

// Mock prisma before importing store
vi.mock("@/lib/prisma", () => ({
  prisma: {
    project: {
      upsert: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    },
    service: {
      upsert: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    },
    heroSlide: {
      upsert: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    },
    inquiry: {
      create: vi.fn().mockResolvedValue({}),
    },
    securityLog: {
      create: vi.fn().mockResolvedValue({}),
    },
  },
}));

import { store } from "@/lib/store";
import type { ProjectItem, ServiceItem, HeroSlideItem } from "@/lib/store";

// Reset global in-memory state before each test
beforeEach(() => {
  global.__aeromaxProjects = undefined;
  global.__aeromaxServices = undefined;
  global.__aeromaxHeroSlides = undefined;
  global.__aeromaxInquiries = undefined;
  global.__aeromaxSecurityLogs = undefined;
});

// ── Projects ────────────────────────────────────────────────────────

describe("store.getProjects", () => {
  it("returns initial 3 projects", () => {
    const projects = store.getProjects();
    expect(projects).toHaveLength(3);
    expect(projects[0].slug).toBe("abs-airtech");
    expect(projects[1].slug).toBe("nathfoil-project");
    expect(projects[2].slug).toBe("warren-remedies-pvt-ltd");
  });
});

describe("store.getProjectBySlug", () => {
  it("returns the correct project for 'abs-airtech'", () => {
    const project = store.getProjectBySlug("abs-airtech");
    expect(project).toBeDefined();
    expect(project!.title).toBe("ABS Airtech");
    expect(project!.type).toBe("88 HP Midea VRF System");
  });

  it("returns undefined for a nonexistent slug", () => {
    const project = store.getProjectBySlug("nonexistent");
    expect(project).toBeUndefined();
  });
});

describe("store.addProject", () => {
  const newProject: ProjectItem = {
    slug: "new-project",
    title: "New Project",
    type: "Test Type",
    location: "Test Location",
    duration: "1 week",
    scope: "Test scope",
    outcome: "Test outcome",
    image: "/test.png",
    published: true,
  };

  it("adds a new project to the list", () => {
    store.addProject(newProject);
    const projects = store.getProjects();
    expect(projects).toHaveLength(4);
    expect(projects[3].slug).toBe("new-project");
  });

  it("upserts an existing slug instead of duplicating", () => {
    const updated: ProjectItem = {
      ...newProject,
      slug: "abs-airtech",
      title: "Updated ABS Airtech",
    };
    store.addProject(updated);
    const projects = store.getProjects();
    expect(projects).toHaveLength(3);
    expect(projects[0].title).toBe("Updated ABS Airtech");
  });
});

describe("store.updateProject", () => {
  it("updates fields and returns the updated item", () => {
    const result = store.updateProject("abs-airtech", { title: "Renamed" });
    expect(result).not.toBeNull();
    expect(result!.title).toBe("Renamed");
    expect(store.getProjectBySlug("abs-airtech")!.title).toBe("Renamed");
  });

  it("returns null for a missing slug", () => {
    const result = store.updateProject("nonexistent", { title: "x" });
    expect(result).toBeNull();
  });
});

describe("store.deleteProject", () => {
  it("removes the item and returns true", () => {
    const result = store.deleteProject("abs-airtech");
    expect(result).toBe(true);
    expect(store.getProjects()).toHaveLength(2);
    expect(store.getProjectBySlug("abs-airtech")).toBeUndefined();
  });

  it("returns false for a missing slug", () => {
    const result = store.deleteProject("nonexistent");
    expect(result).toBe(false);
  });
});

// ── Services ────────────────────────────────────────────────────────

describe("store.getServices", () => {
  it("returns initial 5 services", () => {
    const services = store.getServices();
    expect(services).toHaveLength(5);
    expect(services[0].slug).toBe("mechanical");
  });
});

describe("store.getServiceBySlug", () => {
  it("returns the correct service for 'hvac'", () => {
    const service = store.getServiceBySlug("hvac");
    expect(service).toBeDefined();
    expect(service!.title).toBe("HVAC & VRF Climate Systems");
  });

  it("returns undefined for a nonexistent slug", () => {
    expect(store.getServiceBySlug("nonexistent")).toBeUndefined();
  });
});

describe("store.addService", () => {
  const newService: ServiceItem = {
    slug: "fire-safety",
    title: "Fire Safety Systems",
    category: "Safety",
    overview: "Fire safety overview",
    highlights: ["Sprinklers", "Alarms"],
    standards: "NFPA",
    icon: "Flame",
    sortOrder: 6,
    published: true,
  };

  it("adds a new service to the list", () => {
    store.addService(newService);
    expect(store.getServices()).toHaveLength(6);
    expect(store.getServiceBySlug("fire-safety")).toBeDefined();
  });

  it("upserts an existing slug instead of duplicating", () => {
    const updated: ServiceItem = {
      ...newService,
      slug: "mechanical",
      title: "Updated Mechanical",
    };
    store.addService(updated);
    expect(store.getServices()).toHaveLength(5);
    expect(store.getServiceBySlug("mechanical")!.title).toBe("Updated Mechanical");
  });
});

describe("store.updateService", () => {
  it("updates fields and returns the updated item", () => {
    const result = store.updateService("electrical", { title: "Updated Electrical" });
    expect(result).not.toBeNull();
    expect(result!.title).toBe("Updated Electrical");
  });

  it("returns null for a missing slug", () => {
    expect(store.updateService("nonexistent", { title: "x" })).toBeNull();
  });
});

describe("store.deleteService", () => {
  it("removes the item and returns true", () => {
    expect(store.deleteService("plumbing")).toBe(true);
    expect(store.getServices()).toHaveLength(4);
    expect(store.getServiceBySlug("plumbing")).toBeUndefined();
  });

  it("returns false for a missing slug", () => {
    expect(store.deleteService("nonexistent")).toBe(false);
  });
});

// ── Hero Slides ─────────────────────────────────────────────────────

describe("store.getHeroSlides", () => {
  it("returns initial 3 hero slides", () => {
    const slides = store.getHeroSlides();
    expect(slides).toHaveLength(3);
    expect(slides[0].id).toBe("01");
  });
});

describe("store.getHeroSlideById", () => {
  it("returns the correct slide for id '02'", () => {
    const slide = store.getHeroSlideById("02");
    expect(slide).toBeDefined();
    expect(slide!.title).toBe("Nathfoil Industrial Plant");
  });

  it("returns undefined for a nonexistent id", () => {
    expect(store.getHeroSlideById("99")).toBeUndefined();
  });
});

describe("store.addHeroSlide", () => {
  const newSlide: HeroSlideItem = {
    id: "04",
    dwg: "DWG // AMX-NEW-100HP",
    title: "New Slide",
    slug: "new-slide",
    type: "100 HP System",
    location: "Test Location",
    image: "/new-slide.jpg",
    metric1Label: "Label 1",
    metric1Val: "Value 1",
    metric2Label: "Label 2",
    metric2Val: "Value 2",
    badge: "NEW BADGE",
    sortOrder: 3,
    published: true,
  };

  it("adds a new hero slide to the list", () => {
    store.addHeroSlide(newSlide);
    expect(store.getHeroSlides()).toHaveLength(4);
    expect(store.getHeroSlideById("04")).toBeDefined();
  });

  it("upserts an existing id instead of duplicating", () => {
    const updated: HeroSlideItem = {
      ...newSlide,
      id: "01",
      title: "Updated ABS Slide",
    };
    store.addHeroSlide(updated);
    expect(store.getHeroSlides()).toHaveLength(3);
    expect(store.getHeroSlideById("01")!.title).toBe("Updated ABS Slide");
  });
});

describe("store.updateHeroSlide", () => {
  it("updates fields and returns the updated item", () => {
    const result = store.updateHeroSlide("01", { title: "Renamed Slide" });
    expect(result).not.toBeNull();
    expect(result!.title).toBe("Renamed Slide");
  });

  it("returns null for a missing id", () => {
    expect(store.updateHeroSlide("99", { title: "x" })).toBeNull();
  });
});

describe("store.deleteHeroSlide", () => {
  it("removes the item and returns true", () => {
    expect(store.deleteHeroSlide("03")).toBe(true);
    expect(store.getHeroSlides()).toHaveLength(2);
    expect(store.getHeroSlideById("03")).toBeUndefined();
  });

  it("returns false for a missing id", () => {
    expect(store.deleteHeroSlide("99")).toBe(false);
  });
});
