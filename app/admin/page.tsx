"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Inquiry, ProductItem } from "@/lib/store";
import { useFeedback } from "@/context/feedback-context";
import { getInquiriesAction } from "@/actions/inquiries";
import { getProductsAction } from "@/actions/products";
import {
  Inbox,
  Package,
  ShieldCheck,
  CheckCircle2,
  ArrowUpRight,
  Bell,
  AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/admin/icon-button";
import { PageHeader } from "@/components/admin/page-header";
import { Skeleton, StateCard } from "@/components/admin/state-card";

const card =
  "rounded-2xl border border-deep-purple/12 bg-white shadow-card transition-all hover:border-vibrant-purple/40 hover:shadow-card-hover motion-reduce:transition-none";

function statusVariant(status: Inquiry["status"]) {
  if (status === "new") return "amber" as const;
  if (status === "responded") return "success" as const;
  return "secondary" as const;
}

export default function AdminDashboardPage() {
  const { showSuccess, showError } = useFeedback();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const [inq, prod] = await Promise.all([
        getInquiriesAction(),
        getProductsAction(),
      ]);
      if (inq.success && inq.data) setInquiries(inq.data);
      if (prod.success && prod.data) setProducts(prod.data);
      if (!inq.success && !prod.success) setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const newInquiriesCount = inquiries.filter((i) => i.status === "new").length;
  const publishedCount = products.filter((p) => p.published).length;

  const kpis = [
    {
      label: "Customer Inquiries",
      icon: Inbox,
      value: inquiries.length,
      extra:
        newInquiriesCount > 0 ? (
          <Badge variant="amber">{newInquiriesCount} New</Badge>
        ) : null,
      note: "Quote requests & messages from website",
    },
    {
      label: "Total Products",
      icon: Package,
      value: products.length,
      extra: (
        <span className="text-xs font-semibold text-emerald-700">
          {publishedCount} Published
        </span>
      ),
      note: "Split AC & Cleanroom HVAC line",
    },
    {
      label: "Website Security",
      icon: ShieldCheck,
      value: "Active",
      extra: <Badge variant="success">Protected</Badge>,
      note: "Spam protection & encrypted session active",
      textValue: true,
    },
    {
      label: "System Status",
      icon: CheckCircle2,
      value: "Online",
      extra: (
        <span className="text-xs font-semibold text-emerald-700">
          Supabase Connected
        </span>
      ),
      note: "Website & database running smoothly",
      textValue: true,
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Aeromax Admin Dashboard"
        title="Dashboard Overview"
        description="Live snapshot of leads, catalog and platform health."
      >
        <IconButton
          icon={Bell}
          label="Test Notification"
          showLabel
          tone="primary"
          onClick={() =>
            showSuccess({
              title: "Alert Popup Test",
              message: "The notification popup system is functioning properly.",
            })
          }
        />
        <IconButton
          icon={AlertTriangle}
          label="Test Error"
          showLabel
          tone="danger"
          onClick={() =>
            showError({
              title: "Error Popup Test",
              message:
                "This is a demonstration of how system error messages appear.",
            })
          }
        />
      </PageHeader>

      {failed ? (
        <StateCard
          variant="error"
          title="Couldn't load dashboard data"
          message="Check your connection and try again."
          onRetry={load}
        />
      ) : (
        <>
          {/* KPI cards */}
          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4 lg:gap-6">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div key={kpi.label} className={`${card} min-w-0 space-y-3 p-4 sm:p-5 lg:p-6`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold uppercase tracking-wider text-deep-purple/60">
                      {kpi.label}
                    </span>
                    <div className="shrink-0 rounded-xl bg-soft-lavender/40 p-2.5 text-deep-purple">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-2">
                    {loading ? (
                      <Skeleton className="h-8 w-20" />
                    ) : (
                      <>
                        <span
                          className={
                            kpi.textValue
                              ? "text-xl font-extrabold text-deep-purple"
                              : "text-3xl font-display font-extrabold text-deep-purple"
                          }
                        >
                          {kpi.value}
                        </span>
                        {kpi.extra}
                      </>
                    )}
                  </div>
                  <p className="text-xs text-deep-purple/60">{kpi.note}</p>
                </div>
              );
            })}
          </div>

          {/* Recent inquiries */}
          <section className="overflow-hidden rounded-2xl border border-deep-purple/12 bg-white shadow-card">
            <div className="flex flex-col gap-3 border-b border-deep-purple/12 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 lg:p-6">
              <div className="min-w-0">
                <h2 className="text-lg font-display font-extrabold text-deep-purple">
                  Recent Customer Inquiries
                </h2>
                <p className="text-xs text-deep-purple/60">
                  Latest quote requests and questions received from customers
                </p>
              </div>
              <Link
                href="/admin/inquiries"
                className="inline-flex min-h-11 items-center gap-1 text-xs font-bold uppercase tracking-wider text-vibrant-purple hover:text-deep-purple hover:underline sm:min-h-0"
              >
                View All Inquiries <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3 p-4 sm:p-5">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : inquiries.length === 0 ? (
              <p className="p-6 text-center text-xs text-deep-purple/60 sm:p-8">
                No inquiries recorded yet. Messages sent through the website
                contact form will appear here.
              </p>
            ) : (
              <>
                {/* Mobile / tablet cards */}
                <ul className="divide-y divide-deep-purple/10 lg:hidden">
                  {inquiries.slice(0, 5).map((inquiry) => (
                    <li key={inquiry.id} className="space-y-2 p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-deep-purple">
                            {inquiry.name}
                          </p>
                          <p className="break-all font-mono text-[11px] text-deep-purple/60">
                            {inquiry.email}
                          </p>
                        </div>
                        <Badge variant={statusVariant(inquiry.status)} className="shrink-0">
                          {inquiry.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="line-clamp-2 text-xs text-deep-purple/70">
                        {inquiry.message}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-deep-purple/60">
                        <span className="rounded-md border border-deep-purple/10 bg-warm-cream px-2 py-0.5 text-deep-purple/80">
                          {inquiry.service}
                        </span>
                        <span className="font-mono">
                          {new Date(inquiry.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Desktop table */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-deep-purple/12 bg-warm-cream/90 font-mono uppercase tracking-wider text-deep-purple">
                      <tr>
                        <th className="px-6 py-3.5">Customer / Company</th>
                        <th className="px-6 py-3.5">Service Area</th>
                        <th className="px-6 py-3.5">Message Excerpt</th>
                        <th className="px-6 py-3.5">Received</th>
                        <th className="px-6 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-deep-purple/10 text-deep-purple/80">
                      {inquiries.slice(0, 5).map((inquiry) => (
                        <tr key={inquiry.id} className="transition-colors hover:bg-soft-lavender/15">
                          <td className="px-6 py-4 font-semibold text-deep-purple">
                            <div>{inquiry.name}</div>
                            <div className="font-mono text-[11px] font-normal text-deep-purple/60">
                              {inquiry.email} {inquiry.phone ? `• ${inquiry.phone}` : ""}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="rounded-md border border-deep-purple/10 bg-warm-cream px-2 py-1 text-deep-purple/80">
                              {inquiry.service}
                            </span>
                          </td>
                          <td
                            className="max-w-xs truncate px-6 py-4 text-deep-purple/60"
                            title={inquiry.message}
                          >
                            {inquiry.message}
                          </td>
                          <td className="px-6 py-4 font-mono text-deep-purple/60">
                            {new Date(inquiry.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <Badge variant={statusVariant(inquiry.status)}>
                              {inquiry.status.toUpperCase()}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
