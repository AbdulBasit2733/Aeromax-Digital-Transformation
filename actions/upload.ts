"use server";

import { uploadToSupabaseStorage, deleteFromSupabaseStorage } from "@/lib/supabase";
import { ActionResult } from "@/actions/inquiries";
import { assertAdminSession } from "@/lib/auth-guard";

export async function deleteStorageFileAction(
  urlOrPath: string
): Promise<ActionResult<{ deleted: boolean }>> {
  try {
    await assertAdminSession();
    const ok = await deleteFromSupabaseStorage(urlOrPath);
    return { success: true, data: { deleted: ok } };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Delete failed." };
  }
}

/**
 * Server Action: Upload project images and documents to Supabase Storage
 */
export async function uploadProjectMediaAction(
  formData: FormData
): Promise<ActionResult<{ url: string; path: string }>> {
  try {
    await assertAdminSession();
    const file = formData.get("file") as File | null;
    if (!file) {
      return { success: false, error: "No file provided in form submission." };
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      return {
        success: false,
        error: "Invalid file format. Allowed types: JPG, PNG, WebP, and PDF.",
      };
    }

    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_SIZE) {
      return { success: false, error: "File exceeds maximum size limit of 10MB." };
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await uploadToSupabaseStorage(buffer, file.name, file.type);

    if (!result.success || !result.url || !result.path) {
      return {
        success: false,
        error: result.error || "Failed to persist asset in Supabase Storage.",
      };
    }

    return {
      success: true,
      data: {
        url: result.url,
        path: result.path,
      },
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Media upload action failed.",
    };
  }
}

/**
 * Server Action: Upload product images and documents to Supabase Storage
 */
export async function uploadProductMediaAction(
  formData: FormData
): Promise<ActionResult<{ url: string; path: string }>> {
  return uploadProjectMediaAction(formData);
}
