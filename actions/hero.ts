"use server";

import { revalidatePath } from "next/cache";
import { store, HeroSlideItem } from "@/lib/store";
import { deleteFromSupabaseStorage } from "@/lib/supabase";
import { ActionResult } from "@/actions/inquiries";
import { assertAdminSession } from "@/lib/auth-guard";

export interface CreateHeroSlideInput {
  id?: string;
  dwg?: string;
  title?: string;
  slug?: string;
  targetType?: "project" | "product";
  type?: string;
  location?: string;
  image?: string;
  metric1Label?: string;
  metric1Val?: string;
  metric2Label?: string;
  metric2Val?: string;
  badge?: string;
  sortOrder?: number;
  published?: boolean;
}

export async function getHeroSlidesAction(): Promise<ActionResult<HeroSlideItem[]>> {
  try {
    const slides = await store.getHeroSlides();
    return { success: true, data: slides };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load hero slides.",
    };
  }
}

export async function createHeroSlideAction(
  input: CreateHeroSlideInput
): Promise<ActionResult<HeroSlideItem>> {
  try {
    await assertAdminSession();
    const slides = await store.getHeroSlides();
    const autoId = input.id?.trim() || String(slides.length + 1).padStart(2, "0");
    const autoTitle = input.title?.trim() || "Featured Showcase";
    const autoSlug = input.slug?.trim() || "";

    const newSlide: HeroSlideItem = {
      id: autoId,
      dwg: (input.dwg ?? "").trim(),
      title: autoTitle,
      slug: autoSlug,
      targetType: input.targetType || "project",
      type: (input.type ?? "").trim(),
      location: (input.location ?? "").trim(),
      image: input.image || "/aeromax-hero.png",
      metric1Label: (input.metric1Label ?? "").trim(),
      metric1Val: (input.metric1Val ?? "").trim(),
      metric2Label: (input.metric2Label ?? "").trim(),
      metric2Val: (input.metric2Val ?? "").trim(),
      badge: (input.badge ?? "").trim(),
      sortOrder: input.sortOrder ?? slides.length,
      published: input.published !== undefined ? input.published : true,
    };

    const saved = await store.addHeroSlide(newSlide);

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/hero");

    return { success: true, data: saved };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create hero slide.",
    };
  }
}

export async function updateHeroSlideAction(
  id: string,
  input: Partial<CreateHeroSlideInput>
): Promise<ActionResult<HeroSlideItem>> {
  try {
    await assertAdminSession();
    if (!id) {
      return { success: false, error: "Slide ID is required." };
    }

    const existing = await store.getHeroSlideById(id);
    if (!existing) {
      return { success: false, error: "Hero slide not found." };
    }

    if (
      input.image &&
      input.image !== existing.image &&
      (existing.image.includes("supabase") || existing.image.includes("storage/v1"))
    ) {
      try {
        await deleteFromSupabaseStorage(existing.image);
      } catch (err) {
        console.warn("Storage deletion error for replaced slide image:", err);
      }
    }

    const sanitizedUpdates: Partial<Omit<HeroSlideItem, "id">> = {};
    if (input.dwg !== undefined) sanitizedUpdates.dwg = input.dwg.trim();
    if (input.title !== undefined) sanitizedUpdates.title = input.title.trim() || existing.title;
    if (input.slug !== undefined) sanitizedUpdates.slug = input.slug.trim();
    if (input.targetType !== undefined) sanitizedUpdates.targetType = input.targetType;
    if (input.type !== undefined) sanitizedUpdates.type = input.type.trim();
    if (input.location !== undefined) sanitizedUpdates.location = input.location.trim();
    if (input.image !== undefined) sanitizedUpdates.image = input.image;
    if (input.metric1Label !== undefined) sanitizedUpdates.metric1Label = input.metric1Label.trim();
    if (input.metric1Val !== undefined) sanitizedUpdates.metric1Val = input.metric1Val.trim();
    if (input.metric2Label !== undefined) sanitizedUpdates.metric2Label = input.metric2Label.trim();
    if (input.metric2Val !== undefined) sanitizedUpdates.metric2Val = input.metric2Val.trim();
    if (input.badge !== undefined) sanitizedUpdates.badge = input.badge.trim();
    if (input.sortOrder !== undefined) sanitizedUpdates.sortOrder = input.sortOrder;
    if (input.published !== undefined) sanitizedUpdates.published = input.published;

    const updated = await store.updateHeroSlide(id, sanitizedUpdates);
    if (!updated) {
      return { success: false, error: "Failed to update hero slide." };
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/hero");

    return { success: true, data: updated };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update hero slide.",
    };
  }
}

export async function deleteHeroSlideAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  try {
    await assertAdminSession();
    if (!id) {
      return { success: false, error: "Slide ID is required." };
    }

    const existing = await store.getHeroSlideById(id);
    if (!existing) {
      return { success: false, error: "Hero slide not found." };
    }

    if (
      existing.image &&
      (existing.image.includes("supabase") || existing.image.includes("storage/v1"))
    ) {
      try {
        await deleteFromSupabaseStorage(existing.image);
      } catch (err) {
        console.warn("Storage deletion error for deleted slide image:", err);
      }
    }

    const deleted = await store.deleteHeroSlide(id);
    if (!deleted) {
      return { success: false, error: "Failed to delete hero slide." };
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/hero");

    return { success: true, data: { id } };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete hero slide.",
    };
  }
}

export async function toggleHeroSlidePublishedAction(
  id: string,
  published: boolean
): Promise<ActionResult<{ id: string; published: boolean }>> {
  try {
    await assertAdminSession();
    const slide = await store.getHeroSlideById(id);
    if (!slide) {
      return { success: false, error: "Hero slide not found." };
    }

    await store.updateHeroSlide(id, { published });

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/hero");

    return { success: true, data: { id, published } };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update hero slide visibility.",
    };
  }
}
