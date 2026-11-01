import { vi, describe, it, expect, beforeEach } from "vitest";

// Mock prisma before importing store
vi.mock("@/lib/prisma", () => ({
  prisma: {
    project: {
      findMany: vi.fn().mockResolvedValue([]),
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    },
    product: {
      findMany: vi.fn().mockResolvedValue([]),
      findUnique: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    },
    service: {
      findMany: vi.fn().mockResolvedValue([]),
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    },
    heroSlide: {
      findMany: vi.fn().mockResolvedValue([]),
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    },
    inquiry: {
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockResolvedValue({}),
    },
    securityLog: {
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockResolvedValue({}),
    },
  },
}));

import { store } from "@/lib/store";
import type { ProjectItem, ProductItem, ServiceItem, HeroSlideItem } from "@/lib/store";

// Reset global in-memory state before each test
beforeEach(() => {
  delete process.env.DATABASE_URL;
  global.__aeromaxProjects = undefined;
  global.__aeromaxProducts = undefined;
  global.__aeromaxServices = undefined;
  global.__aeromaxHeroSlides = undefined;
  global.__aeromaxInquiries = undefined;
  global.__aeromaxSecurityLogs = undefined;
});

// ── Projects ────────────────────────────────────────────────────────

describe("store.getProjects", () => {
  it("returns initial 3 projects", async () => {
    const projects = await store.getProjects();
    expect(projects).toHaveLength(3);
    expect(projects[0].slug).toBe("abs-airtech");
    expect(projects[1].slug).toBe("nathfoil-project");
    expect(projects[2].slug).toBe("warren-remedies-pvt-ltd");
  });
});

describe("store.getProjectBySlug", () => {
  it("returns the correct project for 'abs-airtech'", async () => {
    const project = await store.getProjectBySlug("abs-airtech");
    expect(project).toBeDefined();
    expect(project!.title).toBe("ABS Airtech");
    expect(project!.type).toBe("88 HP Midea VRF System");
  });

  it("returns undefined for a nonexistent slug", async () => {
    const project = await store.getProjectBySlug("nonexistent");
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

  it("adds a new project to the list", async () => {
    await store.addProject(newProject);
    const projects = await store.getProjects();
    expect(projects).toHaveLength(4);
    expect(projects.some((p) => p.slug === "new-project")).toBe(true);
  });

  it("upserts an existing slug instead of duplicating", async () => {
    const updated: ProjectItem = {
      ...newProject,
      slug: "abs-airtech",
      title: "Updated ABS Airtech",
    };
    await store.addProject(updated);
    const projects = await store.getProjects();
    expect(projects).toHaveLength(3);
    expect(projects[0].title).toBe("Updated ABS Airtech");
  });
});

describe("store.updateProject", () => {
  it("updates fields and returns the updated item", async () => {
    const result = await store.updateProject("abs-airtech", { title: "Renamed" });
    expect(result).not.toBeNull();
    expect(result!.title).toBe("Renamed");
    const updated = await store.getProjectBySlug("abs-airtech");
    expect(updated!.title).toBe("Renamed");
  });

  it("returns null for a missing slug", async () => {
    const result = await store.updateProject("nonexistent", { title: "x" });
    expect(result).toBeNull();
  });
});

describe("store.deleteProject", () => {
  it("removes the item and returns true", async () => {
    const result = await store.deleteProject("abs-airtech");
    expect(result).toBe(true);
    const projects = await store.getProjects();
    expect(projects).toHaveLength(2);
    const deleted = await store.getProjectBySlug("abs-airtech");
    expect(deleted).toBeUndefined();
  });

  it("returns false for a missing slug", async () => {
    const result = await store.deleteProject("nonexistent");
    expect(result).toBe(false);
  });
});

// ── Services ────────────────────────────────────────────────────────

describe("store.getServices", () => {
  it("returns initial 5 services", async () => {
    const services = await store.getServices();
    expect(services).toHaveLength(5);
    expect(services[0].slug).toBe("mechanical");
  });
});

describe("store.getServiceBySlug", () => {
  it("returns the correct service for 'hvac'", async () => {
    const service = await store.getServiceBySlug("hvac");
    expect(service).toBeDefined();
    expect(service!.title).toBe("HVAC & VRF Air Conditioning");
  });

  it("returns undefined for a nonexistent slug", async () => {
    const service = await store.getServiceBySlug("nonexistent");
    expect(service).toBeUndefined();
  });
});

describe("store.addService", () => {
  const newService: ServiceItem = {
    slug: "fire-safety",
    title: "Fire Safety Systems",
    category: "Safety",
    overview: "Fire safety overview",
    highlights: ["Sprinklers", "Alarms"],
    standards: "NBC",
    icon: "Flame",
    sortOrder: 6,
    published: true,
  };

  it("adds a new service to the list", async () => {
    await store.addService(newService);
    const services = await store.getServices();
    expect(services).toHaveLength(6);
    const found = await store.getServiceBySlug("fire-safety");
    expect(found).toBeDefined();
  });

  it("upserts an existing slug instead of duplicating", async () => {
    const updated: ServiceItem = {
      ...newService,
      slug: "mechanical",
      title: "Updated Mechanical",
    };
    await store.addService(updated);
    const services = await store.getServices();
    expect(services).toHaveLength(5);
    const found = await store.getServiceBySlug("mechanical");
    expect(found!.title).toBe("Updated Mechanical");
  });
});

describe("store.updateService", () => {
  it("updates fields and returns the updated item", async () => {
    const result = await store.updateService("electrical", { title: "Updated Electrical" });
    expect(result).not.toBeNull();
    expect(result!.title).toBe("Updated Electrical");
  });

  it("returns null for a missing slug", async () => {
    const result = await store.updateService("nonexistent", { title: "x" });
    expect(result).toBeNull();
  });
});

describe("store.deleteService", () => {
  it("removes the item and returns true", async () => {
    const result = await store.deleteService("plumbing");
    expect(result).toBe(true);
    const services = await store.getServices();
    expect(services).toHaveLength(4);
    const deleted = await store.getServiceBySlug("plumbing");
    expect(deleted).toBeUndefined();
  });

  it("returns false for a missing slug", async () => {
    const result = await store.deleteService("nonexistent");
    expect(result).toBe(false);
  });
});

// ── Hero Slides ─────────────────────────────────────────────────────

describe("store.getHeroSlides", () => {
  it("returns initial 3 hero slides", async () => {
    const slides = await store.getHeroSlides();
    expect(slides).toHaveLength(3);
    expect(slides[0].id).toBe("01");
  });
});

describe("store.getHeroSlideById", () => {
  it("returns the correct slide for id '02'", async () => {
    const slide = await store.getHeroSlideById("02");
    expect(slide).toBeDefined();
    expect(slide!.title).toBe("Nathfoil Industrial Plant");
  });

  it("returns undefined for a nonexistent id", async () => {
    const slide = await store.getHeroSlideById("99");
    expect(slide).toBeUndefined();
  });
});

describe("store.addHeroSlide", () => {
  const newSlide: HeroSlideItem = {
    id: "04",
    dwg: "Project #4",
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

  it("adds a new hero slide to the list", async () => {
    await store.addHeroSlide(newSlide);
    const slides = await store.getHeroSlides();
    expect(slides).toHaveLength(4);
    const found = await store.getHeroSlideById("04");
    expect(found).toBeDefined();
  });

  it("upserts an existing id instead of duplicating", async () => {
    const updated: HeroSlideItem = {
      ...newSlide,
      id: "01",
      title: "Updated ABS Slide",
    };
    await store.addHeroSlide(updated);
    const slides = await store.getHeroSlides();
    expect(slides).toHaveLength(3);
    const found = await store.getHeroSlideById("01");
    expect(found!.title).toBe("Updated ABS Slide");
  });
});

describe("store.updateHeroSlide", () => {
  it("updates fields and returns the updated item", async () => {
    const result = await store.updateHeroSlide("01", { title: "Renamed Slide" });
    expect(result).not.toBeNull();
    expect(result!.title).toBe("Renamed Slide");
  });

  it("returns null for a missing id", async () => {
    const result = await store.updateHeroSlide("99", { title: "x" });
    expect(result).toBeNull();
  });
});

describe("store.deleteHeroSlide", () => {
  it("removes the item and returns true", async () => {
    const result = await store.deleteHeroSlide("03");
    expect(result).toBe(true);
    const slides = await store.getHeroSlides();
    expect(slides).toHaveLength(2);
    const deleted = await store.getHeroSlideById("03");
    expect(deleted).toBeUndefined();
  });

  it("returns false for a missing id", async () => {
    const result = await store.deleteHeroSlide("99");
    expect(result).toBe(false);
  });
});


// ── Products ────────────────────────────────────────────────────────

describe("store.getProducts", () => {
  it("returns initial 3 products", async () => {
    const products = await store.getProducts();
    expect(products).toHaveLength(3);
    expect(products[0].slug).toBe("midea-v8-vrf-system");
    expect(products[1].slug).toBe("blue-star-heavy-duty-vrf");
    expect(products[2].slug).toBe("carrier-cleanroom-ahu-vrf");
  });
});

describe("store.getProductBySlug", () => {
  it("returns the correct product for 'midea-v8-vrf-system'", async () => {
    const product = await store.getProductBySlug("midea-v8-vrf-system");
    expect(product).toBeDefined();
    expect(product!.title).toBe("Midea V8 Series VRF System");
    expect(product!.brand).toBe("Midea");
    expect(product!.capacity).toBe("88 HP Modular Capacity");
  });

  it("returns undefined for a nonexistent slug", async () => {
    const product = await store.getProductBySlug("nonexistent");
    expect(product).toBeUndefined();
  });
});

describe("store.addProduct", () => {
  const newProduct: ProductItem = {
    slug: "new-product",
    title: "New Product",
    category: "HVAC",
    brand: "Daikin",
    capacity: "50 HP",
    warranty: "2 Years",
    description: "Test description",
    keyFeatures: "Test features",
    image: "/test.png",
    published: true,
  };

  it("adds a new product to the list", async () => {
    await store.addProduct(newProduct);
    const products = await store.getProducts();
    expect(products).toHaveLength(4);
    expect(products.some((p) => p.slug === "new-product")).toBe(true);
  });

  it("upserts an existing slug instead of duplicating", async () => {
    const updated: ProductItem = {
      ...newProduct,
      slug: "midea-v8-vrf-system",
      title: "Updated Title",
    };
    await store.addProduct(updated);
    const products = await store.getProducts();
    expect(products).toHaveLength(3);
    const found = await store.getProductBySlug("midea-v8-vrf-system");
    expect(found!.title).toBe("Updated Title");
  });
});

describe("store.updateProduct", () => {
  it("updates fields and returns the updated product", async () => {
    const result = await store.updateProduct("midea-v8-vrf-system", {
      title: "Renamed VRF System",
      capacity: "100 HP",
    });
    expect(result).not.toBeNull();
    expect(result!.title).toBe("Renamed VRF System");
    expect(result!.capacity).toBe("100 HP");
  });

  it("returns null for a missing slug", async () => {
    const result = await store.updateProduct("nonexistent", { title: "x" });
    expect(result).toBeNull();
  });
});

describe("store.deleteProduct", () => {
  it("removes the product and returns true", async () => {
    const result = await store.deleteProduct("midea-v8-vrf-system");
    expect(result).toBe(true);
    const products = await store.getProducts();
    expect(products).toHaveLength(2);
    const deleted = await store.getProductBySlug("midea-v8-vrf-system");
    expect(deleted).toBeUndefined();
  });

  it("returns false for a missing slug", async () => {
    const result = await store.deleteProduct("nonexistent");
    expect(result).toBe(false);
  });
});
