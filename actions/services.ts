"use server";

import { revalidatePath } from "next/cache";
import { store, ServiceItem } from "@/lib/store";
import { ActionResult } from "@/actions/inquiries";
import { assertAdminSession } from "@/lib/auth-guard";

export interface CreateServiceInput {
  title: string;
  category: string;
  overview: string;
  highlights: string[];
  standards: string;
  icon?: string;
  sortOrder?: number;
  published?: boolean;
}

/**
 * Server Action: Fetch all engineering services
 */
export async function getServicesAction(): Promise<ActionResult<ServiceItem[]>> {
  try {
    const services = await store.getServices();
    return { success: true, data: services };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load services.",
    };
  }
}

/**
 * Server Action: Fetch single service by slug
 */
export async function getServiceBySlugAction(
  slug: string
): Promise<ActionResult<ServiceItem>> {
  try {
    if (!slug) {
      return { success: false, error: "Service slug is required." };
    }
    const service = await store.getServiceBySlug(slug);
    if (!service) {
      return { success: false, error: "Service not found." };
    }
    return { success: true, data: service };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load service details.",
    };
  }
}

/**
 * Server Action: Create a new engineering service
 */
export async function createServiceAction(
  input: CreateServiceInput
): Promise<ActionResult<ServiceItem>> {
  try {
    await assertAdminSession();
    const { title, category, overview, highlights, standards, icon, sortOrder } = input;

    if (!title || !category || !overview) {
      return {
        success: false,
        error: "Service title, category, and overview are required.",
      };
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const newService: ServiceItem = {
      slug,
      title: title.trim(),
      category: category.trim(),
      overview: overview.trim(),
      highlights: highlights.map((h) => h.trim()).filter(Boolean),
      standards: standards ? standards.trim() : "",
      icon: icon || "Layers",
      sortOrder: sortOrder ?? 0,
      published: input.published !== undefined ? input.published : true,
    };

    const created = await store.addService(newService);

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath(`/services/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/services");

    return { success: true, data: created };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create service.",
    };
  }
}

/**
 * Server Action: Update an existing engineering service
 */
export async function updateServiceAction(
  slug: string,
  input: Partial<CreateServiceInput>
): Promise<ActionResult<ServiceItem>> {
  try {
    await assertAdminSession();
    if (!slug) {
      return { success: false, error: "Service slug is required." };
    }

    const existing = await store.getServiceBySlug(slug);
    if (!existing) {
      return { success: false, error: "Service not found." };
    }

    const updates: Partial<Omit<ServiceItem, "slug">> = {};
    if (input.title !== undefined) updates.title = input.title;
    if (input.category !== undefined) updates.category = input.category;
    if (input.overview !== undefined) updates.overview = input.overview;
    if (input.highlights !== undefined) updates.highlights = input.highlights.map((h) => h.trim()).filter(Boolean);
    if (input.standards !== undefined) updates.standards = input.standards;
    if (input.icon !== undefined) updates.icon = input.icon;
    if (input.sortOrder !== undefined) updates.sortOrder = input.sortOrder;
    if (input.published !== undefined) updates.published = input.published;

    const updated = await store.updateService(slug, updates);
    if (!updated) {
      return { success: false, error: "Failed to update service." };
    }

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath(`/services/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/services");

    return { success: true, data: updated };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update service.",
    };
  }
}

/**
 * Server Action: Delete an engineering service
 */
export async function deleteServiceAction(
  slug: string
): Promise<ActionResult<{ slug: string }>> {
  try {
    await assertAdminSession();
    if (!slug) {
      return { success: false, error: "Service slug is required." };
    }

    const existing = await store.getServiceBySlug(slug);
    if (!existing) {
      return { success: false, error: "Service not found." };
    }

    const deleted = await store.deleteService(slug);
    if (!deleted) {
      return { success: false, error: "Failed to delete service." };
    }

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath(`/services/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/services");

    return { success: true, data: { slug } };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete service.",
    };
  }
}

/**
 * Server Action: Toggle draft / published visibility of a service
 */
export async function toggleServicePublishedAction(
  slug: string,
  published: boolean
): Promise<ActionResult<{ slug: string; published: boolean }>> {
  try {
    await assertAdminSession();
    const service = await store.getServiceBySlug(slug);
    if (!service) {
      return { success: false, error: "Service not found." };
    }

    await store.updateService(slug, { published });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath(`/services/${slug}`);
    revalidatePath("/admin/services");

    return { success: true, data: { slug, published } };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update service visibility.",
    };
  }
}
