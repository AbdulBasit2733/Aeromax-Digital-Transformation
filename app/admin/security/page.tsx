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
import { Button } from "@/components/ui/button";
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
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs uppercase font-mono tracking-widest text-[#d99a36] font-semibold">
            Security & Compliance
          </span>
          <h1 className="text-3xl font-serif text-white mt-1">
            Access Controls & Threat Defenses
          </h1>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={loading}
          onClick={fetchSecurityData}
          className="border-slate-700 text-slate-300 hover:bg-slate-800"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh Telemetry
        </Button>
      </div>

      {/* Rate Limiting Configuration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#1e2438] border border-slate-800 p-6 rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-serif text-white flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-[#d99a36]" /> Auth Rate Limiter (/api/auth)
            </h2>
            <Badge variant="amber">Sliding Window</Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
              <span className="text-slate-400 block mb-1">Window Period</span>
              <span className="text-base font-mono font-bold text-white">
                {data?.rateLimiting.auth.windowMinutes || 15} mins
              </span>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
              <span className="text-slate-400 block mb-1">Max Threshold</span>
              <span className="text-base font-mono font-bold text-white">
                {data?.rateLimiting.auth.maxAttempts || 5} requests
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Protects against credential stuffing and brute-force guessing by enforcing exponential lockout and issuing HTTP 429 Retry-After headers.
          </p>
        </div>

        <div className="bg-[#1e2438] border border-slate-800 p-6 rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-serif text-white flex items-center gap-2">
              <Lock className="h-5 w-5 text-emerald-400" /> Contact Inquiries Rate Limiter
            </h2>
            <Badge variant="success">Anti-Spam</Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
              <span className="text-slate-400 block mb-1">Window Period</span>
              <span className="text-base font-mono font-bold text-white">
                {data?.rateLimiting.contact.windowMinutes || 10} mins
              </span>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
              <span className="text-slate-400 block mb-1">Max Inquiries</span>
              <span className="text-base font-mono font-bold text-white">
                {data?.rateLimiting.contact.maxAttempts || 5} requests
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Defends public lead ingestion from automated bots and DDoS message spam without requiring intrusive third-party captchas.
          </p>
        </div>
      </div>

      {/* Security Posture Checklist */}
      <div className="bg-[#1e2438] border border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-serif text-white">Active Security Controls</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data?.securityPosture.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3.5 bg-slate-900/60 rounded-lg border border-slate-800/80 text-xs"
            >
              <div className="flex items-center gap-2 text-slate-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span>{item.check}</span>
              </div>
              <Badge variant="success" className="text-[10px]">
                {item.status}
              </Badge>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Log Stream */}
      <div className="bg-[#1e2438] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-serif text-white flex items-center gap-2">
              <Terminal className="h-5 w-5 text-[#d99a36]" /> Audit Log Stream
            </h2>
            <p className="text-xs text-slate-400">
              Chronological log of authentication attempts, rate limiting, and administrative actions
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-6 border-b border-slate-800">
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

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#131726] text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-6">Timestamp</th>
                <th className="py-3 px-6">Event Type</th>
                <th className="py-3 px-6">Client IP</th>
                <th className="py-3 px-6">Event Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 font-mono">
              {paginatedLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="py-3.5 px-6 text-slate-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString()} • {new Date(log.timestamp).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-6 font-sans">
                    {getEventBadge(log.event)}
                  </td>
                  <td className="py-3.5 px-6 text-amber-300/80">
                    {log.ip}
                  </td>
                  <td className="py-3.5 px-6 text-slate-300 font-sans">
                    {log.detail}
                  </td>
                </tr>
              ))}
              {paginatedLogs.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500 font-sans">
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
          <div className="p-6 border-t border-slate-800">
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
