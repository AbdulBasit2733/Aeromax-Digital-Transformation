"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { HeroSlideItem, ProjectItem, ProductItem } from "@/lib/store";
import { useFeedback } from "@/context/feedback-context";
import { compressImageFile } from "@/lib/image-compressor";
import {
  getHeroSlidesAction,
  createHeroSlideAction,
  updateHeroSlideAction,
  deleteHeroSlideAction,
  toggleHeroSlidePublishedAction,
} from "@/actions/hero";
import { getProjectsAction } from "@/actions/projects";
import { getProductsAction } from "@/actions/products";
import { uploadProjectMediaAction } from "@/actions/upload";
import { usePaginatedSearch } from "@/hooks/use-paginated-search";
import { SearchPagination } from "@/components/admin/search-pagination";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  GripVertical,
  ExternalLink,
  Sparkles,
  X,
  Save,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import { IconButton } from "@/components/admin/icon-button";
import { PageHeader } from "@/components/admin/page-header";
import { SkeletonCards, StateCard } from "@/components/admin/state-card";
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
  const [availableProjects, setAvailableProjects] = useState<ProjectItem[]>([]);
  const [availableProducts, setAvailableProducts] = useState<ProductItem[]>([]);
  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    dwg: "",
    title: "",
    slug: "",
    targetType: "project" as "project" | "product",
    type: "",
    location: "",
    image: "/aeromax-hero.png",
    metric1Label: "",
    metric1Val: "",
    metric2Label: "",
    metric2Val: "",
    badge: "",
    sortOrder: 0,
    published: true,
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
      if (!ignore) {
        if (!res.success) setFailed(true);
        setLoading(false);
      }
    });
    getProjectsAction().then((res) => {
      if (!ignore && res.success && res.data) {
        setAvailableProjects(res.data);
      }
    });
    getProductsAction().then((res) => {
      if (!ignore && res.success && res.data) {
        setAvailableProducts(res.data);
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
      targetType: "project",
      type: "",
      location: "",
      image: "/aeromax-hero.png",
      metric1Label: "",
      metric1Val: "",
      metric2Label: "",
      metric2Val: "",
      badge: "",
      sortOrder: slides.length,
      published: true,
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
      dwg: slide.dwg || "",
      title: slide.title,
      slug: slide.slug || "",
      targetType: slide.targetType || "project",
      type: slide.type || "",
      location: slide.location || "",
      image: slide.image || "/aeromax-hero.png",
      metric1Label: slide.metric1Label || "",
      metric1Val: slide.metric1Val || "",
      metric2Label: slide.metric2Label || "",
      metric2Val: slide.metric2Val || "",
      badge: slide.badge || "",
      sortOrder: slide.sortOrder,
      published: slide.published,
    });
    setEditingId(slide.id);
    setDialogMode("edit");
  };

  const handleAutofillSelection = (slug: string, targetType: "project" | "product") => {
    if (!slug) return;
    if (targetType === "project") {
      const proj = availableProjects.find((p) => p.slug === slug);
      if (proj) {
        setFormData((prev) => ({
          ...prev,
          title: proj.title,
          slug: proj.slug,
          targetType: "project",
          type: proj.type || prev.type,
          location: proj.location || prev.location,
          image: proj.image || prev.image,
          dwg: prev.dwg || `Project #${proj.slug.slice(0, 8)}`,
          metric1Label: prev.metric1Label || "Timeline",
          metric1Val: prev.metric1Val || proj.duration || "Completed",
          metric2Label: prev.metric2Label || "Scope",
          metric2Val: prev.metric2Val || "Certified Install",
          badge: prev.badge || "Featured Project",
        }));
      }
    } else {
      const prod = availableProducts.find((p) => p.slug === slug);
      if (prod) {
        setFormData((prev) => ({
          ...prev,
          title: prod.title,
          slug: prod.slug,
          targetType: "product",
          type: prod.capacity ? `${prod.brand} • ${prod.capacity}` : prod.category,
          location: prod.brand || "Industrial Supply",
          image: prod.image || prev.image,
          dwg: prev.dwg || `Product #${prod.slug.slice(0, 8)}`,
          metric1Label: prev.metric1Label || "Category",
          metric1Val: prev.metric1Val || prod.category,
          metric2Label: prev.metric2Label || "Warranty",
          metric2Val: prev.metric2Val || prod.warranty || "Standard",
          badge: prev.badge || "Featured Product",
        }));
      }
    }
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

  const retryLoad = async () => {
    setFailed(false);
    setLoading(true);
    try {
      const res = await getHeroSlidesAction();
      if (res.success && res.data) {
        setSlides(res.data.sort((a, b) => a.sortOrder - b.sortOrder));
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Content Management"
        title="Hero Slide Manager"
        description="Curate the slides shown in the landing page hero carousel."
      >
        <IconButton
          icon={Plus}
          label="Add hero slide"
          showLabel
          tone="primary"
          onClick={handleOpenCreate}
        />
      </PageHeader>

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

      {loading && <SkeletonCards count={3} />}
      {!loading && failed && (
        <StateCard
          variant="error"
          title="Couldn't load hero slides"
          message="Check your connection and try again."
          onRetry={retryLoad}
        />
      )}
      <div className="space-y-3 sm:space-y-4">
        {paginatedSlides.map((slide) => (
          <div
            key={slide.id}
            className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-deep-purple/12 bg-white shadow-card transition-all hover:border-vibrant-purple/40 hover:shadow-card-hover motion-reduce:transition-none sm:flex-row"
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

            <div className="min-w-0 flex-1 space-y-3 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-deep-purple/60" />
                    <span className="text-[11px] font-mono text-deep-purple/60 uppercase tracking-wider">
                      Slide {slide.id} • Sort: {slide.sortOrder}
                    </span>
                    <Badge variant="outline" className="text-[11px] font-mono capitalize">
                      {slide.targetType === "product" ? "Product" : "Project"}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="break-words text-lg font-display font-extrabold text-deep-purple">{slide.title}</h3>
                    {slide.slug && (
                      <Link
                        href={`/${slide.targetType === "product" ? "products" : "projects"}/${slide.slug}`}
                        target="_blank"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-deep-purple/60 transition-colors hover:bg-soft-lavender/30 hover:text-vibrant-purple"
                        title="View live page"
                        aria-label="View live page"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-vibrant-purple block">
                    {slide.type}
                  </span>
                  <p className="text-xs text-deep-purple/60">{slide.location}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <IconButton
                    icon={Pencil}
                    label="Edit slide"
                    onClick={() => handleOpenEdit(slide)}
                  />
                  <IconButton
                    icon={slide.published ? EyeOff : CheckCircle2}
                    label={slide.published ? "Unpublish (set to draft)" : "Publish slide"}
                    tone={slide.published ? "success" : "default"}
                    onClick={() => handleTogglePublished(slide.id, slide.published)}
                  />
                  <IconButton
                    icon={Trash2}
                    label="Delete slide"
                    tone="danger"
                    onClick={() => handleDeleteSlide(slide)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-deep-purple/10">
                <div className="space-y-0.5">
                  <span className="text-[11px] font-mono text-deep-purple/60 uppercase">{slide.metric1Label}</span>
                  <p className="text-xs text-vibrant-purple font-semibold">{slide.metric1Val}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[11px] font-mono text-deep-purple/60 uppercase">{slide.metric2Label}</span>
                  <p className="text-xs text-vibrant-purple font-semibold">{slide.metric2Val}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[11px] font-mono text-deep-purple/60 uppercase">Project Tag</span>
                  <p className="text-xs text-deep-purple/80 font-mono">{slide.dwg}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[11px] font-mono text-deep-purple/60 uppercase">Badge</span>
                  <p className="text-xs text-deep-purple/80">{slide.badge}</p>
                </div>
              </div>
            </div>
          </div>
        ))}

        {!loading && !failed && paginatedSlides.length === 0 && (
          <div className="text-center py-16 text-deep-purple/50 text-sm">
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
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-2xl bg-white shadow-card text-deep-purple border-deep-purple/15 max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display font-extrabold text-deep-purple">
              {dialogMode === "edit" ? "Edit Hero Slide" : "Add New Hero Slide"}
            </DialogTitle>
            <DialogDescription className="text-deep-purple/60">
              {dialogMode === "edit"
                ? "Update the slide details below."
                : "Configure a new slide for the hero section rotation."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitSlide} className="space-y-4 py-2">
            {/* Target Type Selector & Quick Autofill */}
            <div className="space-y-2 p-3 bg-warm-cream/60 border border-deep-purple/15 rounded-lg">
              <label className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80 block">
                Target Entity Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, targetType: "project" })}
                  className={`min-h-11 py-2 px-3 text-xs font-mono font-semibold rounded-xl border transition-colors ${
                    formData.targetType === "project"
                      ? "bg-deep-purple text-warm-cream border-vibrant-purple font-bold"
                      : "bg-warm-cream text-deep-purple/80 border-deep-purple/15 hover:border-vibrant-purple"
                  }`}
                >
                  Featured Project
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, targetType: "product" })}
                  className={`min-h-11 py-2 px-3 text-xs font-mono font-semibold rounded-xl border transition-colors ${
                    formData.targetType === "product"
                      ? "bg-deep-purple text-warm-cream border-vibrant-purple font-bold"
                      : "bg-warm-cream text-deep-purple/80 border-deep-purple/15 hover:border-vibrant-purple"
                  }`}
                >
                  Commercial Product
                </button>
              </div>

              {/* Quick Autofill Selector */}
              <div className="pt-2 border-t border-deep-purple/15 flex flex-col sm:flex-row sm:items-center gap-2">
                <span className="text-[11px] font-mono text-deep-purple/60 flex items-center gap-1 shrink-0">
                  <Sparkles className="h-3 w-3 text-vibrant-purple" />
                  Quick Autofill:
                </span>
                <select
                  onChange={(e) => handleAutofillSelection(e.target.value, formData.targetType)}
                  defaultValue=""
                  className="w-full h-8 px-2 text-xs bg-warm-cream border border-deep-purple/15 rounded text-deep-purple/80 focus:outline-none focus:border-vibrant-purple"
                >
                  <option value="" disabled>
                    -- Pick an existing {formData.targetType === "product" ? "product" : "project"} to fill fields --
                  </option>
                  {(formData.targetType === "project" ? availableProjects : availableProducts).map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.title} ({item.slug})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label htmlFor="hero-field-1" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Slide ID (Optional)
                </label>
                <input id="hero-field-1"
                  type="text"
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  placeholder="e.g. 04 (Auto)"
                  disabled={dialogMode === "edit"}
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 disabled:opacity-50"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="hero-field-2" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  DWG / Header Tag (Optional)
                </label>
                <input id="hero-field-2"
                  type="text"
                  value={formData.dwg}
                  onChange={(e) => setFormData({ ...formData, dwg: e.target.value })}
                  placeholder="e.g. Project #01 or Product Showcase"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="hero-field-3" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Sort Order
                </label>
                <input id="hero-field-3"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="hero-field-4" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Slide Title *
                </label>
                <input id="hero-field-4"
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. ABS Airtech Facility or Midea V8 Series"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="hero-field-5" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Slug (Optional - links to details)
                </label>
                <input id="hero-field-5"
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="e.g. abs-airtech"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="hero-field-6" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  System Type / Category (Optional)
                </label>
                <input id="hero-field-6"
                  type="text"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  placeholder="e.g. 88 HP Midea VRF System"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="hero-field-7" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Location / Manufacturer (Optional)
                </label>
                <input id="hero-field-7"
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Shendra DMIC, Aurangabad"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="hero-field-8" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Metric 1 Label (Optional)
                </label>
                <input id="hero-field-8"
                  type="text"
                  value={formData.metric1Label}
                  onChange={(e) => setFormData({ ...formData, metric1Label: e.target.value })}
                  placeholder="e.g. Cooling Efficiency"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="hero-field-9" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Metric 1 Value (Optional)
                </label>
                <input id="hero-field-9"
                  type="text"
                  value={formData.metric1Val}
                  onChange={(e) => setFormData({ ...formData, metric1Val: e.target.value })}
                  placeholder="e.g. High Energy Savings"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="hero-field-10" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Metric 2 Label (Optional)
                </label>
                <input id="hero-field-10"
                  type="text"
                  value={formData.metric2Label}
                  onChange={(e) => setFormData({ ...formData, metric2Label: e.target.value })}
                  placeholder="e.g. Testing Verification"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="hero-field-11" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Metric 2 Value (Optional)
                </label>
                <input id="hero-field-11"
                  type="text"
                  value={formData.metric2Val}
                  onChange={(e) => setFormData({ ...formData, metric2Val: e.target.value })}
                  placeholder="e.g. Leak-Proof Tested"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="hero-field-12" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                Badge Text (Optional)
              </label>
              <input id="hero-field-12"
                type="text"
                value={formData.badge}
                onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                placeholder="e.g. Running Successfully or Inverter VRF Spec"
                className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
              />
            </div>

            <div className="flex items-center gap-2.5 p-3 bg-warm-cream/60 border border-deep-purple/15 rounded">
              <input
                id="heroPublished"
                type="checkbox"
                checked={formData.published}
                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                className="w-4 h-4 accent-vibrant-purple rounded cursor-pointer"
              />
              <label htmlFor="heroPublished" className="text-xs text-deep-purple/80 font-semibold cursor-pointer">
                Published (Active on Landing Page Carousel)
              </label>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                Slide Image
              </label>

              {formData.image ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3 bg-warm-cream border border-deep-purple/15 rounded-2xl">
                  <div className="relative h-24 w-36 rounded-lg overflow-hidden border border-deep-purple/15 bg-warm-cream shrink-0">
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
                    <p className="text-xs text-deep-purple/80 truncate font-mono">
                      {formData.image}
                    </p>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-warm-cream hover:bg-soft-lavender/20 text-xs text-vibrant-purple font-semibold cursor-pointer transition-colors">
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
                <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-deep-purple/20 rounded-lg cursor-pointer hover:border-vibrant-purple transition-colors">
                  <Upload className="h-6 w-6 text-deep-purple/60" />
                  <span className="text-xs text-deep-purple/60">Click to upload slide photo</span>
                  <span className="text-[11px] text-deep-purple/60">JPG, PNG, WebP — automatically optimized</span>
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
                <div className="flex items-center gap-2 p-2 bg-warm-cream/60 rounded-lg text-xs text-vibrant-purple animate-pulse">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Optimizing & uploading slide image...</span>
                </div>
              )}
            </div>

            <DialogFooter className="flex flex-row items-center justify-end gap-2 border-t border-deep-purple/12 pt-4 sm:space-x-0">
              <IconButton
                icon={X}
                label="Cancel"
                showLabel
                onClick={() => {
                  setDialogMode(null);
                  setEditingId(null);
                }}
              />
              <IconButton
                type="submit"
                icon={Save}
                label={isSubmitting ? (dialogMode === "edit" ? "Updating..." : "Creating...") : dialogMode === "edit" ? "Update slide" : "Save slide"}
                showLabel
                tone="primary"
                loading={isSubmitting}
              />
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
