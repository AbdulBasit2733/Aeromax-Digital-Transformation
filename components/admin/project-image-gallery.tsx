"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload, Trash2, Star, Loader2 } from "lucide-react";
import { useFeedback } from "@/context/feedback-context";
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
      const formData = new FormData();
      formData.append("file", file);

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
        <label className="block text-sm font-medium text-[var(--foreground)]">
          Project Images ({images.length}/5)
        </label>
        {images.length < 5 && (
          <label
            className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 bg-[var(--amber)] text-[var(--navy)] text-xs font-semibold rounded hover:bg-[var(--amber-hover)] transition-colors"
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
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {images.map((image) => (
          <div
            key={image.id}
            className="relative group bg-[var(--card)] rounded-lg overflow-hidden border border-[var(--border)]"
          >
            {/* Image */}
            <div className="relative aspect-[4/3]">
              <Image
                src={image.url}
                alt="Project image"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
              />
              {image.isPrimary && (
                <div className="absolute top-2 left-2 bg-[var(--amber)] text-[var(--navy)] px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                  <Star className="h-3 w-3 fill-current" />
                  Primary
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
              {!image.isPrimary && (
                <button
                  onClick={() => handleSetPrimary(image.id)}
                  className="p-2 bg-[var(--amber)] text-[var(--navy)] rounded-full hover:scale-110 transition-transform"
                  title="Set as primary"
                  aria-label="Set as primary image"
                >
                  <Star className="h-4 w-4" />
                </button>
              )}
              <button
                onClick={() => handleDelete(image.id)}
                disabled={deletingId === image.id}
                className="p-2 bg-red-500 text-white rounded-full hover:scale-110 transition-transform disabled:opacity-50"
                title="Delete image"
                aria-label="Delete image"
              >
                {deletingId === image.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        ))}

        {/* Empty Slots */}
        {images.length < 5 && (
          <label
            className={`relative aspect-[4/3] border-2 border-dashed border-[var(--border)] rounded-lg flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[var(--amber)] hover:bg-[var(--muted-bg)] transition-colors ${
              uploading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-6 w-6 text-[var(--amber)] animate-spin" />
                <span className="text-xs text-[var(--muted)]">Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="h-6 w-6 text-[var(--muted)]" />
                <span className="text-xs text-[var(--muted)]">Add Image</span>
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
        <div className="text-center py-8 text-[var(--muted)]">
          <p className="text-sm">No images yet. Upload your first image to get started.</p>
        </div>
      )}

      {images.length >= 5 && (
        <div className="text-center py-2 text-xs text-[var(--amber)] font-medium">
          Maximum image limit reached (5/5)
        </div>
      )}
    </div>
  );
}
