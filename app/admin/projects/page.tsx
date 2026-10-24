"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { store, ProjectItem, ProjectImage } from "@/lib/store";
import { useFeedback } from "@/context/feedback-context";
import { getProjectsAction, createProjectAction, updateProjectAction, deleteProjectAction, toggleProjectPublishedAction } from "@/actions/projects";
import { uploadProjectMediaAction, deleteStorageFileAction } from "@/actions/upload";
import { usePaginatedSearch } from "@/hooks/use-paginated-search";
import { SearchPagination } from "@/components/admin/search-pagination";
import {
  Plus,
  MapPin,
  ExternalLink,
  Upload,
  Pencil,
  Trash2,
  Star,
  ArrowLeft,
  ArrowRight,
  Camera,
  X,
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

const MAX_IMAGES = 8;

export default function AdminProjectsPage() {
  const { showSuccess, showError, showConfirm } = useFeedback();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    type: "",
    location: "",
    duration: "2 weeks",
    scope: "",
    outcome: "",
    image: "/aeromax-hero.png",
  });
  const [formImages, setFormImages] = useState<ProjectImage[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  const {
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    paginatedItems: paginatedProjects,
    totalPages,
    totalFiltered,
  } = usePaginatedSearch(projects, {
    searchableFields: ["title", "type", "location", "scope"],
    pageSize: 9,
  });

  const fetchProjects = async () => {
    try {
      const res = await getProjectsAction();
      if (res.success && res.data) {
        setProjects(res.data);
      }
    } catch {
      setProjects(store.getProjects());
    }
  };

  useEffect(() => {
    let ignore = false;
    getProjectsAction().then((res) => {
      if (!ignore && res.success && res.data) {
        setProjects(res.data);
      }
    });
    return () => {
      ignore = true;
    };
  }, []);

  const handleMultiFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remaining = MAX_IMAGES - formImages.length;
    if (remaining <= 0) {
      showError({ title: "Limit Reached", message: `Maximum ${MAX_IMAGES} images per project.` });
      return;
    }

    const filesToUpload = Array.from(files).slice(0, remaining);
    setUploadingImage(true);

    try {
      const results = await Promise.all(
        filesToUpload.map(async (file) => {
          const fd = new FormData();
          fd.append("file", file);
          return uploadProjectMediaAction(fd);
        })
      );

      const newImages: ProjectImage[] = [];
      let errorCount = 0;

      results.forEach((res) => {
        if (res.success && res.data) {
          const nextOrder = formImages.length + newImages.length;
          newImages.push({
            id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            url: res.data.url,
            order: nextOrder,
            isPrimary: formImages.length === 0 && newImages.length === 0,
          });
        } else {
          errorCount++;
        }
      });

      if (newImages.length > 0) {
        setFormImages((prev) => [...prev, ...newImages]);
        showSuccess({
          title: "Images Uploaded",
          message: `${newImages.length} image${newImages.length > 1 ? "s" : ""} uploaded.${errorCount > 0 ? ` ${errorCount} failed.` : ""}`,
        });
      } else if (errorCount > 0) {
        showError({ title: "Upload Failed", message: "Could not upload images to Supabase Storage." });
      }
    } catch (err: unknown) {
      showError({ title: "Upload Error", message: "Failed to upload files.", details: String(err) });
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = async (imageId: string) => {
    const img = formImages.find((i) => i.id === imageId);
    if (!img) return;

    if (img.url.includes("supabase") || img.url.includes("storage/v1")) {
      await deleteStorageFileAction(img.url);
    }

    const remaining = formImages.filter((i) => i.id !== imageId);
    if (img.isPrimary && remaining.length > 0) {
      remaining[0] = { ...remaining[0], isPrimary: true };
    }
    remaining.forEach((item, idx) => { item.order = idx; });
    setFormImages(remaining);
  };

  const handleSetPrimary = (imageId: string) => {
    setFormImages((prev) =>
      prev.map((img) => ({ ...img, isPrimary: img.id === imageId }))
    );
  };

  const handleMoveImage = (imageId: string, direction: "left" | "right") => {
    setFormImages((prev) => {
      const arr = [...prev];
      const idx = arr.findIndex((i) => i.id === imageId);
      if (idx < 0) return prev;
      const swapIdx = direction === "left" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= arr.length) return prev;
      [arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]];
      arr.forEach((item, i) => { item.order = i; });
      return arr;
    });
  };

  const resetFormData = () => {
    setFormData({
      title: "",
      type: "",
      location: "",
      duration: "2 weeks",
      scope: "",
      outcome: "",
      image: "/aeromax-hero.png",
    });
    setFormImages([]);
  };

  const handleOpenCreate = () => {
    resetFormData();
    setEditingSlug(null);
    setDialogMode("create");
  };

  const handleOpenEdit = (project: ProjectItem) => {
    setFormData({
      title: project.title,
      type: project.type,
      location: project.location,
      duration: project.duration,
      scope: project.scope,
      outcome: project.outcome,
      image: project.image,
    });
    setFormImages(
      project.images && project.images.length > 0
        ? [...project.images].sort((a, b) => a.order - b.order)
        : [{ id: "legacy-0", url: project.image, order: 0, isPrimary: true }]
    );
    setEditingSlug(project.slug);
    setDialogMode("edit");
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const primaryImg = formImages.find((i) => i.isPrimary) ?? formImages[0];
    const coverUrl = primaryImg?.url ?? formData.image;

    const payload = {
      ...formData,
      image: coverUrl,
      images: formImages,
    };

    try {
      if (dialogMode === "edit" && editingSlug) {
        const res = await updateProjectAction(editingSlug, payload);

        if (!res.success || !res.data) {
          showError({
            title: "Failed to Update Project",
            message: res.error || "Could not update the engineering project entry.",
          });
        } else {
          showSuccess({
            title: "Project Updated",
            message: `"${res.data.title}" has been successfully updated.`,
          });
          setDialogMode(null);
          setEditingSlug(null);
          resetFormData();
          await fetchProjects();
        }
      } else {
        const res = await createProjectAction(payload);

        if (!res.success || !res.data) {
          showError({
            title: "Failed to Add Project",
            message: res.error || "Could not save the engineering project entry.",
          });
        } else {
          showSuccess({
            title: "Project Cataloged",
            message: `"${res.data.title}" has been successfully added to the portfolio.`,
          });
          setDialogMode(null);
          resetFormData();
          await fetchProjects();
        }
      }
    } catch (err: unknown) {
      showError({
        title: "Action Exception",
        message: dialogMode === "edit" ? "Failed to execute update project action." : "Failed to execute create project action.",
        details: String(err),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProject = (project: ProjectItem) => {
    showConfirm({
      title: "Delete Project",
      message: `Are you sure you want to delete "${project.title}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          const res = await deleteProjectAction(project.slug);

          if (res.success) {
            showSuccess({
              title: "Project Deleted",
              message: `"${project.title}" has been removed from the portfolio.`,
            });
            await fetchProjects();
          } else {
            showError({
              title: "Delete Failed",
              message: res.error || "Failed to delete the project.",
            });
          }
        } catch (err: unknown) {
          showError({
            title: "Delete Error",
            message: "Failed to delete the project.",
            details: String(err),
          });
        }
      },
    });
  };

  const handleTogglePublished = async (slug: string, currentPublished: boolean) => {
    try {
      const res = await toggleProjectPublishedAction(slug, !currentPublished);

      if (res.success) {
        showSuccess({
          title: "Visibility Updated",
          message: `Project visibility changed to ${!currentPublished ? "Published" : "Draft"}.`,
        });
        await fetchProjects();
      } else {
        showError({
          title: "Update Failed",
          message: res.error || "Failed to update project visibility.",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Toggle Error",
        message: "Failed to update project visibility.",
        details: String(err),
      });
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs uppercase font-mono tracking-widest text-[#d99a36] font-semibold">
            Portfolio Management
          </span>
          <h1 className="text-3xl font-serif text-white mt-1">
            Engineering Projects Catalog
          </h1>
        </div>

        <Button
          variant="amber"
          onClick={handleOpenCreate}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> Add Engineering Project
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
        pageSize={9}
        searchPlaceholder="Search projects by title, type, location..."
      />

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedProjects.map((project) => (
          <div
            key={project.slug}
            className="bg-[#1e2438] border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col justify-between"
          >
            <div>
              <div className="relative h-48 w-full">
                <Image
                  src={project.image || "/aeromax-hero.png"}
                  alt={project.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-3 left-3">
                  {(project.images?.length ?? 0) > 0 && (
                    <span className="bg-[#131726]/85 backdrop-blur-sm border border-slate-700/80 px-2 py-1 rounded-full text-[10px] font-mono text-[#d99a36] flex items-center gap-1">
                      <Camera className="h-3 w-3" /> {project.images!.length}
                    </span>
                  )}
                </div>
                <div className="absolute top-3 right-3">
                  <Badge variant={project.published ? "success" : "secondary"}>
                    {project.published ? "Published" : "Draft"}
                  </Badge>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d99a36] block">
                  {project.type}
                </span>
                <h3 className="text-xl font-serif text-white font-normal">
                  {project.title}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  <span>{project.location}</span>
                </div>
                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                  {project.scope}
                </p>
              </div>
            </div>

            <div className="p-5 pt-0 border-t border-slate-800/80 mt-4 flex items-center justify-between">
              <Link
                href={`/projects/${project.slug}`}
                target="_blank"
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                View Live <ExternalLink className="h-3 w-3" />
              </Link>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenEdit(project)}
                  className="border-slate-700 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteProject(project)}
                  className="border-slate-700 text-xs text-red-400 hover:text-red-300 hover:border-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleTogglePublished(project.slug, project.published)}
                  className="border-slate-700 text-xs"
                >
                  {project.published ? "Set Draft" : "Publish"}
                </Button>
              </div>
            </div>
          </div>
        ))}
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
          pageSize={9}
          searchPlaceholder="Search projects by title, type, location..."
        />
      )}

      {/* Add / Edit Project Dialog */}
      <Dialog open={dialogMode !== null} onOpenChange={(open) => { if (!open) { setDialogMode(null); setEditingSlug(null); } }}>
        <DialogContent className="sm:max-w-2xl bg-[#1e2438] text-white border-slate-700 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif text-white">
              {dialogMode === "edit" ? "Edit Engineering Project" : "Add New Engineering Project"}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {dialogMode === "edit"
                ? "Update the project details and manage images below."
                : "Provide project credentials and upload images to showcase on the public website."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitProject} className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Endurance Technologies"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  HVAC / System Type *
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Site Location *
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

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Execution Duration
                </label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="e.g. 3 weeks"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Scope of Work *
              </label>
              <textarea
                required
                rows={3}
                value={formData.scope}
                onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                placeholder="Supply, installation, piping, pressure testing, and commissioning..."
                className="w-full p-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Commissioning Outcome
              </label>
              <input
                type="text"
                value={formData.outcome}
                onChange={(e) => setFormData({ ...formData, outcome: e.target.value })}
                placeholder="Delivered within timeline ensuring seamless thermal regulation."
                className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
              />
            </div>

            {/* Multi-Image Upload & Gallery Manager */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Project Images ({formImages.length}/{MAX_IMAGES})
                </label>
                {formImages.length < MAX_IMAGES && (
                  <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-[#d99a36] hover:text-[#f4d180] transition-colors">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingImage ? "Uploading..." : "Add Images"}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleMultiFileUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {formImages.length === 0 && !uploadingImage && (
                <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-slate-700 rounded-lg cursor-pointer hover:border-[#d99a36]/50 transition-colors">
                  <Camera className="h-8 w-8 text-slate-600" />
                  <span className="text-xs text-slate-400">Click to upload project images</span>
                  <span className="text-[10px] text-slate-500">JPG, PNG, WebP — Max 10MB each</span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleMultiFileUpload}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
              )}

              {uploadingImage && (
                <div className="flex items-center gap-2 p-3 bg-slate-900/50 rounded-lg">
                  <Upload className="h-4 w-4 text-[#d99a36] animate-pulse" />
                  <span className="text-xs text-[#d99a36]">Uploading to Supabase Storage...</span>
                </div>
              )}

              {formImages.length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {formImages.map((img, idx) => (
                    <div
                      key={img.id}
                      className={`relative group rounded-lg overflow-hidden border-2 transition-colors ${
                        img.isPrimary ? "border-[#d99a36]" : "border-slate-700"
                      }`}
                    >
                      <div className="relative aspect-square">
                        <Image
                          src={img.url}
                          alt={`Image ${idx + 1}`}
                          fill
                          className="object-cover"
                        />
                      </div>

                      {img.isPrimary && (
                        <div className="absolute top-1 left-1 bg-[#d99a36] text-[#131726] px-1.5 py-0.5 rounded text-[9px] font-mono font-bold">
                          PRIMARY
                        </div>
                      )}

                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                        {!img.isPrimary && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimary(img.id)}
                            className="p-1.5 rounded bg-slate-800/90 hover:bg-[#d99a36] text-white transition-colors"
                            title="Set as primary"
                          >
                            <Star className="h-3 w-3" />
                          </button>
                        )}
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => handleMoveImage(img.id, "left")}
                            className="p-1.5 rounded bg-slate-800/90 hover:bg-slate-700 text-white transition-colors"
                            title="Move left"
                          >
                            <ArrowLeft className="h-3 w-3" />
                          </button>
                        )}
                        {idx < formImages.length - 1 && (
                          <button
                            type="button"
                            onClick={() => handleMoveImage(img.id, "right")}
                            className="p-1.5 rounded bg-slate-800/90 hover:bg-slate-700 text-white transition-colors"
                            title="Move right"
                          >
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(img.id)}
                          className="p-1.5 rounded bg-slate-800/90 hover:bg-red-600 text-white transition-colors"
                          title="Remove image"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter className="pt-4 border-t border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => { setDialogMode(null); setEditingSlug(null); }}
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
                  ? (dialogMode === "edit" ? "Updating..." : "Creating...")
                  : (dialogMode === "edit" ? "Update Project" : "Save Project")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
