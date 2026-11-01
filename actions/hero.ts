"use server";

import { revalidatePath } from "next/cache";
import { store, HeroSlideItem } from "@/lib/store";
import { deleteFromSupabaseStorage } from "@/lib/supabase";
import { ActionResult } from "@/actions/inquiries";
import { assertAdminSession } from "@/lib/auth-guard";

export interface CreateHeroSlideInput {
  id: string;
  dwg: string;
  title: string;
  slug: string;
  type: string;
  location: string;
  image?: string;
  metric1Label: string;
  metric1Val: string;
  metric2Label: string;
  metric2Val: string;
  badge: string;
  sortOrder?: number;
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
    const { id, dwg, title, slug, type, location, metric1Label, metric1Val, metric2Label, metric2Val, badge } = input;

    if (!id || !title || !slug || !type || !location) {
      return {
        success: false,
        error: "Slide ID, title, project slug, type, and location are required.",
      };
    }

    if (!dwg || !metric1Label || !metric1Val || !metric2Label || !metric2Val || !badge) {
      return {
        success: false,
        error: "Project reference, metrics, and badge are required.",
      };
    }

    const newSlide: HeroSlideItem = {
      id: id.trim(),
      dwg: dwg.trim(),
      title: title.trim(),
      slug: slug.trim(),
      type: type.trim(),
      location: location.trim(),
      image: input.image || "/aeromax-hero.png",
      metric1Label: metric1Label.trim(),
      metric1Val: metric1Val.trim(),
      metric2Label: metric2Label.trim(),
      metric2Val: metric2Val.trim(),
      badge: badge.trim(),
      sortOrder: input.sortOrder ?? 0,
      published: true,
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

    const updated = await store.updateHeroSlide(id, input);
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
