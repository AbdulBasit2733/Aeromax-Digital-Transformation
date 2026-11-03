"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useFeedback } from "@/context/feedback-context";
import {
  getServicesAction,
  createServiceAction,
  updateServiceAction,
  deleteServiceAction,
  toggleServicePublishedAction,
} from "@/actions/services";
import { ServiceItem } from "@/lib/store";
import { usePaginatedSearch } from "@/hooks/use-paginated-search";
import { SearchPagination } from "@/components/admin/search-pagination";
import {
  Plus,
  ExternalLink,
  Pencil,
  Trash2,
  Cog,
  Zap,
  Droplets,
  Wind,
  Leaf,
  Layers,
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

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Cog,
  Zap,
  Droplets,
  Wind,
  Leaf,
  Layers,
};

const iconOptions = ["Cog", "Zap", "Droplets", "Wind", "Leaf", "Layers"];

export default function AdminServicesPage() {
  const { showSuccess, showError, showConfirm } = useFeedback();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    overview: "",
    highlights: "",
    standards: "",
    icon: "Layers",
    sortOrder: 0,
    published: true,
  });

  const sortedServices = [...services].sort((a, b) => a.sortOrder - b.sortOrder);

  const {
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    paginatedItems: paginatedServices,
    totalPages,
    totalFiltered,
  } = usePaginatedSearch(sortedServices, {
    searchableFields: ["title", "category", "overview"],
    pageSize: 9,
  });

  const fetchServices = async () => {
    try {
      const res = await getServicesAction();
      if (res.success && res.data) {
        setServices(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch services:", err);
    }
  };

  useEffect(() => {
    let ignore = false;
    getServicesAction().then((res) => {
      if (!ignore && res.success && res.data) {
        setServices(res.data);
      }
    });
    return () => {
      ignore = true;
    };
  }, []);

  const resetFormData = () => {
    setFormData({
      title: "",
      category: "",
      overview: "",
      highlights: "",
      standards: "",
      icon: "Layers",
      sortOrder: 0,
      published: true,
    });
  };

  const handleOpenCreate = () => {
    resetFormData();
    setEditingSlug(null);
    setDialogMode("create");
  };

  const handleOpenEdit = (service: ServiceItem) => {
    setFormData({
      title: service.title,
      category: service.category,
      overview: service.overview,
      highlights: service.highlights.join("\n"),
      standards: service.standards,
      icon: service.icon,
      sortOrder: service.sortOrder,
      published: service.published,
    });
    setEditingSlug(service.slug);
    setDialogMode("edit");
  };

  const handleSubmitService = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        title: formData.title,
        category: formData.category,
        overview: formData.overview,
        highlights: formData.highlights
          .split("\n")
          .map((h) => h.trim())
          .filter(Boolean),
        standards: formData.standards,
        icon: formData.icon,
        sortOrder: Number(formData.sortOrder),
        published: formData.published,
      };

      if (dialogMode === "edit" && editingSlug) {
        const res = await updateServiceAction(editingSlug, payload);

        if (!res.success || !res.data) {
          showError({
            title: "Update Failed",
            message: res.error || "Could not update the service entry.",
          });
        } else {
          showSuccess({
            title: "Service Updated",
            message: `"${res.data.title}" has been updated successfully.`,
          });
          setDialogMode(null);
          setEditingSlug(null);
          resetFormData();
          await fetchServices();
        }
      } else {
        const res = await createServiceAction(payload);

        if (!res.success || !res.data) {
          showError({
            title: "Failed to Add Service",
            message: res.error || "Could not save the service entry.",
          });
        } else {
          showSuccess({
            title: "Service Added",
            message: `"${res.data.title}" has been added to the services catalog.`,
          });
          setDialogMode(null);
          resetFormData();
          await fetchServices();
        }
      }
    } catch (err: unknown) {
      showError({
        title: "Action Error",
        message:
          dialogMode === "edit"
            ? "Failed to update service. Please try again."
            : "Failed to create service. Please try again.",
        details: String(err),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteService = (service: ServiceItem) => {
    showConfirm({
      title: "Delete Service",
      message: `Are you sure you want to delete "${service.title}"? This cannot be undone.`,
      confirmLabel: "Delete Service",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          const res = await deleteServiceAction(service.slug);

          if (res.success) {
            showSuccess({
              title: "Service Deleted",
              message: `"${service.title}" has been removed from the website.`,
            });
            await fetchServices();
          } else {
            showError({
              title: "Delete Failed",
              message: res.error || "Failed to delete the service.",
            });
          }
        } catch (err: unknown) {
          showError({
            title: "Delete Error",
            message: "Failed to delete the service.",
            details: String(err),
          });
        }
      },
    });
  };

  const handleTogglePublished = async (
    slug: string,
    currentPublished: boolean
  ) => {
    try {
      const res = await toggleServicePublishedAction(slug, !currentPublished);

      if (res.success) {
        showSuccess({
          title: "Status Updated",
          message: `Service is now ${
            !currentPublished ? "Published (Visible on Website)" : "Draft (Hidden)"
          }.`,
        });
        await fetchServices();
      } else {
        showError({
          title: "Update Failed",
          message: res.error || "Failed to change service visibility.",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Status Error",
        message: "Failed to update service visibility.",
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
            Service Management
          </span>
          <h1 className="text-3xl font-serif text-white mt-1">
            Services List
          </h1>
        </div>

        <Button
          variant="amber"
          onClick={handleOpenCreate}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> Add New Service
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
        searchPlaceholder="Search services by name, category, description..."
      />

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedServices.map((service) => {
          const IconComp = iconMap[service.icon] || Layers;
          return (
            <div
              key={service.slug}
              className="bg-[#1e2438] border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col justify-between"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-lg bg-[#d99a36]/10 text-[#d99a36] border border-[#d99a36]/20">
                    <IconComp className="h-6 w-6" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-500">
                      Order: {service.sortOrder}
                    </span>
                    <Badge variant={service.published ? "success" : "secondary"}>
                      {service.published ? "Published" : "Draft"}
                    </Badge>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d99a36] block">
                    {service.category}
                  </span>
                  <h3 className="text-xl font-serif text-white font-normal mt-1">
                    {service.title}
                  </h3>
                </div>

                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                  {service.overview}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {service.highlights.slice(0, 2).map((h, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded"
                    >
                      {h.length > 40 ? h.slice(0, 40) + "..." : h}
                    </span>
                  ))}
                  {service.highlights.length > 2 && (
                    <span className="text-[10px] text-slate-500">
                      +{service.highlights.length - 2} more
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-slate-800/80 mt-4 flex items-center justify-between">
                <Link
                  href={`/services/${service.slug}`}
                  target="_blank"
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                >
                  View on Website <ExternalLink className="h-3 w-3" />
                </Link>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenEdit(service)}
                    className="border-slate-700 text-xs"
                    title="Edit Service"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteService(service)}
                    className="border-slate-700 text-xs text-red-400 hover:text-red-300 hover:border-red-700"
                    title="Delete Service"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handleTogglePublished(service.slug, service.published)
                    }
                    className="border-slate-700 text-xs"
                  >
                    {service.published ? "Set to Draft" : "Publish"}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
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
          searchPlaceholder="Search services by name, category, description..."
        />
      )}

      {/* Create / Edit Dialog */}
      <Dialog
        open={dialogMode !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDialogMode(null);
            setEditingSlug(null);
          }
        }}
      >
        <DialogContent className="w-[95vw] sm:max-w-xl bg-[#1e2438] text-white border-slate-700 max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif text-white">
              {dialogMode === "edit" ? "Edit Service" : "Add New Service"}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {dialogMode === "edit"
                ? "Update the service details below."
                : "Fill out the service details to show on the website."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitService} className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Service Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g. Mechanical Systems"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Category *
                </label>
                <input
                  type="text"
                  required
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="e.g. Heavy Engineering & MEP"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Service Description *
              </label>
              <textarea
                required
                rows={3}
                value={formData.overview}
                onChange={(e) =>
                  setFormData({ ...formData, overview: e.target.value })
                }
                placeholder="Describe what is included in this service..."
                className="w-full p-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Key Features (one item per line)
              </label>
              <textarea
                rows={4}
                value={formData.highlights}
                onChange={(e) =>
                  setFormData({ ...formData, highlights: e.target.value })
                }
                placeholder={
                  "Ductwork fabrication and airflow design\nVibration control and noise reduction\nPipeline pressure testing and handover"
                }
                className="w-full p-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Engineering Standards
                </label>
                <input
                  type="text"
                  value={formData.standards}
                  onChange={(e) =>
                    setFormData({ ...formData, standards: e.target.value })
                  }
                  placeholder="e.g. NBC & Industry Standards"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Display Order
                </label>
                <input
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      sortOrder: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Display Icon
              </label>
              <div className="grid grid-cols-6 gap-2">
                {iconOptions.map((iconName) => {
                  const Icon = iconMap[iconName] || Layers;
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, icon: iconName })
                      }
                      className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 transition-colors ${
                        formData.icon === iconName
                          ? "border-[#d99a36] bg-[#d99a36]/10 text-[#d99a36]"
                          : "border-slate-700 hover:border-slate-500 text-slate-400"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-[10px]">{iconName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-3 bg-slate-900/60 border border-slate-700 rounded">
              <input
                id="servicePublished"
                type="checkbox"
                checked={formData.published}
                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                className="w-4 h-4 accent-[#d99a36] rounded cursor-pointer"
              />
              <label htmlFor="servicePublished" className="text-xs text-slate-200 font-semibold cursor-pointer">
                Published (Visible on Public Website &amp; Landing Page)
              </label>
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
                  : (dialogMode === "edit" ? "Update Service" : "Save Service")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
