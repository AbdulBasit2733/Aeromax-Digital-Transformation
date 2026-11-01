"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { uploadToSupabaseStorage, deleteFromSupabaseStorage } from "@/lib/supabase";
import { ActionResult } from "@/actions/inquiries";
import { assertAdminSession } from "@/lib/auth-guard";

interface ProjectImageData {
  id: string;
  url: string;
  order: number;
  isPrimary: boolean;
}

/**
 * Upload a single image for a project (max 5 images per project)
 */
export async function uploadProjectImageAction(
  projectSlug: string,
  formData: FormData
): Promise<ActionResult<ProjectImageData>> {
  try {
    await assertAdminSession();
    const file = formData.get("file") as File | null;
    if (!file) {
      return { success: false, error: "No file provided" };
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return {
        success: false,
        error: "Invalid file format. Allowed: JPG, PNG, WebP",
      };
    }

    // Validate file size (10MB)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return { success: false, error: "File exceeds 10MB limit" };
    }

    // Find project
    const project = await prisma.project.findUnique({
      where: { slug: projectSlug },
      include: { images: true },
    });

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    if (project.images.length >= 8) {
      return {
        success: false,
        error: "Maximum 8 images allowed per project",
      };
    }

    // Upload to Supabase
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const uploadResult = await uploadToSupabaseStorage(
      buffer,
      file.name,
      file.type
    );

    if (!uploadResult.success || !uploadResult.url) {
      return {
        success: false,
        error: uploadResult.error || "Upload failed",
      };
    }

    // Newest first ordering: shift existing images order by 1
    await prisma.projectImage.updateMany({
      where: { projectId: project.id },
      data: { order: { increment: 1 } },
    });

    // Create new image at order 0
    const isFirstImage = project.images.length === 0;
    const newImage = await prisma.projectImage.create({
      data: {
        projectId: project.id,
        url: uploadResult.url,
        order: 0,
        isPrimary: isFirstImage, // First image is primary by default
      },
    });

    revalidatePath(`/projects/${projectSlug}`);
    revalidatePath("/projects");
    revalidatePath("/");
    revalidatePath(`/admin/projects`);

    return {
      success: true,
      data: {
        id: newImage.id,
        url: newImage.url,
        order: newImage.order,
        isPrimary: newImage.isPrimary,
      },
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Upload failed",
    };
  }
}

/**
 * Delete a project image
 */
export async function deleteProjectImageAction(
  imageId: string
): Promise<ActionResult<{ deleted: boolean }>> {
  try {
    await assertAdminSession();
    const image = await prisma.projectImage.findUnique({
      where: { id: imageId },
      include: { project: true },
    });

    if (!image) {
      return { success: false, error: "Image not found" };
    }

    await deleteFromSupabaseStorage(image.url);

    // Delete from database
    await prisma.projectImage.delete({
      where: { id: imageId },
    });

    // Re-sequence remaining images to fill gaps
    const remainingImages = await prisma.projectImage.findMany({
      where: { projectId: image.projectId },
      orderBy: { order: "asc" },
    });

    for (let i = 0; i < remainingImages.length; i++) {
      await prisma.projectImage.update({
        where: { id: remainingImages[i].id },
        data: { order: i },
      });
    }

    // If deleted image was primary, set first remaining as primary
    if (image.isPrimary && remainingImages.length > 0) {
      await prisma.projectImage.update({
        where: { id: remainingImages[0].id },
        data: { isPrimary: true },
      });
    }

    revalidatePath(`/projects/${image.project.slug}`);
    revalidatePath("/projects");
    revalidatePath("/");
    revalidatePath(`/admin/projects`);

    return { success: true, data: { deleted: true } };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Deletion failed",
    };
  }
}

/**
 * Set a project image as primary
 */
export async function setProjectImagePrimaryAction(
  imageId: string
): Promise<ActionResult<ProjectImageData>> {
  try {
    await assertAdminSession();
    const image = await prisma.projectImage.findUnique({
      where: { id: imageId },
      include: { project: true },
    });

    if (!image) {
      return { success: false, error: "Image not found" };
    }

    // Set all other images for this project to non-primary
    await prisma.projectImage.updateMany({
      where: {
        projectId: image.projectId,
        id: { not: imageId },
      },
      data: { isPrimary: false },
    });

    // Set this image as primary
    const updatedImage = await prisma.projectImage.update({
      where: { id: imageId },
      data: { isPrimary: true },
    });

    revalidatePath(`/projects/${image.project.slug}`);
    revalidatePath("/projects");
    revalidatePath("/");
    revalidatePath(`/admin/projects`);

    return {
      success: true,
      data: {
        id: updatedImage.id,
        url: updatedImage.url,
        order: updatedImage.order,
        isPrimary: updatedImage.isPrimary,
      },
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Update failed",
    };
  }
}

/**
 * Reorder project images
 */
export async function reorderProjectImagesAction(
  projectSlug: string,
  imageIds: string[]
): Promise<ActionResult<ProjectImageData[]>> {
  try {
    await assertAdminSession();
    const project = await prisma.project.findUnique({
      where: { slug: projectSlug },
    });

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Update order for each image
    for (let i = 0; i < imageIds.length; i++) {
      await prisma.projectImage.update({
        where: { id: imageIds[i] },
        data: { order: i },
      });
    }

    // Fetch updated images
    const updatedImages = await prisma.projectImage.findMany({
      where: { projectId: project.id },
      orderBy: { order: "asc" },
    });

    revalidatePath(`/projects/${projectSlug}`);
    revalidatePath("/projects");
    revalidatePath("/");
    revalidatePath(`/admin/projects`);

    return {
      success: true,
      data: updatedImages.map((img) => ({
        id: img.id,
        url: img.url,
        order: img.order,
        isPrimary: img.isPrimary,
      })),
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Reorder failed",
    };
  }
}

/**
 * Get all images for a project
 */
export async function getProjectImagesAction(
  projectSlug: string
): Promise<ActionResult<ProjectImageData[]>> {
  try {
    const project = await prisma.project.findUnique({
      where: { slug: projectSlug },
      include: {
        images: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    return {
      success: true,
      data: project.images.map((img) => ({
        id: img.id,
        url: img.url,
        order: img.order,
        isPrimary: img.isPrimary,
      })),
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Fetch failed",
    };
  }
}
