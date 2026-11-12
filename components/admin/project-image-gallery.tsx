"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload, Trash2, Star, Loader2 } from "lucide-react";
import { useFeedback } from "@/context/feedback-context";
import { compressImageFile } from "@/lib/image-compressor";
import {
  uploadProjectImageAction,
  deleteProjectImageAction,
  setProjectImagePrimaryAction,
} from "@/actions/project-images";

interface ProjectImage {
  id: string;
  url: string;
  order: number;
  isPrimary: boolean;
}

interface ProjectImageGalleryProps {
  projectSlug: string;
  initialImages: ProjectImage[];
}

export function ProjectImageGallery({
  projectSlug,
  initialImages,
}: ProjectImageGalleryProps) {
  const [images, setImages] = useState<ProjectImage[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showError, showSuccess, showConfirm } = useFeedback();

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check if at limit
    if (images.length >= 5) {
      showError({
        message: "Maximum 5 images allowed per project",
        details: "Please delete an existing image before uploading a new one.",
      });
      return;
    }

    setUploading(true);

    try {
      const optimizedFile = await compressImageFile(file);
      const formData = new FormData();
      formData.append("file", optimizedFile);

      const result = await uploadProjectImageAction(projectSlug, formData);

      if (result.success && result.data) {
        setImages((prev) => [result.data!, ...prev.map((img) => ({ ...img, order: img.order + 1 }))]);
        showSuccess({
          message: "Image uploaded successfully",
        });
      } else {
        showError({
          message: result.error || "Upload failed",
        });
      }
    } catch (error) {
      showError({
        message: "Upload failed",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setUploading(false);
      // Reset input
      event.target.value = "";
    }
  };

  const handleDelete = async (imageId: string) => {
    showConfirm({
      title: "Delete Image",
      message: "Are you sure you want to delete this image? This action cannot be undone.",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        setDeletingId(imageId);
        try {
          const result = await deleteProjectImageAction(imageId);

          if (result.success) {
            setImages((prev) => prev.filter((img) => img.id !== imageId));
            showSuccess({
              message: "Image deleted successfully",
            });
          } else {
            showError({
              message: result.error || "Deletion failed",
            });
          }
        } catch (error) {
          showError({
            message: "Deletion failed",
            details: error instanceof Error ? error.message : "Unknown error",
          });
        } finally {
          setDeletingId(null);
        }
      },
    });
  };

  const handleSetPrimary = async (imageId: string) => {
    try {
      const result = await setProjectImagePrimaryAction(imageId);

      if (result.success && result.data) {
        setImages((prev) =>
          prev.map((img) =>
            img.id === imageId
              ? { ...img, isPrimary: true }
              : { ...img, isPrimary: false }
          )
        );
        showSuccess({
          message: "Primary image updated",
        });
      } else {
        showError({
          message: result.error || "Update failed",
        });
      }
    } catch (error) {
      showError({
        message: "Update failed",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-deep-purple">
          Project Images ({images.length}/5)
        </label>
        {images.length < 5 && (
          <label
            className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 bg-deep-purple text-warm-cream text-xs font-semibold rounded hover:bg-vibrant-purple transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Image
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileSelect}
              disabled={uploading}
              className="hidden"
            />
          </label>
        )}
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {images.map((image) => (
          <div
            key={image.id}
            className="relative bg-white rounded-2xl overflow-hidden border border-deep-purple/15 flex flex-col"
          >
            {/* Image */}
            <div className="relative aspect-[4/3] bg-deep-purple/10">
              <Image
                src={image.url}
                alt="Project image"
                fill
                unoptimized
                className="object-cover"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
              />
              {image.isPrimary && (
                <div className="absolute top-2 left-2 z-10 bg-deep-purple text-warm-cream px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1 shadow">
                  <Star className="h-3 w-3 fill-current" />
                  Primary
                </div>
              )}
              {/* Delete button on top-right of image */}
              <button
                type="button"
                onClick={() => handleDelete(image.id)}
                disabled={deletingId === image.id}
                className="absolute top-2 right-2 z-10 h-9 w-9 rounded-full bg-red-600/90 hover:bg-red-600 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white flex items-center justify-center shadow-md active:scale-90 transition-all disabled:opacity-50 cursor-pointer"
                title="Delete image"
                aria-label="Delete image"
              >
                {deletingId === image.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {/* Action Toolbar */}
            <div className="p-2 bg-deep-purple/90 text-warm-cream border-t border-deep-purple/15 flex items-center justify-between gap-1">
              {!image.isPrimary ? (
                <button
                  type="button"
                  onClick={() => handleSetPrimary(image.id)}
                  className="min-h-9 px-3 py-1 bg-soft-lavender text-deep-purple rounded-lg text-xs font-bold hover:bg-soft-lavender/80 transition-opacity flex items-center gap-1 cursor-pointer"
                  title="Set as primary"
                  aria-label="Set as primary image"
                >
                  <Star className="h-3 w-3" />
                  <span>Set as Main</span>
                </button>
              ) : (
                <span className="text-xs text-soft-lavender font-mono font-semibold px-1">
                  Active Cover
                </span>
              )}
            </div>
          </div>
        ))}

        {/* Empty Slots */}
        {images.length < 5 && (
          <label
            className={`relative aspect-[4/3] border-2 border-dashed border-deep-purple/15 rounded-lg flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-vibrant-purple hover:bg-soft-lavender/20 transition-colors ${
              uploading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-6 w-6 text-soft-lavender animate-spin" />
                <span className="text-xs text-deep-purple/60">Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="h-6 w-6 text-deep-purple/60" />
                <span className="text-xs text-deep-purple/60">Add Image</span>
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileSelect}
              disabled={uploading}
              className="hidden"
            />
          </label>
        )}
      </div>

      {images.length === 0 && (
        <div className="text-center py-8 text-deep-purple/60">
          <p className="text-sm">No images yet. Upload your first image to get started.</p>
        </div>
      )}

      {images.length >= 5 && (
        <div className="text-center py-2 text-xs text-soft-lavender font-medium">
          Maximum image limit reached (5/5)
        </div>
      )}
    </div>
  );
}
