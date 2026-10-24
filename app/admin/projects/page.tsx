"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { store, ProjectItem } from "@/lib/store";
import { useFeedback } from "@/context/feedback-context";
import { getProjectsAction, createProjectAction, updateProjectAction, deleteProjectAction, toggleProjectPublishedAction } from "@/actions/projects";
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const fd = new FormData();
      fd.append("file", file);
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
    setEditingSlug(project.slug);
    setDialogMode("edit");
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (dialogMode === "edit" && editingSlug) {
        const res = await updateProjectAction(editingSlug, formData);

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
        const res = await createProjectAction(formData);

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

      {/* Add Project Dialog */}
      <Dialog open={dialogMode !== null} onOpenChange={(open) => { if (!open) { setDialogMode(null); setEditingSlug(null); } }}>
        <DialogContent className="sm:max-w-xl bg-[#1e2438] text-white border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif text-white">
              {dialogMode === "edit" ? "Edit Engineering Project" : "Add New Engineering Project"}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {dialogMode === "edit"
                ? "Update the project details below."
                : "Provide project credentials to showcase on the public website."}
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

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Project Image (Supabase Storage)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  onChange={handleFileUpload}
                  disabled={uploadingImage}
                  className="text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-[#d99a36] hover:file:bg-slate-700 cursor-pointer"
                />
                {uploadingImage && (
                  <span className="text-xs text-[#d99a36] animate-pulse flex items-center gap-1">
                    <Upload className="h-3.5 w-3.5" /> Uploading to Supabase...
                  </span>
                )}
              </div>
              {formData.image && formData.image !== "/aeromax-hero.png" && (
                <p className="text-[10px] text-emerald-400 truncate">Stored at: {formData.image}</p>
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
