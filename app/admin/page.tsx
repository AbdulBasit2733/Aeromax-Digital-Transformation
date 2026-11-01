"use client";

import React, { useState, useEffect } from "react";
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
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboardPage() {
  const { showSuccess, showError } = useFeedback();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);

  useEffect(() => {
    let ignore = false;
    getInquiriesAction().then((res) => {
      if (!ignore && res.success && res.data) {
        setInquiries(res.data);
      }
    });

    getProductsAction().then((res) => {
      if (!ignore && res.success && res.data) {
        setProducts(res.data);
      }
    });

    return () => {
      ignore = true;
    };
  }, []);

  const newInquiriesCount = inquiries.filter((i) => i.status === "new").length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs uppercase font-mono tracking-widest text-[#d99a36] font-semibold">
            Aeromax Admin Dashboard
          </span>
          <h1 className="text-3xl font-serif text-white mt-1">
            Dashboard Overview
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="amber"
            size="sm"
            onClick={() =>
              showSuccess({
                title: "Alert Popup Test",
                message: "The notification popup system is functioning properly.",
              })
            }
          >
            <Sparkles className="h-4 w-4 mr-1.5" /> Test Notification
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() =>
              showError({
                title: "Error Popup Test",
                message: "This is a demonstration of how system error messages appear.",
              })
            }
          >
            <AlertCircle className="h-4 w-4 mr-1.5" /> Test Error
          </Button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Inquiries */}
        <div className="bg-[#1e2438] border border-slate-800 p-6 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Customer Inquiries
            </span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <Inbox className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-serif text-white">{inquiries.length}</span>
            {newInquiriesCount > 0 && (
              <Badge variant="amber">{newInquiriesCount} New</Badge>
            )}
          </div>
          <p className="text-xs text-slate-400">
            Quote requests &amp; messages from website
          </p>
        </div>

        {/* Card 2: Products */}
        <div className="bg-[#1e2438] border border-slate-800 p-6 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Total Products
            </span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-[#d99a36]">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-serif text-white">{products.length}</span>
            <span className="text-xs text-emerald-400">
              {products.filter((p) => p.published).length} Published
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Commercial VRF &amp; Cleanroom HVAC line
          </p>
        </div>

        {/* Card 3: Security */}
        <div className="bg-[#1e2438] border border-slate-800 p-6 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Website Security
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-white">Active</span>
            <Badge variant="success">Protected</Badge>
          </div>
          <p className="text-xs text-slate-400">
            Spam protection &amp; encrypted session active
          </p>
        </div>

        {/* Card 4: System Status */}
        <div className="bg-[#1e2438] border border-slate-800 p-6 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              System Status
            </span>
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-white">Online</span>
            <span className="text-xs text-emerald-400">Supabase Connected</span>
          </div>
          <p className="text-xs text-slate-400">
            Website &amp; database running smoothly
          </p>
        </div>
      </div>

      {/* Recent Inquiries Quick Table */}
      <div className="bg-[#1e2438] border border-slate-800 rounded-xl overflow-hidden shadow-xl space-y-4">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-serif text-white">Recent Customer Inquiries</h2>
            <p className="text-xs text-slate-400">
              Latest quote requests and questions received from customers
            </p>
          </div>
          <Link
            href="/admin/inquiries"
            className="text-xs font-semibold text-[#d99a36] hover:underline flex items-center gap-1 uppercase tracking-wider"
          >
            View All Inquiries <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#131726] text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-6">Customer / Company</th>
                <th className="py-3 px-6">Service Area</th>
                <th className="py-3 px-6">Message Excerpt</th>
                <th className="py-3 px-6">Received</th>
                <th className="py-3 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {inquiries.slice(0, 5).map((inquiry) => (
                <tr key={inquiry.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-4 px-6 font-semibold text-white">
                    <div>{inquiry.name}</div>
                    <div className="text-[11px] text-slate-400 font-mono font-normal">
                      {inquiry.email} {inquiry.phone ? `• ${inquiry.phone}` : ""}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="bg-slate-800 px-2 py-1 rounded text-slate-300">
                      {inquiry.service}
                    </span>
                  </td>
                  <td className="py-4 px-6 max-w-xs truncate text-slate-400">
                    {inquiry.message}
                  </td>
                  <td className="py-4 px-6 text-slate-500 font-mono">
                    {new Date(inquiry.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-4 px-6">
                    <Badge
                      variant={
                        inquiry.status === "new"
                          ? "amber"
                          : inquiry.status === "responded"
                          ? "success"
                          : "secondary"
                      }
                    >
                      {inquiry.status.toUpperCase()}
                    </Badge>
                  </td>
                </tr>
              ))}
              {inquiries.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No inquiries recorded yet. Messages sent through the website contact form will appear here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
