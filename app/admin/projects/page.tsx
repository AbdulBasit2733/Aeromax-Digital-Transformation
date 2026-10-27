"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ProjectItem, ProjectImage } from "@/lib/store";
import { useFeedback } from "@/context/feedback-context";
import { compressImageFile } from "@/lib/image-compressor";
import {
  getProjectsAction,
  createProjectAction,
  updateProjectAction,
  deleteProjectAction,
  toggleProjectPublishedAction,
} from "@/actions/projects";
import { uploadProjectMediaAction } from "@/actions/upload";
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
  CheckCircle2,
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
    } catch (err) {
      console.error("Failed to fetch projects:", err);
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
      showError({
        title: "Limit Reached",
        message: `You can upload up to ${MAX_IMAGES} photos per project.`,
      });
      return;
    }

    const filesToUpload = Array.from(files).slice(0, remaining);
    setUploadingImage(true);

    try {
      const results = await Promise.all(
        filesToUpload.map(async (file) => {
          const optimizedFile = await compressImageFile(file);
          const fd = new FormData();
          fd.append("file", optimizedFile);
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
            isPrimary: false,
          });
        } else {
          errorCount++;
        }
      });

      if (newImages.length > 0) {
        setFormImages((prev) => {
          const merged = [...prev, ...newImages];
          const hasPrimary = merged.some((i) => i.isPrimary);
          if (!hasPrimary && merged.length > 0) {
            merged[0].isPrimary = true;
          }
          return merged;
        });

        showSuccess({
          title: "Photos Uploaded",
          message: `${newImages.length} photo${newImages.length > 1 ? "s" : ""} uploaded successfully.${
            errorCount > 0 ? ` ${errorCount} photo failed.` : ""
          }`,
        });
      } else if (errorCount > 0) {
        showError({
          title: "Upload Failed",
          message: "Could not upload photos. Please check file formats and try again.",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Upload Error",
        message: "Failed to upload files. Please try again.",
        details: String(err),
      });
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = (imageId: string) => {
    setFormImages((prev) => {
      const remaining = prev.filter((i) => i.id !== imageId);
      if (remaining.length > 0) {
        const hasPrimary = remaining.some((i) => i.isPrimary);
        if (!hasPrimary) {
          remaining[0] = { ...remaining[0], isPrimary: true };
        }
      }
      return remaining.map((item, idx) => ({ ...item, order: idx }));
    });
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
      return arr.map((item, i) => ({ ...item, order: i }));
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

    const projectImages =
      project.images && project.images.length > 0
        ? [...project.images].sort((a, b) => a.order - b.order)
        : [{ id: "legacy-0", url: project.image || "/aeromax-hero.png", order: 0, isPrimary: true }];

    const hasPrimary = projectImages.some((i) => i.isPrimary);
    if (!hasPrimary && projectImages.length > 0) {
      projectImages[0].isPrimary = true;
    }

    setFormImages(projectImages);
    setEditingSlug(project.slug);
    setDialogMode("edit");
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const normalizedImages = formImages.map((img, idx) => ({
      ...img,
      order: idx,
    }));

    const primaryImg = normalizedImages.find((i) => i.isPrimary) ?? normalizedImages[0];
    const coverUrl = primaryImg?.url ?? formData.image ?? "/aeromax-hero.png";

    if (normalizedImages.length > 0 && !normalizedImages.some((i) => i.isPrimary)) {
      normalizedImages[0].isPrimary = true;
    }

    const payload = {
      ...formData,
      image: coverUrl,
      images: normalizedImages,
    };

    try {
      if (dialogMode === "edit" && editingSlug) {
        const res = await updateProjectAction(editingSlug, payload);

        if (!res.success || !res.data) {
          showError({
            title: "Update Failed",
            message: res.error || "Could not update the project details.",
          });
        } else {
          showSuccess({
            title: "Project Updated",
            message: `"${res.data.title}" has been updated successfully.`,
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
            message: res.error || "Could not save the new project.",
          });
        } else {
          showSuccess({
            title: "Project Added",
            message: `"${res.data.title}" has been added to the project portfolio.`,
          });
          setDialogMode(null);
          resetFormData();
          await fetchProjects();
        }
      }
    } catch (err: unknown) {
      showError({
        title: "Action Error",
        message:
          dialogMode === "edit"
            ? "Failed to update project. Please try again."
            : "Failed to save project. Please try again.",
        details: String(err),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProject = (project: ProjectItem) => {
    showConfirm({
      title: "Delete Project",
      message: `Are you sure you want to delete "${project.title}"? This cannot be undone.`,
      confirmLabel: "Delete Project",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          const res = await deleteProjectAction(project.slug);

          if (res.success) {
            showSuccess({
              title: "Project Deleted",
              message: `"${project.title}" has been removed from the website.`,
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
          title: "Status Updated",
          message: `Project is now ${!currentPublished ? "Published (Visible on Website)" : "Draft (Hidden)"}.`,
        });
        await fetchProjects();
      } else {
        showError({
          title: "Update Failed",
          message: res.error || "Failed to change project visibility.",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Status Error",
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
            Project Management
          </span>
          <h1 className="text-3xl font-serif text-white mt-1">
            Projects List
          </h1>
        </div>

        <Button
          variant="amber"
          onClick={handleOpenCreate}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> Add New Project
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
        searchPlaceholder="Search projects by name, system type, location..."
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
                  unoptimized
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute top-3 left-3">
                  {(project.images?.length ?? 0) > 0 && (
                    <span className="bg-[#131726]/85 backdrop-blur-sm border border-slate-700/80 px-2 py-1 rounded-full text-[10px] font-mono text-[#d99a36] flex items-center gap-1">
                      <Camera className="h-3 w-3" /> {project.images!.length} Photos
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
                View on Website <ExternalLink className="h-3 w-3" />
              </Link>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenEdit(project)}
                  className="border-slate-700 text-xs"
                  title="Edit Project"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteProject(project)}
                  className="border-slate-700 text-xs text-red-400 hover:text-red-300 hover:border-red-700"
                  title="Delete Project"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleTogglePublished(project.slug, project.published)}
                  className="border-slate-700 text-xs"
                >
                  {project.published ? "Set to Draft" : "Publish"}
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
          searchPlaceholder="Search projects by name, system type, location..."
        />
      )}

      {/* Add / Edit Project Dialog */}
      <Dialog
        open={dialogMode !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDialogMode(null);
            setEditingSlug(null);
          }
        }}
      >
        <DialogContent className="w-[95vw] sm:max-w-2xl bg-[#1e2438] text-white border-slate-700 max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif text-white">
              {dialogMode === "edit" ? "Edit Project Details" : "Add New Project"}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {dialogMode === "edit"
                ? "Update the project information and photo gallery below."
                : "Fill out the project details and upload photos to show on the website."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitProject} className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Project Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Endurance Technologies Plant"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  System / HVAC Type *
                </label>
                <input
                  type="text"
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  placeholder="e.g. 110 HP Daikin VRV Air Conditioning System"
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
                  placeholder="e.g. Waluj MIDC, Chhatrapati Sambhajinagar"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Project Duration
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
                placeholder="Supply, ducting, copper piping, pressure testing, and final commissioning..."
                className="w-full p-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Project Outcome / Result
              </label>
              <input
                type="text"
                value={formData.outcome}
                onChange={(e) => setFormData({ ...formData, outcome: e.target.value })}
                placeholder="Completed within timeline with smooth cooling and zero leakage."
                className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
              />
            </div>

            {/* Multi-Image Upload & Gallery Manager */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Project Photos ({formImages.length}/{MAX_IMAGES})
                </label>
                {formImages.length < MAX_IMAGES && (
                  <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-[#d99a36] hover:text-[#f4d180] transition-colors">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingImage ? "Uploading..." : "Upload Photos"}</span>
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
                  <span className="text-xs text-slate-400">Click or tap to upload project photos</span>
                  <span className="text-[10px] text-slate-500">JPG, PNG, WebP — Max 10MB per photo</span>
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
                  <span className="text-xs text-[#d99a36]">Uploading photos to cloud storage...</span>
                </div>
              )}

              {formImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {formImages.map((img, idx) => (
                    <div
                      key={img.id || `img-${idx}`}
                      className={`relative rounded-xl overflow-hidden border-2 bg-slate-900 transition-all flex flex-col shadow-md ${
                        img.isPrimary
                          ? "border-[#d99a36] shadow-[#d99a36]/10"
                          : "border-slate-700/80 hover:border-slate-600"
                      }`}
                    >
                      {/* Photo Preview */}
                      <div className="relative aspect-square w-full bg-slate-950 overflow-hidden group/photo">
                        <Image
                          src={img.url}
                          alt={`Project Photo ${idx + 1}`}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          className="object-cover"
                        />

                        {img.isPrimary ? (
                          <div className="absolute top-1.5 left-1.5 z-10 bg-[#d99a36] text-[#131726] px-2 py-0.5 rounded text-[9px] font-mono font-bold shadow-md flex items-center gap-1">
                            <Star className="h-2.5 w-2.5 fill-current" />
                            <span>MAIN PHOTO</span>
                          </div>
                        ) : (
                          <span className="absolute top-1.5 left-1.5 z-10 bg-black/70 text-slate-300 px-1.5 py-0.5 rounded text-[9px] font-mono">
                            #{idx + 1}
                          </span>
                        )}

                        {/* Delete Button on Top Right of Image */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage(img.id);
                          }}
                          className="absolute top-1.5 right-1.5 z-10 h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center shadow-lg active:scale-90 transition-all cursor-pointer"
                          title="Delete photo"
                          aria-label="Delete photo"
                        >
                          <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </button>
                      </div>

                      {/* Action Toolbar */}
                      <div className="p-1.5 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-1">
                        <div>
                          {!img.isPrimary ? (
                            <button
                              type="button"
                              onClick={() => handleSetPrimary(img.id)}
                              className="h-7 sm:h-8 px-2 rounded bg-slate-800 hover:bg-[#d99a36] hover:text-[#131726] text-slate-300 text-[10px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                              title="Set as Main Photo"
                              aria-label="Set as Main Photo"
                            >
                              <Star className="h-3 w-3 text-[#d99a36]" />
                              <span className="text-[10px]">Set Main</span>
                            </button>
                          ) : (
                            <span className="text-[10px] font-mono text-[#d99a36] font-semibold px-1.5 flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" /> Cover
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => handleMoveImage(img.id, "left")}
                              className="h-7 w-7 sm:h-8 sm:w-8 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                              title="Move photo left"
                              aria-label="Move photo left"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {idx < formImages.length - 1 && (
                            <button
                              type="button"
                              onClick={() => handleMoveImage(img.id, "right")}
                              className="h-7 w-7 sm:h-8 sm:w-8 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                              title="Move photo right"
                              aria-label="Move photo right"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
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
                onClick={() => {
                  setDialogMode(null);
                  setEditingSlug(null);
                }}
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
                  ? (dialogMode === "edit" ? "Updating..." : "Saving...")
                  : (dialogMode === "edit" ? "Update Project" : "Save Project")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
