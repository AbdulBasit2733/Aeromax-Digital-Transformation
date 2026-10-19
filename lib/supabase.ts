import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://your-project.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "public-anon-key";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey;

export const BUCKET_NAME = process.env.SUPABASE_STORAGE_BUCKET || "aeromax-media";

// Public client for browser / read operations
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

// Admin client for server-side storage operations requiring bypass of client RLS
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export interface UploadResult {
  success: boolean;
  url?: string;
  path?: string;
  error?: string;
}

/**
 * Uploads an image or document to Supabase Storage
 */
export async function uploadToSupabaseStorage(
  fileBuffer: Buffer | Uint8Array,
  fileName: string,
  contentType: string
): Promise<UploadResult> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      // In offline / fallback mode without credentials
      return {
        success: false,
        error: "Supabase credentials not configured in environment. Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
      };
    }

    const uniquePath = `projects/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;

    const { data, error } = await supabaseAdmin.storage
      .from(BUCKET_NAME)
      .upload(uniquePath, fileBuffer, {
        contentType,
        upsert: true,
      });

    if (error) {
      return { success: false, error: error.message };
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    return {
      success: true,
      url: publicUrlData.publicUrl,
      path: data.path,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Deletes a file from Supabase Storage by its storage path
 */
export async function deleteFromSupabaseStorage(path: string): Promise<boolean> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return false;
    const { error } = await supabaseAdmin.storage.from(BUCKET_NAME).remove([path]);
    return !error;
  } catch {
    return false;
  }
}

/**
 * Returns public URL for a file in Supabase Storage
 */
export function getSupabasePublicUrl(path: string): string {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return "/aeromax-hero.png";
  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
  return data.publicUrl;
}
