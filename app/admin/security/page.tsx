"use client";

import React, { useState, useEffect } from "react";
import { useFeedback } from "@/context/feedback-context";
import { usePaginatedSearch } from "@/hooks/use-paginated-search";
import { SearchPagination } from "@/components/admin/search-pagination";
import {
  ShieldAlert,
  Lock,
  CheckCircle2,
  RefreshCw,
  Terminal,
} from "lucide-react";
import { IconButton } from "@/components/admin/icon-button";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { getSecurityDataAction, SecurityTelemetry } from "@/actions/security";

export default function AdminSecurityPage() {
  const { showError } = useFeedback();
  const [data, setData] = useState<SecurityTelemetry | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    paginatedItems: paginatedLogs,
    totalPages,
    totalFiltered,
  } = usePaginatedSearch(data?.logs || [], {
    searchableFields: ["event", "ip", "detail"],
    pageSize: 10,
  });

  const fetchSecurityData = async () => {
    try {
      setLoading(true);
      const res = await getSecurityDataAction();
      if (res.success && res.data) {
        setData(res.data);
      } else {
        showError({
          title: "Telemetry Offline",
          message: res.error || "Failed to fetch security audit metrics.",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Telemetry Offline",
        message: "Failed to fetch security audit metrics.",
        details: String(err),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    getSecurityDataAction()
      .then((res) => {
        if (!ignore && res.success && res.data) {
          setData(res.data);
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const getEventBadge = (event: string) => {
    switch (event) {
      case "login_success":
        return <Badge variant="success">LOGIN SUCCESS</Badge>;
      case "login_failed":
        return <Badge variant="destructive">LOGIN FAILED</Badge>;
      case "rate_limited":
        return <Badge variant="destructive">RATE LIMITED</Badge>;
      case "inquiry_received":
        return <Badge variant="amber">INQUIRY RECEIVED</Badge>;
      case "status_updated":
        return <Badge variant="secondary">STATUS UPDATED</Badge>;
      default:
        return <Badge variant="outline">{event.toUpperCase()}</Badge>;
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6 lg:space-y-8">
      {/* Header */}
      <PageHeader
        eyebrow="Security & Compliance"
        title="Access Controls & Threat Defenses"
        description="Rate limiting, active protections and the audit trail."
      >
        <IconButton
          icon={RefreshCw}
          label="Refresh telemetry"
          showLabel
          tone="primary"
          loading={loading}
          onClick={fetchSecurityData}
        />
      </PageHeader>

      {/* Rate Limiting Configuration Cards */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:gap-6">
        <div className="bg-white shadow-card border border-deep-purple/12 p-5 sm:p-6 rounded-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-display font-extrabold text-deep-purple flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-vibrant-purple" /> Auth Rate Limiter (/api/auth)
            </h2>
            <Badge variant="amber">Sliding Window</Badge>
          </div>
          <div className="grid grid-cols-1 gap-3 text-xs min-[420px]:grid-cols-2 sm:gap-4">
            <div className="p-3 bg-warm-cream/60 rounded-xl border border-deep-purple/10">
              <span className="text-deep-purple/60 block mb-1">Window Period</span>
              <span className="text-base font-mono font-bold text-deep-purple">
                {data?.rateLimiting.auth.windowMinutes || 15} mins
              </span>
            </div>
            <div className="p-3 bg-warm-cream/60 rounded-xl border border-deep-purple/10">
              <span className="text-deep-purple/60 block mb-1">Max Threshold</span>
              <span className="text-base font-mono font-bold text-deep-purple">
                {data?.rateLimiting.auth.maxAttempts || 5} requests
              </span>
            </div>
          </div>
          <p className="text-xs text-deep-purple/60 leading-relaxed">
            Protects against credential stuffing and brute-force guessing by enforcing exponential lockout and issuing HTTP 429 Retry-After headers.
          </p>
        </div>

        <div className="bg-white shadow-card border border-deep-purple/12 p-5 sm:p-6 rounded-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-display font-extrabold text-deep-purple flex items-center gap-2">
              <Lock className="h-5 w-5 text-emerald-700" /> Contact Inquiries Rate Limiter
            </h2>
            <Badge variant="success">Anti-Spam</Badge>
          </div>
          <div className="grid grid-cols-1 gap-3 text-xs min-[420px]:grid-cols-2 sm:gap-4">
            <div className="p-3 bg-warm-cream/60 rounded-xl border border-deep-purple/10">
              <span className="text-deep-purple/60 block mb-1">Window Period</span>
              <span className="text-base font-mono font-bold text-deep-purple">
                {data?.rateLimiting.contact.windowMinutes || 10} mins
              </span>
            </div>
            <div className="p-3 bg-warm-cream/60 rounded-xl border border-deep-purple/10">
              <span className="text-deep-purple/60 block mb-1">Max Inquiries</span>
              <span className="text-base font-mono font-bold text-deep-purple">
                {data?.rateLimiting.contact.maxAttempts || 5} requests
              </span>
            </div>
          </div>
          <p className="text-xs text-deep-purple/60 leading-relaxed">
            Defends public lead ingestion from automated bots and DDoS message spam without requiring intrusive third-party captchas.
          </p>
        </div>
      </div>

      {/* Security Posture Checklist */}
      <div className="bg-white shadow-card border border-deep-purple/12 rounded-2xl p-4 sm:p-5 lg:p-6 space-y-4">
        <h2 className="text-lg font-display font-extrabold text-deep-purple">Active Security Controls</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data?.securityPosture.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 p-3.5 bg-warm-cream/60 rounded-xl border border-deep-purple/10 text-xs"
            >
              <div className="flex items-center gap-2 text-deep-purple/80">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 flex-shrink-0" />
                <span className="min-w-0 break-words">{item.check}</span>
              </div>
              <Badge variant="success" className="shrink-0 text-[11px]">
                {item.status}
              </Badge>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Log Stream */}
      <div className="bg-white shadow-card border border-deep-purple/12 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-deep-purple/12 p-4 sm:p-5 lg:p-6">
          <div>
            <h2 className="text-lg font-display font-extrabold text-deep-purple flex items-center gap-2">
              <Terminal className="h-5 w-5 text-vibrant-purple" /> Audit Log Stream
            </h2>
            <p className="text-xs text-deep-purple/60">
              Chronological log of authentication attempts, rate limiting, and administrative actions
            </p>
          </div>
        </div>

        <div className="border-b border-deep-purple/12 p-4 sm:p-5 lg:p-6">
          <SearchPagination
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={totalFiltered}
            pageSize={10}
            searchPlaceholder="Search by event type, IP, or details..."
          />
        </div>

        {paginatedLogs.length === 0 ? (
          <p className="p-6 text-center text-xs text-deep-purple/60 sm:p-8 lg:hidden">
            {!data?.logs || data.logs.length === 0
              ? "No security events recorded."
              : "No logs match your search criteria."}
          </p>
        ) : (
          <ul className="divide-y divide-deep-purple/10 lg:hidden">
            {paginatedLogs.map((log) => (
              <li key={log.id} className="space-y-2 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {getEventBadge(log.event)}
                  <span className="font-mono text-[11px] text-deep-purple/60">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="break-all font-mono text-xs text-vibrant-purple">{log.ip}</p>
                <p className="break-words text-xs text-deep-purple/80">{log.detail}</p>
              </li>
            ))}
          </ul>
        )}

        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-deep-purple/12 bg-warm-cream/90 font-mono uppercase tracking-wider text-deep-purple">
              <tr>
                <th className="py-3 px-6">Timestamp</th>
                <th className="py-3 px-6">Event Type</th>
                <th className="py-3 px-6">Client IP</th>
                <th className="py-3 px-6">Event Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-deep-purple/10 text-deep-purple/80 font-mono">
              {paginatedLogs.map((log) => (
                <tr key={log.id} className="hover:bg-soft-lavender/15">
                  <td className="py-3.5 px-6 text-deep-purple/60 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString()} • {new Date(log.timestamp).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-6 font-sans">
                    {getEventBadge(log.event)}
                  </td>
                  <td className="py-3.5 px-6 text-vibrant-purple">
                    {log.ip}
                  </td>
                  <td className="max-w-md break-words py-3.5 px-6 text-deep-purple/80 font-sans">
                    {log.detail}
                  </td>
                </tr>
              ))}
              {paginatedLogs.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-deep-purple/60 font-sans">
                    {(!data?.logs || data.logs.length === 0)
                      ? "No security events recorded."
                      : "No logs match your search criteria."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination */}
        {totalPages > 1 && (
          <div className="border-t border-deep-purple/12 p-4 sm:p-5 lg:p-6">
            <SearchPagination
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalItems={totalFiltered}
              pageSize={10}
              searchPlaceholder="Search by event type, IP, or details..."
            />
          </div>
        )}
      </div>
    </div>
  );
}
