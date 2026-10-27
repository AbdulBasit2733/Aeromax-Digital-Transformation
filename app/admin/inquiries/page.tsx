"use client";

import React, { useState, useEffect } from "react";
import type { Inquiry } from "@/lib/store";
import { useFeedback } from "@/context/feedback-context";
import { getInquiriesAction, updateInquiryStatusAction } from "@/actions/inquiries";
import { usePaginatedSearch } from "@/hooks/use-paginated-search";
import { SearchPagination } from "@/components/admin/search-pagination";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function AdminInquiriesPage() {
  const { showSuccess, showError } = useFeedback();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchInquiries = async () => {
    try {
      const res = await getInquiriesAction();
      if (res.success && res.data) {
        setInquiries(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch inquiries:", err);
    }
  };

  useEffect(() => {
    let ignore = false;
    getInquiriesAction().then((res) => {
      if (!ignore && res.success && res.data) {
        setInquiries(res.data);
      }
    });
    return () => {
      ignore = true;
    };
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: Inquiry["status"]) => {
    try {
      setLoading(true);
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
      setLoading(false);
    }
  };

  const filteredInquiries = inquiries.filter((item) => {
    if (filter === "all") return true;
    return item.status === filter;
  });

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

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs uppercase font-mono tracking-widest text-[#d99a36] font-semibold">
            Lead Management
          </span>
          <h1 className="text-3xl font-serif text-white mt-1">
            Inquiries & Consultation Requests
          </h1>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {["all", "new", "reviewed", "responded", "archived"].map((statusKey) => (
            <button
              key={statusKey}
              onClick={() => setFilter(statusKey)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                filter === statusKey
                  ? "bg-[#d99a36] text-[#1d2339]"
                  : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {statusKey}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Pagination */}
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

      {/* Mobile Inquiries Cards (< 1024px) */}
      <div className="block lg:hidden space-y-3">
        {paginatedInquiries.map((inquiry) => (
          <div
            key={inquiry.id}
            className="bg-[#1e2438] border border-slate-800 rounded-xl p-4 space-y-3 shadow-md"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-white text-sm">{inquiry.name}</h3>
                <p className="text-xs text-slate-400 font-mono">{inquiry.email}</p>
                {inquiry.phone && (
                  <p className="text-[11px] text-slate-500 font-mono">{inquiry.phone}</p>
                )}
              </div>
              <Badge
                variant={
                  inquiry.status === "new"
                    ? "amber"
                    : inquiry.status === "responded"
                    ? "success"
                    : inquiry.status === "reviewed"
                    ? "secondary"
                    : "outline"
                }
              >
                {inquiry.status.toUpperCase()}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded border border-slate-700">
                {inquiry.service}
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                {new Date(inquiry.createdAt).toLocaleDateString()}
              </span>
            </div>

            <p className="text-xs text-slate-300 line-clamp-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              {inquiry.message}
            </p>

            <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-800/60">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedInquiry(inquiry)}
                className="border-slate-700 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 mr-1" /> View Details
              </Button>
              {inquiry.status === "new" && (
                <Button
                  variant="amber"
                  size="sm"
                  disabled={loading}
                  onClick={() => handleUpdateStatus(inquiry.id, "reviewed")}
                  className="text-xs cursor-pointer"
                >
                  Mark Reviewed
                </Button>
              )}
            </div>
          </div>
        ))}

        {paginatedInquiries.length === 0 && (
          <div className="bg-[#1e2438] border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-xs">
            {filteredInquiries.length === 0
              ? `No inquiries match the selected filter category (${filter}).`
              : "No inquiries match your search criteria."}
          </div>
        )}
      </div>

      {/* Desktop Inquiries Table (>= 1024px) */}
      <div className="hidden lg:block bg-[#1e2438] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#131726] text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-4 px-6">Client Details</th>
                <th className="py-4 px-6">Service Requested</th>
                <th className="py-4 px-6">Scope Overview</th>
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {paginatedInquiries.map((inquiry) => (
                <tr key={inquiry.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-semibold text-white text-sm">{inquiry.name}</div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      {inquiry.email}
                    </div>
                    {inquiry.phone && (
                      <div className="text-[10px] text-slate-500 font-mono">
                        {inquiry.phone}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <span className="bg-slate-800 text-slate-200 px-2.5 py-1 rounded border border-slate-700">
                      {inquiry.service}
                    </span>
                  </td>
                  <td className="py-4 px-6 max-w-sm truncate text-slate-400">
                    {inquiry.message}
                  </td>
                  <td className="py-4 px-6 text-slate-500 font-mono">
                    {new Date(inquiry.createdAt).toLocaleString()}
                  </td>
                  <td className="py-4 px-6">
                    <Badge
                      variant={
                        inquiry.status === "new"
                          ? "amber"
                          : inquiry.status === "responded"
                          ? "success"
                          : inquiry.status === "reviewed"
                          ? "secondary"
                          : "outline"
                      }
                    >
                      {inquiry.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedInquiry(inquiry)}
                      className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      <Eye className="h-3.5 w-3.5 mr-1" /> View
                    </Button>
                    {inquiry.status === "new" && (
                      <Button
                        variant="amber"
                        size="sm"
                        disabled={loading}
                        onClick={() => handleUpdateStatus(inquiry.id, "reviewed")}
                      >
                        Review
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
              {paginatedInquiries.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    {filteredInquiries.length === 0
                      ? `No inquiries match the selected filter category (${filter}).`
                      : "No inquiries match your search criteria."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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
          pageSize={10}
          searchPlaceholder="Search by name, email, service, message..."
        />
      )}

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <Dialog open={Boolean(selectedInquiry)} onOpenChange={() => setSelectedInquiry(null)}>
          <DialogContent className="w-[95vw] sm:max-w-xl bg-[#1e2438] text-white border-slate-700 p-4 sm:p-6">
            <DialogHeader>
              <div className="flex items-center justify-between pr-4">
                <Badge variant="amber">{selectedInquiry.service}</Badge>
                <span className="text-xs font-mono text-slate-400">
                  {new Date(selectedInquiry.createdAt).toLocaleString()}
                </span>
              </div>
              <DialogTitle className="text-2xl font-serif text-white mt-2">
                Inquiry from {selectedInquiry.name}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4 text-sm">
              <div className="grid grid-cols-2 gap-4 p-3 bg-slate-900/60 rounded-lg border border-slate-800">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 block">
                    Email Address
                  </span>
                  <a
                    href={`mailto:${selectedInquiry.email}`}
                    className="text-xs text-[#d99a36] hover:underline font-mono"
                  >
                    {selectedInquiry.email}
                  </a>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 block">
                    Phone / Mobile
                  </span>
                  <span className="text-xs text-slate-300 font-mono">
                    {selectedInquiry.phone || "Not provided"}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                  Project Scope & Specifications
                </span>
                <div className="p-4 bg-slate-900 rounded-lg text-slate-300 whitespace-pre-wrap leading-relaxed text-xs border border-slate-800">
                  {selectedInquiry.message}
                </div>
              </div>
            </div>

            <DialogFooter className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-800 pt-4">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateStatus(selectedInquiry.id, "reviewed")}
                  className="border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  Mark Reviewed
                </Button>
                <Button
                  variant="amber"
                  size="sm"
                  onClick={() => handleUpdateStatus(selectedInquiry.id, "responded")}
                >
                  Mark Responded
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleUpdateStatus(selectedInquiry.id, "archived")}
                >
                  Archive
                </Button>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedInquiry(null)}
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
