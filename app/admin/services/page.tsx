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
    } catch {
      /* fallback already handled by store */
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
      };

      if (dialogMode === "edit" && editingSlug) {
        const res = await updateServiceAction(editingSlug, payload);

        if (!res.success || !res.data) {
          showError({
            title: "Failed to Update Service",
            message: res.error || "Could not update the service entry.",
          });
        } else {
          showSuccess({
            title: "Service Updated",
            message: `"${res.data.title}" has been successfully updated.`,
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
            title: "Service Cataloged",
            message: `"${res.data.title}" has been successfully added to the catalog.`,
          });
          setDialogMode(null);
          resetFormData();
          await fetchServices();
        }
      }
    } catch (err: unknown) {
      showError({
        title: "Action Exception",
        message:
          dialogMode === "edit"
            ? "Failed to execute update service action."
            : "Failed to execute create service action.",
        details: String(err),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteService = (service: ServiceItem) => {
    showConfirm({
      title: "Delete Service",
      message: `Are you sure you want to delete "${service.title}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          const res = await deleteServiceAction(service.slug);

          if (res.success) {
            showSuccess({
              title: "Service Deleted",
              message: `"${service.title}" has been removed from the catalog.`,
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
          title: "Visibility Updated",
          message: `Service visibility changed to ${!currentPublished ? "Published" : "Draft"}.`,
        });
        await fetchServices();
      } else {
        showError({
          title: "Update Failed",
          message: res.error || "Failed to update service visibility.",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Toggle Error",
        message: "Failed to update service visibility.",
        details: String(err),
      });
    }
  };

  const renderIcon = (iconName: string, className?: string) => {
    const IconComponent = iconMap[iconName] || Layers;
    return <IconComponent className={className || "h-5 w-5"} />;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs uppercase font-mono tracking-widest text-[#d99a36] font-semibold">
            Capabilities Management
          </span>
          <h1 className="text-3xl font-serif text-white mt-1">
            Service Capabilities Catalog
          </h1>
        </div>

        <Button
          variant="amber"
          onClick={handleOpenCreate}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> Add Service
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
        searchPlaceholder="Search services by title, category, overview..."
      />

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedServices.map((service) => (
            <div
              key={service.slug}
              className="bg-[#1e2438] border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col justify-between"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-lg bg-[#d99a36]/10 text-[#d99a36]">
                    {renderIcon(service.icon)}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-slate-500">
                      #{service.sortOrder}
                    </span>
                    <Badge
                      variant={service.published ? "success" : "secondary"}
                    >
                      {service.published ? "Published" : "Draft"}
                    </Badge>
                  </div>
                </div>

                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d99a36] block">
                  {service.category}
                </span>
                <h3 className="text-xl font-serif text-white font-normal">
                  {service.title}
                </h3>
                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                  {service.overview}
                </p>

                <div className="flex flex-wrap gap-1 pt-1">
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
                  View Live <ExternalLink className="h-3 w-3" />
                </Link>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenEdit(service)}
                    className="border-slate-700 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteService(service)}
                    className="border-slate-700 text-xs text-red-400 hover:text-red-300 hover:border-red-700"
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
                    {service.published ? "Set Draft" : "Publish"}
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
          searchPlaceholder="Search services by title, category, overview..."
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
        <DialogContent className="sm:max-w-xl bg-[#1e2438] text-white border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif text-white">
              {dialogMode === "edit"
                ? "Edit Service Capability"
                : "Add New Service Capability"}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {dialogMode === "edit"
                ? "Update the service details below."
                : "Provide service details to add to the capabilities catalog."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitService} className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Service Title *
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
                Overview *
              </label>
              <textarea
                required
                rows={3}
                value={formData.overview}
                onChange={(e) =>
                  setFormData({ ...formData, overview: e.target.value })
                }
                placeholder="Describe the service capabilities..."
                className="w-full p-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Highlights (one per line)
              </label>
              <textarea
                rows={4}
                value={formData.highlights}
                onChange={(e) =>
                  setFormData({ ...formData, highlights: e.target.value })
                }
                placeholder={"Custom ductwork optimization\nVibration isolation engineering\nPressure distribution calculations"}
                className="w-full p-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Standards
                </label>
                <input
                  type="text"
                  value={formData.standards}
                  onChange={(e) =>
                    setFormData({ ...formData, standards: e.target.value })
                  }
                  placeholder="e.g. ASHRAE / ISHRAE / NBC"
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
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      sortOrder: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  placeholder="0"
                  className="w-full h-10 px-3 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Icon
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {iconOptions.map((iconName) => {
                  const IconComp = iconMap[iconName];
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, icon: iconName })
                      }
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border text-xs transition-all ${
                        formData.icon === iconName
                          ? "border-[#d99a36] bg-[#d99a36]/10 text-[#d99a36]"
                          : "border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-300"
                      }`}
                    >
                      <IconComp className="h-5 w-5" />
                      <span className="text-[10px] font-mono">{iconName}</span>
                    </button>
                  );
                })}
              </div>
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
              <Button type="submit" disabled={isSubmitting} variant="amber">
                {isSubmitting
                  ? dialogMode === "edit"
                    ? "Updating..."
                    : "Creating..."
                  : dialogMode === "edit"
                    ? "Update Service"
                    : "Save Service"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
