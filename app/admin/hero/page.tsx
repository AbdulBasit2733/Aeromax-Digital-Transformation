"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { HeroSlideItem } from "@/lib/store";
import { useFeedback } from "@/context/feedback-context";
import { compressImageFile } from "@/lib/image-compressor";
import {
  getHeroSlidesAction,
  createHeroSlideAction,
  updateHeroSlideAction,
  deleteHeroSlideAction,
  toggleHeroSlidePublishedAction,
} from "@/actions/hero";
import { uploadProjectMediaAction } from "@/actions/upload";
import { usePaginatedSearch } from "@/hooks/use-paginated-search";
import { SearchPagination } from "@/components/admin/search-pagination";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  GripVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function AdminHeroPage() {
  const { showSuccess, showError, showConfirm } = useFeedback();
  const [slides, setSlides] = useState<HeroSlideItem[]>([]);
  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    dwg: "",
    title: "",
    slug: "",
    type: "",
    location: "",
    image: "/aeromax-hero.png",
    metric1Label: "",
    metric1Val: "",
    metric2Label: "",
    metric2Val: "",
    badge: "",
    sortOrder: 0,
  });

  const sortedSlides = [...slides].sort((a, b) => a.sortOrder - b.sortOrder);

  const {
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    paginatedItems: paginatedSlides,
    totalPages,
    totalFiltered,
  } = usePaginatedSearch(sortedSlides, {
    searchableFields: ["title", "type", "location", "badge"],
    pageSize: 6,
  });

  const fetchSlides = async () => {
    try {
      const res = await getHeroSlidesAction();
      if (res.success && res.data) {
        setSlides(res.data.sort((a, b) => a.sortOrder - b.sortOrder));
      }
    } catch {
      setSlides([]);
    }
  };

  useEffect(() => {
    let ignore = false;
    getHeroSlidesAction().then((res) => {
      if (!ignore && res.success && res.data) {
        setSlides(res.data.sort((a, b) => a.sortOrder - b.sortOrder));
      }
    });
    return () => {
      ignore = true;
    };
  }, []);

  const resetFormData = () => {
    setFormData({
      id: "",
      dwg: "",
      title: "",
      slug: "",
      type: "",
      location: "",
      image: "/aeromax-hero.png",
      metric1Label: "",
      metric1Val: "",
      metric2Label: "",
      metric2Val: "",
      badge: "",
      sortOrder: slides.length,
    });
  };

  const handleOpenCreate = () => {
    resetFormData();
    setEditingId(null);
    setDialogMode("create");
  };

  const handleOpenEdit = (slide: HeroSlideItem) => {
    setFormData({
      id: slide.id,
      dwg: slide.dwg,
      title: slide.title,
      slug: slide.slug,
      type: slide.type,
      location: slide.location,
      image: slide.image,
      metric1Label: slide.metric1Label,
      metric1Val: slide.metric1Val,
      metric2Label: slide.metric2Label,
      metric2Val: slide.metric2Val,
      badge: slide.badge,
      sortOrder: slide.sortOrder,
    });
    setEditingId(slide.id);
    setDialogMode("edit");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const optimizedFile = await compressImageFile(file);
      const fd = new FormData();
      fd.append("file", optimizedFile);
      const res = await uploadProjectMediaAction(fd);

      if (!res.success || !res.data) {
        showError({
          title: "Upload Failed",
          message: res.error || "Could not upload asset to Supabase Storage.",
        });
      } else {
        setFormData((prev) => ({ ...prev, image: res.data!.url }));
        showSuccess({
          title: "Image Uploaded",
          message: "Asset uploaded to Supabase Storage successfully.",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Upload Error",
        message: "Failed to upload file.",
        details: String(err),
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmitSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (dialogMode === "edit" && editingId) {
        const res = await updateHeroSlideAction(editingId, formData);

        if (!res.success || !res.data) {
          showError({
            title: "Failed to Update Slide",
            message: res.error || "Could not update the hero slide.",
          });
        } else {
          showSuccess({
            title: "Slide Updated",
            message: `"${res.data.title}" has been successfully updated.`,
          });
          setDialogMode(null);
          setEditingId(null);
          resetFormData();
          await fetchSlides();
        }
      } else {
        const res = await createHeroSlideAction({
          ...formData,
          id: formData.id || String(slides.length + 1).padStart(2, "0"),
        });

        if (!res.success || !res.data) {
          showError({
            title: "Failed to Add Slide",
            message: res.error || "Could not save the hero slide.",
          });
        } else {
          showSuccess({
            title: "Slide Created",
            message: `"${res.data.title}" has been added to the hero rotation.`,
          });
          setDialogMode(null);
          resetFormData();
          await fetchSlides();
        }
      }
    } catch (err: unknown) {
      showError({
        title: "Action Exception",
        message: dialogMode === "edit" ? "Failed to execute update slide action." : "Failed to execute create slide action.",
        details: String(err),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSlide = (slide: HeroSlideItem) => {
    showConfirm({
      title: "Delete Hero Slide",
      message: `Are you sure you want to delete "${slide.title}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          const res = await deleteHeroSlideAction(slide.id);

          if (res.success) {
            showSuccess({
              title: "Slide Deleted",
              message: `"${slide.title}" has been removed from the hero rotation.`,
            });
            await fetchSlides();
          } else {
            showError({
              title: "Delete Failed",
              message: res.error || "Failed to delete the slide.",
            });
          }
        } catch (err: unknown) {
          showError({
            title: "Delete Error",
            message: "Failed to delete the slide.",
            details: String(err),
          });
        }
      },
    });
  };

  const handleTogglePublished = async (id: string, currentPublished: boolean) => {
    try {
      const res = await toggleHeroSlidePublishedAction(id, !currentPublished);

      if (res.success) {
        showSuccess({
          title: "Visibility Updated",
          message: `Slide visibility changed to ${!currentPublished ? "Published" : "Draft"}.`,
        });
        await fetchSlides();
      } else {
        showError({
          title: "Update Failed",
          message: res.error || "Failed to update slide visibility.",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Toggle Error",
        message: "Failed to update slide visibility.",
        details: String(err),
      });
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs uppercase font-mono tracking-widest text-[#d99a36] font-semibold">
            Content Management
          </span>
          <h1 className="text-3xl font-serif text-white mt-1">
            Hero Slide Manager
          </h1>
        </div>

        <Button
          variant="amber"
          onClick={handleOpenCreate}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> Add Hero Slide
        </Button>
      </div>

      {/* Search & Pagination */}
      <SearchPagination
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        totalItems={totalFiltered}
        pageSize={6}
        searchPlaceholder="Search slides by title, type, location, badge..."
      />

      <div className="space-y-4">
        {paginatedSlides.map((slide) => (
          <div
            key={slide.id}
            className="bg-[#1e2438] border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col sm:flex-row"
          >
            <div className="relative h-48 sm:h-auto sm:w-64 flex-shrink-0">
              <Image
                src={slide.image || "/aeromax-hero.png"}
                alt={slide.title}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 256px"
                className="object-cover"
              />
              <div className="absolute top-3 left-3">
                <Badge variant={slide.published ? "success" : "secondary"}>
                  {slide.published ? "Published" : "Draft"}
                </Badge>
              </div>
            </div>

            <div className="flex-1 p-5 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-slate-500" />
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                      Slide {slide.id} • Sort: {slide.sortOrder}
                    </span>
                  </div>
                  <h3 className="text-lg font-serif text-white">{slide.title}</h3>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d99a36] block">
                    {slide.type}
                  </span>
                  <p className="text-xs text-slate-400">{slide.location}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenEdit(slide)}
                    className="border-slate-700 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteSlide(slide)}
                    className="border-slate-700 text-xs text-red-400 hover:text-red-300 hover:border-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTogglePublished(slide.id, slide.published)}
                    className="border-slate-700 text-xs"
                  >
                    {slide.published ? "Set Draft" : "Publish"}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/80">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">{slide.metric1Label}</span>
                  <p className="text-xs text-[#d99a36] font-semibold">{slide.metric1Val}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">{slide.metric2Label}</span>
                  <p className="text-xs text-[#d99a36] font-semibold">{slide.metric2Val}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Project Tag</span>
                  <p className="text-xs text-slate-300 font-mono">{slide.dwg}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Badge</span>
                  <p className="text-xs text-slate-300">{slide.badge}</p>
                </div>
              </div>
            </div>
          </div>
        ))}

        {paginatedSlides.length === 0 && (
          <div className="text-center py-16 text-slate-500 text-sm">
            {slides.length === 0 ? "No hero slides configured. Add one to get started." : "No slides match your search."}
          </div>
        )}
      </div>

      {/* Bottom Pagination */}
      {totalPages > 1 && (
        <SearchPagination
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={totalFiltered}
          pageSize={6}
          searchPlaceholder="Search slides by title, type, location, badge..."
        />
      )}

      <Dialog open={dialogMode !== null} onOpenChange={(open) => { if (!open) { setDialogMode(null); setEditingId(null); } }}>
        <DialogContent className="w-[95vw] sm:max-w-2xl bg-[#1e2438] text-white border-slate-700 max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif text-white">
              {dialogMode === "edit" ? "Edit Hero Slide" : "Add New Hero Slide"}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {dialogMode === "edit"
                ? "Update the slide details below."
                : "Configure a new slide for the hero section rotation."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitSlide} className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Slide ID *
                </label>
                <input
                  type="text"
                  required
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  placeholder="e.g. 04"
                  disabled={dialogMode === "edit"}
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] disabled:opacity-50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Project Reference / Tag *
                </label>
                <input
                  type="text"
                  required
                  value={formData.dwg}
                  onChange={(e) => setFormData({ ...formData, dwg: e.target.value })}
                  placeholder="e.g. Featured Project"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Slide Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Endurance Technologies Facility"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Project Slug *
                </label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="e.g. endurance-technologies"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  System Type *
                </label>
                <input
                  type="text"
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  placeholder="e.g. 110 HP Daikin VRV System"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Location *
                </label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Waluj MIDC, Aurangabad"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Metric 1 Label *
                </label>
                <input
                  type="text"
                  required
                  value={formData.metric1Label}
                  onChange={(e) => setFormData({ ...formData, metric1Label: e.target.value })}
                  placeholder="e.g. Thermal COP"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Metric 1 Value *
                </label>
                <input
                  type="text"
                  required
                  value={formData.metric1Val}
                  onChange={(e) => setFormData({ ...formData, metric1Val: e.target.value })}
                  placeholder="e.g. 4.8 High-Efficiency"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Metric 2 Label *
                </label>
                <input
                  type="text"
                  required
                  value={formData.metric2Label}
                  onChange={(e) => setFormData({ ...formData, metric2Label: e.target.value })}
                  placeholder="e.g. Hold Pressure"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Metric 2 Value *
                </label>
                <input
                  type="text"
                  required
                  value={formData.metric2Val}
                  onChange={(e) => setFormData({ ...formData, metric2Val: e.target.value })}
                  placeholder="e.g. Leak-Proof Tested"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Badge Text *
              </label>
              <input
                type="text"
                required
                value={formData.badge}
                onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                placeholder="e.g. LIVE COMMISSIONED SPEC"
                className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Slide Image
              </label>

              {formData.image ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3 bg-slate-900 border border-slate-800 rounded-xl">
                  <div className="relative h-24 w-36 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 shrink-0">
                    <Image
                      src={formData.image}
                      alt="Slide preview"
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="144px"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <p className="text-xs text-slate-300 truncate font-mono">
                      {formData.image}
                    </p>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-[#d99a36] font-semibold cursor-pointer transition-colors">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Replace Photo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileUpload}
                        disabled={uploadingImage}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-slate-700 rounded-lg cursor-pointer hover:border-[#d99a36]/50 transition-colors">
                  <Upload className="h-6 w-6 text-slate-500" />
                  <span className="text-xs text-slate-400">Click to upload slide photo</span>
                  <span className="text-[10px] text-slate-500">JPG, PNG, WebP — automatically optimized</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileUpload}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
              )}

              {uploadingImage && (
                <div className="flex items-center gap-2 p-2 bg-slate-900/50 rounded-lg text-xs text-[#d99a36] animate-pulse">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Optimizing & uploading slide image...</span>
                </div>
              )}
            </div>

            <DialogFooter className="pt-4 border-t border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => { setDialogMode(null); setEditingId(null); }}
                className="border-slate-700 text-slate-300"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                variant="amber"
              >
                {isSubmitting
                  ? dialogMode === "edit" ? "Updating..." : "Creating..."
                  : dialogMode === "edit" ? "Update Slide" : "Save Slide"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
