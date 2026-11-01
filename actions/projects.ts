"use server";

import { revalidatePath } from "next/cache";
import { store, ProjectItem, ProjectImage } from "@/lib/store";
import { deleteMultipleFromSupabaseStorage } from "@/lib/supabase";
import { ActionResult } from "@/actions/inquiries";
import { assertAdminSession } from "@/lib/auth-guard";

export interface CreateProjectInput {
  title: string;
  type: string;
  location: string;
  duration?: string;
  scope?: string;
  outcome?: string;
  image?: string;
  images?: ProjectImage[];
}

export async function getProjectsAction(): Promise<ActionResult<ProjectItem[]>> {
  try {
    const projects = await store.getProjects();
    return { success: true, data: projects };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load projects.",
    };
  }
}

export async function getProjectBySlugAction(
  slug: string
): Promise<ActionResult<ProjectItem>> {
  try {
    if (!slug) {
      return { success: false, error: "Project slug is required." };
    }
    const project = await store.getProjectBySlug(slug);
    if (!project) {
      return { success: false, error: "Project not found." };
    }
    return { success: true, data: project };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load project details.",
    };
  }
}

export async function createProjectAction(
  input: CreateProjectInput
): Promise<ActionResult<ProjectItem>> {
  try {
    await assertAdminSession();
    const { title, type, location, duration, scope, outcome, image, images } = input;

    if (!title || !type || !location) {
      return {
        success: false,
        error: "Project title, system type, and location are required.",
      };
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const primaryImage = image || "/aeromax-hero.png";
    const projectImages: ProjectImage[] =
      images && images.length > 0
        ? images.map((img, idx) => ({
            ...img,
            order: idx,
            isPrimary: img.isPrimary ?? (idx === 0),
          }))
        : [{ id: `img-${Date.now()}`, url: primaryImage, order: 0, isPrimary: true }];

    const coverUrl = projectImages.find((i) => i.isPrimary)?.url ?? projectImages[0]?.url ?? primaryImage;

    const newProject: ProjectItem = {
      slug,
      title: title.trim(),
      type: type.trim(),
      location: location.trim(),
      duration: duration ? String(duration).trim() : "2 weeks",
      scope: scope ? String(scope).trim() : "Full installation and testing commissioning.",
      outcome: outcome ? String(outcome).trim() : "Delivered on schedule with optimal efficiency.",
      image: coverUrl,
      images: projectImages,
      published: true,
    };

    const saved = await store.addProject(newProject);

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/projects");

    return { success: true, data: saved };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create project.",
    };
  }
}

export async function toggleProjectPublishedAction(
  slug: string,
  published: boolean
): Promise<ActionResult<{ slug: string; published: boolean }>> {
  try {
    await assertAdminSession();
    const project = await store.getProjectBySlug(slug);
    if (!project) {
      return { success: false, error: "Project not found." };
    }

    await store.updateProject(slug, { published });

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/projects");

    return { success: true, data: { slug, published } };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update project visibility.",
    };
  }
}

export async function updateProjectAction(
  slug: string,
  input: Partial<CreateProjectInput>
): Promise<ActionResult<ProjectItem>> {
  try {
    await assertAdminSession();
    if (!slug) {
      return { success: false, error: "Project slug is required." };
    }

    const existing = await store.getProjectBySlug(slug);
    if (!existing) {
      return { success: false, error: "Project not found." };
    }

    if (input.images) {
      const existingUrls = new Set((existing.images ?? []).map((i) => i.url));
      const newUrls = new Set(input.images.map((i) => i.url));
      const removedUrls = [...existingUrls].filter(
        (u) => !newUrls.has(u) && (u.includes("supabase") || u.includes("storage/v1"))
      );

      if (removedUrls.length > 0) {
        try {
          await deleteMultipleFromSupabaseStorage(removedUrls);
        } catch (err) {
          console.warn("Storage deletion warning:", err);
        }
      }

      const primary = input.images.find((i) => i.isPrimary) ?? input.images[0];
      if (primary) {
        input.image = primary.url;
      }
    }

    const updated = await store.updateProject(slug, input);
    if (!updated) {
      return { success: false, error: "Failed to update project." };
    }

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/projects");

    return { success: true, data: updated };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update project.",
    };
  }
}

export async function deleteProjectAction(
  slug: string
): Promise<ActionResult<{ slug: string }>> {
  try {
    await assertAdminSession();
    if (!slug) {
      return { success: false, error: "Project slug is required." };
    }

    const existing = await store.getProjectBySlug(slug);
    if (!existing) {
      return { success: false, error: "Project not found." };
    }

    const allUrls: string[] = [];
    if (existing.images) {
      allUrls.push(...existing.images.map((i) => i.url));
    }
    if (existing.image && !allUrls.includes(existing.image)) {
      allUrls.push(existing.image);
    }
    const storageUrls = allUrls.filter((u) => u.includes("supabase") || u.includes("storage/v1"));
    if (storageUrls.length > 0) {
      try {
        await deleteMultipleFromSupabaseStorage(storageUrls);
      } catch (err) {
        console.warn("Storage deletion warning:", err);
      }
    }

    const deleted = await store.deleteProject(slug);
    if (!deleted) {
      return { success: false, error: "Failed to delete project." };
    }

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/projects");

    return { success: true, data: { slug } };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete project.",
    };
  }
}
