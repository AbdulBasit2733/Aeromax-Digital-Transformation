"use server";

import { revalidatePath } from "next/cache";
import { store, ProjectItem } from "@/lib/store";
import { ActionResult } from "@/actions/inquiries";

export interface CreateProjectInput {
  title: string;
  type: string;
  location: string;
  duration?: string;
  scope?: string;
  outcome?: string;
  image?: string;
}

/**
 * Server Action: Fetch all engineering projects
 */
export async function getProjectsAction(): Promise<ActionResult<ProjectItem[]>> {
  try {
    const projects = store.getProjects();
    return { success: true, data: projects };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load projects.",
    };
  }
}

/**
 * Server Action: Create a new engineering project
 */
export async function createProjectAction(
  input: CreateProjectInput
): Promise<ActionResult<ProjectItem>> {
  try {
    const { title, type, location, duration, scope, outcome, image } = input;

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

    const newProject: ProjectItem = {
      slug,
      title: title.trim(),
      type: type.trim(),
      location: location.trim(),
      duration: duration ? String(duration).trim() : "2 weeks",
      scope: scope ? String(scope).trim() : "Full installation and testing commissioning.",
      outcome: outcome ? String(outcome).trim() : "Delivered on schedule with optimal efficiency.",
      image: image || "/aeromax-hero.png",
      published: true,
    };

    store.addProject(newProject);

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/projects");

    return { success: true, data: newProject };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create project.",
    };
  }
}

/**
 * Server Action: Toggle draft / published visibility of a project
 */
export async function toggleProjectPublishedAction(
  slug: string,
  published: boolean
): Promise<ActionResult<{ slug: string; published: boolean }>> {
  try {
    const project = store.getProjectBySlug(slug);
    if (!project) {
      return { success: false, error: "Project not found." };
    }

    project.published = published;

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath("/admin/projects");

    return { success: true, data: { slug, published } };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update project visibility.",
    };
  }
}

/**
 * Server Action: Update an existing engineering project
 */
export async function updateProjectAction(
  slug: string,
  input: Partial<CreateProjectInput>
): Promise<ActionResult<ProjectItem>> {
  try {
    if (!slug) {
      return { success: false, error: "Project slug is required." };
    }

    const existing = store.getProjectBySlug(slug);
    if (!existing) {
      return { success: false, error: "Project not found." };
    }

    const updated = store.updateProject(slug, input);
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

/**
 * Server Action: Delete an engineering project
 */
export async function deleteProjectAction(
  slug: string
): Promise<ActionResult<{ slug: string }>> {
  try {
    if (!slug) {
      return { success: false, error: "Project slug is required." };
    }

    const existing = store.getProjectBySlug(slug);
    if (!existing) {
      return { success: false, error: "Project not found." };
    }

    const deleted = store.deleteProject(slug);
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
