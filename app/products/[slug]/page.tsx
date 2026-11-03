import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProductDetailGallery } from "@/components/product-detail-gallery";
import { getProductsAction, getProductBySlugAction } from "@/actions/products";
import { SITE_CONFIG } from "@/lib/site-config";
import {
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  Cpu,
  Phone,
  Mail,
  Gauge,
  CheckCircle2,
  Wrench,
  Activity,
  Layers,
} from "lucide-react";

export const instant = false;

export async function generateStaticParams() {
  try {
    const res = await getProductsAction();
    if (res.success && res.data) {
      return res.data.map((p) => ({ slug: p.slug }));
    }
  } catch (err) {
    console.error("Error in generateStaticParams for products:", err);
  }
  return [];
}

/**
 * Splits comma-separated or newline-separated keyFeatures into clean, individual bullet points
 */
function parseKeyFeatures(featuresText: string | undefined): string[] {
  if (!featuresText) return [];
  // Split by newlines or full stops followed by a space, or commas if long
  const rawParts = featuresText.includes("\n")
    ? featuresText.split("\n")
    : featuresText.split(/,(?![^(]*\))/); // split by comma not inside parentheses

  return rawParts
    .map((p) => p.trim())
    .filter((p) => p.length > 2);
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await getProductBySlugAction(slug);

  if (!res.success || !res.data) {
    notFound();
  }

  const product = res.data;
  const featuresList = parseKeyFeatures(product.keyFeatures);

  return (
    <div className="flex flex-col min-h-screen bg-[#131726] text-white relative selection:bg-[#d99a36] selection:text-[#131726]">
      {/* Blueprint CAD Background Grid */}
      <div
        className="absolute inset-0 opacity-[0.09] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(217, 154, 54, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(217, 154, 54, 0.25) 1px, transparent 1px), linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
        }}
      />

      {/* Ambient Depth Volumetrics */}
      <div className="absolute top-24 left-1/4 -translate-x-1/2 w-[600px] h-[400px] bg-[#d99a36]/10 blur-[150px] pointer-events-none rounded-full" />
      <div className="absolute top-96 right-10 w-[500px] h-[350px] bg-blue-500/10 blur-[150px] pointer-events-none rounded-full" />

      <PublicHeader />

      <main className="flex-1 pt-28 sm:pt-36 pb-24 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* ─────────────────────────────────────────────────────────────
              ARCHITECTURAL BREADCRUMB & METADATA BAR
              ───────────────────────────────────────────────────────────── */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800 text-[11px] font-mono tracking-widest text-slate-400 uppercase">
            <div className="flex items-center gap-2">
              <Link
                href="/products"
                className="hover:text-[#d99a36] flex items-center gap-1.5 transition-colors group"
              >
                <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform text-[#d99a36]" />
                <span>All Products</span>
              </Link>
              <span className="text-slate-600">/</span>
              <span className="text-slate-400">{product.category}</span>
              <span className="text-slate-600">/</span>
              <span className="text-[#d99a36] font-semibold">{product.brand}</span>
            </div>

            <div className="hidden sm:flex items-center gap-2.5 text-slate-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>COMMERCIAL HVAC SPEC SHEET</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">REV 2026</span>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              STAGE 01: HERO SHOWCASE (EDITORIAL ASYMMETRIC SPLIT - NO CARDS)
              ───────────────────────────────────────────────────────────── */}
          <section className="py-10 sm:py-14 border-b border-slate-800">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              
              {/* Left Column: Headlines, Specs & Actions */}
              <div className="lg:col-span-7 space-y-6">
                {/* Meta Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1e253d] border border-slate-700/80 text-[11px] font-mono uppercase font-bold text-[#d99a36] tracking-wider">
                    OEM: {product.brand}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 border border-slate-800 bg-slate-900/60 text-[11px] font-mono uppercase text-slate-300 tracking-wider">
                    {product.category}
                  </span>
                  {product.modelNumber && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 border border-cyan-500/40 bg-cyan-950/40 text-[11px] font-mono uppercase text-cyan-300 tracking-wider">
                      MODEL: {product.modelNumber}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-normal text-white leading-[1.08] tracking-tight">
                  {product.title}
                </h1>

                {/* Lead Description */}
                <p className="text-base sm:text-lg text-slate-300 font-sans leading-relaxed pt-1">
                  {product.description}
                </p>

                {/* Ruled Horizontal Technical Metric Strip (No cards, pure typography) */}
                <div className="pt-6 pb-6 border-y border-slate-800 grid grid-cols-2 sm:grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">
                      Rated Capacity
                    </span>
                    <div className="flex items-center gap-1.5 text-base sm:text-lg font-mono font-bold text-white">
                      <Cpu className="h-4 w-4 text-[#d99a36] shrink-0" />
                      <span>{product.capacity}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">
                      Warranty Coverage
                    </span>
                    <div className="flex items-center gap-1.5 text-base sm:text-lg font-mono font-bold text-emerald-400">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>{product.warranty}</span>
                    </div>
                  </div>

                  <div className="space-y-1 col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">
                      Testing Protocol
                    </span>
                    <div className="flex items-center gap-1.5 text-sm sm:text-base font-mono font-semibold text-slate-200">
                      <Gauge className="h-4 w-4 text-blue-400 shrink-0" />
                      <span>450 PSI Nitrogen</span>
                    </div>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/#contact"
                    className="button button-amber flex items-center gap-2.5 shadow-lg shadow-[#d99a36]/20 px-6 py-3.5 group"
                  >
                    <span>Request Quotation</span>
                    <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>

                  <a
                    href={`tel:${SITE_CONFIG.phone}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white px-5 py-3.5 rounded bg-[#1e253d] border border-slate-700 hover:border-[#d99a36] hover:bg-[#252f4e] transition-all"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#d99a36]" />
                    <span>Talk to an Engineer</span>
                  </a>
                </div>

                {/* Technical Footnote */}
                <div className="pt-2 text-[11px] font-mono text-slate-400 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d99a36]" />
                  <span>
                    Turnkey supply, pipeline routing, and factory installation support across Maharashtra
                  </span>
                </div>
              </div>

              {/* Right Column: Architectural Media Viewport */}
              <div className="lg:col-span-5 w-full">
                <ProductDetailGallery
                  images={
                    product.images && product.images.length > 0
                      ? product.images
                      : [
                          {
                            id: "cover",
                            url: product.image || "/aeromax-hero.png",
                            order: 0,
                            isPrimary: true,
                          },
                        ]
                  }
                  productTitle={product.title}
                  category={product.category}
                />
              </div>
            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              STAGE 02: TECHNICAL DATA SPECIFICATION SHEET (RULED TABLE - NO CARDS)
              ───────────────────────────────────────────────────────────── */}
          <section className="py-12 sm:py-16 border-b border-slate-800">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left Column Section Heading */}
              <div className="lg:col-span-4 space-y-3">
                <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#d99a36] flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5 text-[#d99a36]" />
                  <span>01 // TECHNICAL PARAMETERS</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif font-normal text-white">
                  Factory Specifications
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed font-sans max-w-sm">
                  Verified parameters and compliance data for industrial architectural tendering and MEP design submittals.
                </p>
              </div>

              {/* Right Column: Ruled Technical Data Sheet */}
              <div className="lg:col-span-8">
                <div className="border-t border-slate-800 divide-y divide-slate-800/80 font-mono text-xs">
                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-slate-400 uppercase tracking-wider">Manufacturer / Brand</span>
                    <span className="text-white font-semibold sm:text-right">{product.brand}</span>
                  </div>

                  {product.modelNumber && (
                    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <span className="text-slate-400 uppercase tracking-wider">Model / Specification No.</span>
                      <span className="text-cyan-300 font-semibold sm:text-right">{product.modelNumber}</span>
                    </div>
                  )}

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-slate-400 uppercase tracking-wider">System Classification</span>
                    <span className="text-white font-semibold sm:text-right">{product.category}</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-slate-400 uppercase tracking-wider">Rated Cooling &amp; Heat Load</span>
                    <span className="text-[#d99a36] font-semibold sm:text-right">{product.capacity}</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-slate-400 uppercase tracking-wider">Warranty &amp; Service SLA</span>
                    <span className="text-emerald-400 font-semibold sm:text-right">{product.warranty}</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-slate-400 uppercase tracking-wider">Engineering Compliance</span>
                    <span className="text-slate-200 sm:text-right">National Building Code (NBC) &amp; ISHRAE Guidelines</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-slate-400 uppercase tracking-wider">Pressure Hold Test</span>
                    <span className="text-slate-200 sm:text-right">Zero-Leak Nitrogen Verified Handover</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-slate-400 uppercase tracking-wider">Turnkey Deployment Regions</span>
                    <span className="text-slate-300 sm:text-right font-sans">
                      Chikaltha MIDC • Shendra DMIC • Waluj • Auric Smart City
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              STAGE 03: KEY ENGINEERING CAPABILITIES (EDITORIAL NUMBERED LIST - NO CARDS)
              ───────────────────────────────────────────────────────────── */}
          <section className="py-12 sm:py-16 border-b border-slate-800">
            <div className="space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#d99a36] flex items-center gap-2">
                    <Wrench className="h-3.5 w-3.5 text-[#d99a36]" />
                    <span>02 // CAPABILITIES &amp; HIGHLIGHTS</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-serif font-normal text-white">
                    Engineered for continuous operation.
                  </h2>
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400 max-w-sm">
                  Field-proven in industrial manufacturing, cleanroom pharma plants, and commercial complexes.
                </p>
              </div>

              {/* Numbered Highlights Grid (Ruled lines, zero boxed cards) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 pt-4">
                {featuresList.length > 0 ? (
                  featuresList.map((feature, idx) => (
                    <div
                      key={idx}
                      className="border-t border-slate-800 pt-5 space-y-2.5 relative group hover:border-[#d99a36] transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#d99a36]">
                          [0{idx + 1}]
                        </span>
                        <CheckCircle2 className="h-4 w-4 text-slate-600 group-hover:text-[#d99a36] transition-colors" />
                      </div>
                      <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans">
                        {feature}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full border-t border-slate-800 pt-6">
                    <p className="text-base text-slate-300 font-sans leading-relaxed">
                      {product.keyFeatures}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              STAGE 04: TURNKEY INSTALLATION PROCESS (ARCHITECTURAL PROCESS STRIP)
              ───────────────────────────────────────────────────────────── */}
          <section className="py-12 sm:py-16 border-b border-slate-800">
            <div className="space-y-8">
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#d99a36] flex items-center gap-2">
                  <Layers className="h-3.5 w-3.5 text-[#d99a36]" />
                  <span>03 // INSTALLATION &amp; COMMISSIONING</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif font-normal text-white">
                  Our Execution Methodology
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4 border-t border-slate-800">
                <div className="space-y-3 border-l border-slate-800 pl-6">
                  <div className="text-xs font-mono font-bold text-[#d99a36] tracking-wider">
                    PHASE 01 // LOAD AUDIT
                  </div>
                  <h3 className="text-lg font-serif text-white">Heat Load &amp; Sizing</h3>
                  <p className="text-xs sm:text-sm text-slate-400 font-sans leading-relaxed">
                    Accurate room-by-room heat gain analysis, CFD airflow distribution, and pipe sizing calculations before mobilization.
                  </p>
                </div>

                <div className="space-y-3 border-l border-slate-800 pl-6">
                  <div className="text-xs font-mono font-bold text-[#d99a36] tracking-wider">
                    PHASE 02 // PIPING &amp; ERECTION
                  </div>
                  <h3 className="text-lg font-serif text-white">Precision Installation</h3>
                  <p className="text-xs sm:text-sm text-slate-400 font-sans leading-relaxed">
                    Heavy rooftop frame erection, anti-vibration spring isolators, nitrogen purging, and clean ductwork routing.
                  </p>
                </div>

                <div className="space-y-3 border-l border-slate-800 pl-6">
                  <div className="text-xs font-mono font-bold text-[#d99a36] tracking-wider">
                    PHASE 03 // TESTING &amp; SIGN-OFF
                  </div>
                  <h3 className="text-lg font-serif text-white">Handover &amp; Warranty</h3>
                  <p className="text-xs sm:text-sm text-slate-400 font-sans leading-relaxed">
                    450 PSI nitrogen hold test, digital refrigerant charging, acoustic dB inspection, and OEM warranty registration.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              STAGE 05: SEAMLESS CONSULTATION DOCK (FULL-WIDTH STRIP - NO CARDS)
              ───────────────────────────────────────────────────────────── */}
          <section className="pt-12 sm:pt-16">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-12 border-b border-slate-800">
              <div className="space-y-2 max-w-xl">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#d99a36] font-bold">
                  PROJECT SPECIFICATION DESK
                </span>
                <h2 className="text-2xl sm:text-4xl font-serif font-normal text-white leading-snug">
                  Require this equipment for your facility?
                </h2>
                <p className="text-sm text-slate-400 font-sans leading-relaxed">
                  Our engineering team reviews your site plan, prepares piping route layouts, and provides complete bill-of-materials and pricing.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/#contact"
                  className="button button-amber flex items-center gap-2 px-6 py-4 text-xs shadow-lg shadow-[#d99a36]/20 group"
                >
                  <span>Request Project Quotation</span>
                  <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>

                <a
                  href={`mailto:${SITE_CONFIG.email}?subject=Inquiry for ${encodeURIComponent(product.title)}`}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white px-5 py-4 rounded bg-[#1e253d] border border-slate-700 hover:border-[#d99a36] hover:bg-[#252f4e] transition-all"
                >
                  <Mail className="h-4 w-4 text-[#d99a36]" />
                  <span>Email Technical Desk</span>
                </a>
              </div>
            </div>
          </section>

        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
