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
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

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
      if (!ignore) {
        if (!res.success) setFailed(true);
        setLoading(false);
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

  const retryLoad = async () => {
    setFailed(false);
    setLoading(true);
    try {
      const res = await getServicesAction();
      if (res.success && res.data) {
        setServices(res.data);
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
      {/* Header */}
      <PageHeader
        eyebrow="Service Management"
        title="Services List"
        description="Control which engineering services appear on the public website."
      >
        <IconButton
          icon={Plus}
          label="Add new service"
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
        pageSize={9}
        searchPlaceholder="Search services by name, category, description..."
      />

      {/* Services Grid */}
      {loading && <SkeletonCards count={6} />}
      {!loading && failed && (
        <StateCard
          variant="error"
          title="Couldn't load services"
          message="Check your connection and try again."
          onRetry={retryLoad}
        />
      )}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {paginatedServices.map((service) => {
          const IconComp = iconMap[service.icon] || Layers;
          return (
            <div
              key={service.slug}
              className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-deep-purple/12 bg-white shadow-card transition-all hover:border-vibrant-purple/40 hover:shadow-card-hover motion-reduce:transition-none"
            >
              <div className="space-y-4 p-4 sm:p-5 lg:p-6">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-lg bg-soft-lavender/40 text-vibrant-purple border border-soft-lavender">
                    <IconComp className="h-6 w-6" />
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <span className="text-xs font-mono text-deep-purple/60">
                      Order: {service.sortOrder}
                    </span>
                    <Badge variant={service.published ? "success" : "secondary"}>
                      {service.published ? "Published" : "Draft"}
                    </Badge>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-vibrant-purple block">
                    {service.category}
                  </span>
                  <h3 className="mt-1 break-words text-lg font-display font-extrabold text-deep-purple sm:text-xl">
                    {service.title}
                  </h3>
                </div>

                <p className="text-xs text-deep-purple/80 line-clamp-3 leading-relaxed">
                  {service.overview}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {service.highlights.slice(0, 2).map((h, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] bg-warm-cream border border-deep-purple/15 text-deep-purple/80 px-2 py-0.5 rounded"
                    >
                      {h.length > 40 ? h.slice(0, 40) + "..." : h}
                    </span>
                  ))}
                  {service.highlights.length > 2 && (
                    <span className="text-[11px] text-deep-purple/60">
                      +{service.highlights.length - 2} more
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-deep-purple/10 p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <IconButton
                    icon={Pencil}
                    label="Edit service"
                    onClick={() => handleOpenEdit(service)}
                  />
                  <IconButton
                    icon={service.published ? EyeOff : CheckCircle2}
                    label={service.published ? "Unpublish (set to draft)" : "Publish service"}
                    tone={service.published ? "success" : "default"}
                    onClick={() => handleTogglePublished(service.slug, service.published)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/services/${service.slug}`}
                    target="_blank"
                    title="View on website"
                    aria-label="View on website"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-deep-purple/15 bg-white text-deep-purple/80 transition-all hover:border-vibrant-purple hover:bg-soft-lavender/20 hover:text-vibrant-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vibrant-purple/40 sm:h-9 sm:w-9"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <IconButton
                    icon={Trash2}
                    label="Delete service"
                    tone="danger"
                    onClick={() => handleDeleteService(service)}
                  />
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
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-xl bg-white shadow-card text-deep-purple border-deep-purple/15 max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display font-extrabold text-deep-purple">
              {dialogMode === "edit" ? "Edit Service" : "Add New Service"}
            </DialogTitle>
            <DialogDescription className="text-deep-purple/60">
              {dialogMode === "edit"
                ? "Update the service details below."
                : "Fill out the service details to show on the website."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitService} className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="service-field-1" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Service Name *
                </label>
                <input id="service-field-1"
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g. Mechanical Systems"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="service-field-2" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Category *
                </label>
                <input id="service-field-2"
                  type="text"
                  required
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="e.g. Heavy Engineering & MEP"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="service-field-3" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                Service Description *
              </label>
              <textarea id="service-field-3"
                required
                rows={3}
                value={formData.overview}
                onChange={(e) =>
                  setFormData({ ...formData, overview: e.target.value })
                }
                placeholder="Describe what is included in this service..."
                className="w-full p-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="service-field-4" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                Key Features (one item per line)
              </label>
              <textarea id="service-field-4"
                rows={4}
                value={formData.highlights}
                onChange={(e) =>
                  setFormData({ ...formData, highlights: e.target.value })
                }
                placeholder={
                  "Ductwork fabrication and airflow design\nVibration control and noise reduction\nPipeline pressure testing and handover"
                }
                className="w-full p-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="service-field-5" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Engineering Standards
                </label>
                <input id="service-field-5"
                  type="text"
                  value={formData.standards}
                  onChange={(e) =>
                    setFormData({ ...formData, standards: e.target.value })
                  }
                  placeholder="e.g. NBC & Industry Standards"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="service-field-6" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Display Order
                </label>
                <input id="service-field-6"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      sortOrder: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                Display Icon
              </label>
              <div className="grid grid-cols-3 gap-2 min-[420px]:grid-cols-6">
                {iconOptions.map((iconName) => {
                  const Icon = iconMap[iconName] || Layers;
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, icon: iconName })
                      }
                      className={`min-h-14 p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vibrant-purple/40 ${
                        formData.icon === iconName
                          ? "border-vibrant-purple bg-soft-lavender/40 text-vibrant-purple"
                          : "border-deep-purple/15 hover:border-soft-lavender text-deep-purple/60"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-[11px]">{iconName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex min-h-11 items-center gap-2.5 rounded-xl border border-deep-purple/15 bg-warm-cream/60 p-3">
              <input
                id="servicePublished"
                type="checkbox"
                checked={formData.published}
                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                className="w-4 h-4 accent-vibrant-purple rounded cursor-pointer"
              />
              <label htmlFor="servicePublished" className="text-xs text-deep-purple/80 font-semibold cursor-pointer">
                Published (Visible on Public Website &amp; Landing Page)
              </label>
            </div>

            <DialogFooter className="flex flex-row items-center justify-end gap-2 border-t border-deep-purple/12 pt-4 sm:space-x-0">
              <IconButton
                icon={X}
                label="Cancel"
                showLabel
                onClick={() => {
                  setDialogMode(null);
                  setEditingSlug(null);
                }}
              />
              <IconButton
                type="submit"
                icon={Save}
                label={isSubmitting ? (dialogMode === "edit" ? "Updating..." : "Saving...") : dialogMode === "edit" ? "Update service" : "Save service"}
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
