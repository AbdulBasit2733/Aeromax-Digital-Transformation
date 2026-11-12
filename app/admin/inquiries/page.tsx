"use client";

import React, { useState, useEffect, useCallback } from "react";
import type { Inquiry } from "@/lib/store";
import { useFeedback } from "@/context/feedback-context";
import { getInquiriesAction, updateInquiryStatusAction } from "@/actions/inquiries";
import { usePaginatedSearch } from "@/hooks/use-paginated-search";
import { SearchPagination } from "@/components/admin/search-pagination";
import { IconButton } from "@/components/admin/icon-button";
import { PageHeader } from "@/components/admin/page-header";
import { SkeletonRows, StateCard } from "@/components/admin/state-card";
import { Eye, CheckCheck, Reply, Archive, Copy, X, Mail, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const FILTERS = ["all", "new", "reviewed", "responded", "archived"] as const;

function statusVariant(status: Inquiry["status"]) {
  if (status === "new") return "amber" as const;
  if (status === "responded") return "success" as const;
  if (status === "reviewed") return "secondary" as const;
  return "outline" as const;
}

export default function AdminInquiriesPage() {
  const { showSuccess, showError } = useFeedback();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [updating, setUpdating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const fetchInquiries = useCallback(async () => {
    setFailed(false);
    try {
      const res = await getInquiriesAction();
      if (res.success && res.data) {
        setInquiries(res.data);
      } else {
        setFailed(true);
      }
    } catch (err) {
      console.error("Failed to fetch inquiries:", err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchInquiries();
  }, [fetchInquiries]);

  const handleUpdateStatus = async (id: string, newStatus: Inquiry["status"]) => {
    try {
      setUpdating(true);
      const res = await updateInquiryStatusAction(id, newStatus);

      if (!res.success) {
        showError({
          title: "Update Failed",
          message: res.error || "Unable to update inquiry status at this time.",
        });
      } else {
        showSuccess({
          title: "Status Updated",
          message: `Inquiry status changed to ${newStatus.toUpperCase()}.`,
        });
        await fetchInquiries();
        if (selectedInquiry && selectedInquiry.id === id) {
          setSelectedInquiry({ ...selectedInquiry, status: newStatus });
        }
      }
    } catch (err: unknown) {
      showError({
        title: "Action Error",
        message: "Failed to execute inquiry status update action.",
        details: String(err),
      });
    } finally {
      setUpdating(false);
    }
  };

  const copyToClipboard = async (value: string, what: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showSuccess({ title: "Copied", message: `${what} copied to clipboard.` });
    } catch {
      showError({ title: "Copy Failed", message: "Clipboard access was denied." });
    }
  };

  const filteredInquiries = inquiries.filter((item) =>
    filter === "all" ? true : item.status === filter
  );

  const {
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    paginatedItems: paginatedInquiries,
    totalPages,
    totalFiltered,
  } = usePaginatedSearch(filteredInquiries, {
    searchableFields: ["name", "email", "service", "message"],
    pageSize: 10,
  });

  const changeFilter = (key: string) => {
    setFilter(key);
    setCurrentPage(1);
  };

  const emptyMessage =
    filteredInquiries.length === 0
      ? `No inquiries match the selected filter category (${filter}).`
      : "No inquiries match your search criteria.";

  const rowActions = (inquiry: Inquiry) => (
    <>
      <IconButton
        icon={Eye}
        label="View details"
        onClick={() => setSelectedInquiry(inquiry)}
      />
      {inquiry.status === "new" && (
        <IconButton
          icon={CheckCheck}
          label="Mark reviewed"
          tone="primary"
          loading={updating}
          onClick={() => handleUpdateStatus(inquiry.id, "reviewed")}
        />
      )}
    </>
  );

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Lead Management"
        title="Inquiries & Consultation Requests"
        description="Review, respond to and archive customer leads."
      />

      {/* Status filters: scrollable row on small screens */}
      <div
        role="tablist"
        aria-label="Filter inquiries by status"
        className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {FILTERS.map((statusKey) => (
          <button
            key={statusKey}
            role="tab"
            aria-selected={filter === statusKey}
            onClick={() => changeFilter(statusKey)}
            className={`min-h-11 shrink-0 snap-start cursor-pointer rounded-xl px-4 text-xs font-bold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vibrant-purple/40 motion-reduce:transition-none sm:min-h-10 ${
              filter === statusKey
                ? "bg-deep-purple text-warm-cream shadow-sm"
                : "border border-deep-purple/15 bg-white text-deep-purple/70 hover:border-vibrant-purple hover:bg-soft-lavender/20 hover:text-deep-purple"
            }`}
          >
            {statusKey}
          </button>
        ))}
      </div>

      <SearchPagination
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        totalItems={totalFiltered}
        pageSize={10}
        searchPlaceholder="Search by name, email, service, message..."
      />

      {loading ? (
        <SkeletonRows count={5} />
      ) : failed ? (
        <StateCard
          variant="error"
          title="Couldn't load inquiries"
          message="Check your connection and try again."
          onRetry={() => {
            setLoading(true);
            void fetchInquiries();
          }}
        />
      ) : paginatedInquiries.length === 0 ? (
        <StateCard title="Nothing to show" message={emptyMessage} />
      ) : (
        <>
          {/* Mobile / tablet cards (< 1024px) */}
          <div className="space-y-3 lg:hidden">
            {paginatedInquiries.map((inquiry) => (
              <article
                key={inquiry.id}
                className="space-y-3 rounded-2xl border border-deep-purple/12 bg-white p-4 shadow-card sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-deep-purple">
                      {inquiry.name}
                    </h3>
                    <a
                      href={`mailto:${inquiry.email}`}
                      className="block break-all font-mono text-xs text-vibrant-purple hover:underline"
                    >
                      {inquiry.email}
                    </a>
                    {inquiry.phone && (
                      <a
                        href={`tel:${inquiry.phone}`}
                        className="block font-mono text-xs text-deep-purple/70 hover:underline"
                      >
                        {inquiry.phone}
                      </a>
                    )}
                  </div>
                  <Badge variant={statusVariant(inquiry.status)} className="shrink-0">
                    {inquiry.status.toUpperCase()}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md border border-deep-purple/10 bg-warm-cream px-2.5 py-0.5 text-deep-purple/80">
                    {inquiry.service}
                  </span>
                  <span className="font-mono text-[11px] text-deep-purple/60">
                    {new Date(inquiry.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="line-clamp-3 break-words rounded-xl border border-deep-purple/10 bg-warm-cream/70 p-3 text-xs text-deep-purple/80">
                  {inquiry.message}
                </p>

                <div className="flex items-center justify-end gap-2 border-t border-deep-purple/10 pt-3">
                  {rowActions(inquiry)}
                </div>
              </article>
            ))}
          </div>

          {/* Desktop table (>= 1024px) */}
          <div className="hidden overflow-hidden rounded-2xl border border-deep-purple/12 bg-white shadow-card lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-deep-purple/12 bg-warm-cream/90 font-mono uppercase tracking-wider text-deep-purple">
                  <tr>
                    <th className="px-6 py-4">Client Details</th>
                    <th className="px-6 py-4">Service Requested</th>
                    <th className="px-6 py-4">Scope Overview</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-deep-purple/10 text-deep-purple/80">
                  {paginatedInquiries.map((inquiry) => (
                    <tr key={inquiry.id} className="transition-colors hover:bg-soft-lavender/15">
                      <td className="px-6 py-4">
                        <div className="text-sm font-semibold text-deep-purple">{inquiry.name}</div>
                        <a
                          href={`mailto:${inquiry.email}`}
                          className="mt-0.5 block font-mono text-[11px] text-vibrant-purple hover:underline"
                        >
                          {inquiry.email}
                        </a>
                        {inquiry.phone && (
                          <a
                            href={`tel:${inquiry.phone}`}
                            className="block font-mono text-[11px] text-deep-purple/60 hover:underline"
                          >
                            {inquiry.phone}
                          </a>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="rounded-md border border-deep-purple/10 bg-warm-cream px-2.5 py-1 text-deep-purple/80">
                          {inquiry.service}
                        </span>
                      </td>
                      <td
                        className="max-w-sm truncate px-6 py-4 text-deep-purple/60"
                        title={inquiry.message}
                      >
                        {inquiry.message}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 font-mono text-deep-purple/60">
                        {new Date(inquiry.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={statusVariant(inquiry.status)}>
                          {inquiry.status.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {rowActions(inquiry)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {totalPages > 1 && (
        <SearchPagination
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={totalFiltered}
          pageSize={10}
          searchPlaceholder="Search by name, email, service, message..."
        />
      )}

      {/* Inquiry Detail Modal */}
      <Dialog
        open={Boolean(selectedInquiry)}
        onOpenChange={(open) => {
          if (!open) setSelectedInquiry(null);
        }}
      >
        {selectedInquiry && (
          <DialogContent className="w-[calc(100vw-1.5rem)] border-deep-purple/15 bg-white p-4 text-deep-purple sm:max-w-xl sm:p-6">
            <DialogHeader>
              <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
                <Badge variant="amber">{selectedInquiry.service}</Badge>
                <span className="font-mono text-xs text-deep-purple/60">
                  {new Date(selectedInquiry.createdAt).toLocaleString()}
                </span>
              </div>
              <DialogTitle className="mt-2 break-words text-xl sm:text-2xl">
                Inquiry from {selectedInquiry.name}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Full details of this customer inquiry and status actions.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-sm">
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-deep-purple/10 bg-warm-cream/80 p-3 min-[420px]:grid-cols-2 sm:p-4">
                <div className="min-w-0">
                  <span className="block text-[11px] uppercase tracking-wider text-deep-purple/60">
                    Email Address
                  </span>
                  <div className="flex items-center gap-1">
                    <a
                      href={`mailto:${selectedInquiry.email}`}
                      className="inline-flex min-w-0 items-center gap-1.5 break-all font-mono text-xs text-vibrant-purple hover:text-deep-purple hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {selectedInquiry.email}
                    </a>
                    <IconButton
                      icon={Copy}
                      label="Copy email"
                      className="!h-9 !w-9 sm:!h-8 sm:!w-8"
                      onClick={() => copyToClipboard(selectedInquiry.email, "Email")}
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] uppercase tracking-wider text-deep-purple/60">
                    Phone / Mobile
                  </span>
                  {selectedInquiry.phone ? (
                    <div className="flex items-center gap-1">
                      <a
                        href={`tel:${selectedInquiry.phone}`}
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-deep-purple/80 hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {selectedInquiry.phone}
                      </a>
                      <IconButton
                        icon={Copy}
                        label="Copy phone"
                        className="!h-9 !w-9 sm:!h-8 sm:!w-8"
                        onClick={() => copyToClipboard(selectedInquiry.phone!, "Phone")}
                      />
                    </div>
                  ) : (
                    <span className="font-mono text-xs text-deep-purple/60">Not provided</span>
                  )}
                </div>
              </div>

              <div>
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-deep-purple/60">
                  Project Scope & Specifications
                </span>
                <div className="max-h-[40vh] overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-deep-purple/10 bg-warm-cream p-4 text-xs leading-relaxed text-deep-purple/80">
                  {selectedInquiry.message}
                </div>
              </div>
            </div>

            <DialogFooter className="flex flex-row flex-wrap items-center justify-between gap-2 border-t border-deep-purple/12 pt-4 sm:space-x-0">
              <div className="flex items-center gap-2">
                <IconButton
                  icon={CheckCheck}
                  label="Mark reviewed"
                  showLabel
                  loading={updating}
                  onClick={() => handleUpdateStatus(selectedInquiry.id, "reviewed")}
                />
                <IconButton
                  icon={Reply}
                  label="Mark responded"
                  showLabel
                  tone="primary"
                  loading={updating}
                  onClick={() => handleUpdateStatus(selectedInquiry.id, "responded")}
                />
                <IconButton
                  icon={Archive}
                  label="Archive"
                  showLabel
                  tone="danger"
                  loading={updating}
                  onClick={() => handleUpdateStatus(selectedInquiry.id, "archived")}
                />
              </div>
              <IconButton
                icon={X}
                label="Close"
                showLabel
                onClick={() => setSelectedInquiry(null)}
              />
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
