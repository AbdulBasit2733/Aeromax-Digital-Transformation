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
    <div className="flex flex-col min-h-screen bg-warm-cream text-deep-purple relative">
      {/* Blueprint CAD Background Grid */}
      <div
        className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(33, 13, 53, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.25) 1px, transparent 1px), linear-gradient(rgba(33, 13, 53, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.05) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
        }}
      />

      {/* Ambient Depth Volumetrics */}
      <div className="absolute top-24 left-1/4 -translate-x-1/2 w-[600px] h-[400px] bg-soft-lavender/30 blur-[150px] pointer-events-none rounded-full" />
      <div className="absolute top-96 right-10 w-[500px] h-[350px] bg-vibrant-purple/10 blur-[150px] pointer-events-none rounded-full" />

      <PublicHeader />

      <main className="flex-1 pt-28 sm:pt-36 pb-24 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* ARCHITECTURAL BREADCRUMB & METADATA BAR */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-deep-purple/10 text-[11px] font-mono tracking-widest text-deep-purple/70 uppercase font-bold">
            <div className="flex items-center gap-2">
              <Link
                href="/products"
                className="hover:text-vibrant-purple flex items-center gap-1.5 transition-colors group"
              >
                <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform text-vibrant-purple" />
                <span>All Products</span>
              </Link>
              <span className="text-deep-purple/30">/</span>
              <span className="text-deep-purple/70">{product.category}</span>
              <span className="text-deep-purple/30">/</span>
              <span className="text-vibrant-purple font-bold">{product.brand}</span>
            </div>

            <div className="hidden sm:flex items-center gap-2.5 text-deep-purple/70 font-semibold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-vibrant-purple opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-vibrant-purple" />
              </span>
              <span>COMMERCIAL HVAC SPEC SHEET</span>
              <span className="text-deep-purple/30">•</span>
              <span className="text-deep-purple/70">REV 2026</span>
            </div>
          </div>

          {/* STAGE 01: HERO SHOWCASE */}
          <section className="py-10 sm:py-14 border-b border-deep-purple/10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              
              {/* Left Column: Headlines, Specs & Actions */}
              <div className="lg:col-span-7 space-y-6">
                {/* Meta Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="theme-badge font-mono text-[10px] shadow-sm">
                    OEM: {product.brand}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-deep-purple/15 bg-white text-[10px] font-mono uppercase text-deep-purple font-bold tracking-wider shadow-sm">
                    {product.category}
                  </span>
                  {product.modelNumber && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-vibrant-purple/40 bg-soft-lavender/40 text-[10px] font-mono uppercase text-deep-purple font-bold tracking-wider shadow-sm">
                      MODEL: {product.modelNumber}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-sans font-extrabold text-deep-purple leading-[1.08] tracking-tight">
                  {product.title}
                </h1>

                {/* Lead Description */}
                <p className="text-base sm:text-lg text-deep-purple/80 font-sans leading-relaxed pt-1">
                  {product.description}
                </p>

                {/* Ruled Horizontal Technical Metric Strip */}
                <div className="pt-6 pb-6 border-y border-deep-purple/10 grid grid-cols-2 sm:grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-deep-purple/70 block font-bold">
                      Rated Capacity
                    </span>
                    <div className="flex items-center gap-1.5 text-base sm:text-lg font-mono font-bold text-deep-purple">
                      <Cpu className="h-4 w-4 text-vibrant-purple shrink-0" />
                      <span>{product.capacity}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-deep-purple/70 block font-bold">
                      Warranty Coverage
                    </span>
                    <div className="flex items-center gap-1.5 text-base sm:text-lg font-mono font-bold text-emerald-700">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>{product.warranty}</span>
                    </div>
                  </div>

                  <div className="space-y-1 col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-deep-purple/70 block font-bold">
                      Testing Protocol
                    </span>
                    <div className="flex items-center gap-1.5 text-sm sm:text-base font-mono font-bold text-deep-purple">
                      <Gauge className="h-4 w-4 text-vibrant-purple shrink-0" />
                      <span>450 PSI Nitrogen</span>
                    </div>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/#contact"
                    className="theme-btn-primary flex items-center gap-2.5 px-6 py-3.5 text-xs uppercase tracking-wider group shadow-pill cursor-pointer"
                  >
                    <span>Request Quotation</span>
                    <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>

                  <a
                    href={`tel:${SITE_CONFIG.phone}`}
                    className="theme-btn-outline inline-flex items-center gap-2 text-xs uppercase tracking-wider px-5 py-3.5 cursor-pointer font-bold"
                  >
                    <Phone className="h-3.5 w-3.5 text-vibrant-purple" />
                    <span>Talk to an Engineer</span>
                  </a>
                </div>

                {/* Technical Footnote */}
                <div className="pt-2 text-[11px] font-mono text-deep-purple/70 flex items-center gap-2 font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-vibrant-purple" />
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

          {/* STAGE 02: TECHNICAL DATA SPECIFICATION SHEET */}
          <section className="py-12 sm:py-16 border-b border-deep-purple/10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left Column Section Heading */}
              <div className="lg:col-span-4 space-y-3">
                <div className="text-xs font-mono font-bold uppercase tracking-widest text-vibrant-purple flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5 text-vibrant-purple" />
                  <span>01 // TECHNICAL PARAMETERS</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-sans font-bold text-deep-purple">
                  Factory Specifications
                </h2>
                <p className="text-sm text-deep-purple/70 leading-relaxed font-sans max-w-sm">
                  Verified parameters and compliance data for industrial architectural tendering and MEP design submittals.
                </p>
              </div>

              {/* Right Column: Ruled Technical Data Sheet */}
              <div className="lg:col-span-8">
                <div className="border-t border-deep-purple/10 divide-y divide-deep-purple/10 font-mono text-xs">
                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 uppercase tracking-wider font-semibold">Manufacturer / Brand</span>
                    <span className="text-deep-purple font-bold sm:text-right">{product.brand}</span>
                  </div>

                  {product.modelNumber && (
                    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <span className="text-deep-purple/70 uppercase tracking-wider font-semibold">Model / Specification No.</span>
                      <span className="text-vibrant-purple font-bold sm:text-right">{product.modelNumber}</span>
                    </div>
                  )}

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 uppercase tracking-wider font-semibold">System Classification</span>
                    <span className="text-deep-purple font-bold sm:text-right">{product.category}</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 uppercase tracking-wider font-semibold">Rated Cooling &amp; Heat Load</span>
                    <span className="text-vibrant-purple font-bold sm:text-right">{product.capacity}</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 uppercase tracking-wider font-semibold">Warranty &amp; Service SLA</span>
                    <span className="text-emerald-700 font-bold sm:text-right">{product.warranty}</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 uppercase tracking-wider font-semibold">Engineering Compliance</span>
                    <span className="text-deep-purple sm:text-right font-medium">National Building Code (NBC) &amp; ISHRAE Guidelines</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 uppercase tracking-wider font-semibold">Pressure Hold Test</span>
                    <span className="text-deep-purple sm:text-right font-medium">Zero-Leak Nitrogen Verified Handover</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 uppercase tracking-wider font-semibold">Turnkey Deployment Regions</span>
                    <span className="text-deep-purple/80 sm:text-right font-sans font-medium">
                      Chikaltha MIDC • Shendra DMIC • Waluj • Auric Smart City
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* STAGE 03: KEY ENGINEERING CAPABILITIES */}
          <section className="py-12 sm:py-16 border-b border-deep-purple/10">
            <div className="space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold uppercase tracking-widest text-vibrant-purple flex items-center gap-2">
                    <Wrench className="h-3.5 w-3.5 text-vibrant-purple" />
                    <span>02 // CAPABILITIES &amp; HIGHLIGHTS</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-sans font-bold text-deep-purple">
                    Engineered for continuous operation.
                  </h2>
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-deep-purple/70 font-semibold max-w-sm">
                  Field-proven in industrial manufacturing, cleanroom pharma plants, and commercial complexes.
                </p>
              </div>

              {/* Numbered Highlights Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 pt-4">
                {featuresList.length > 0 ? (
                  featuresList.map((feature, idx) => (
                    <div
                      key={idx}
                      className="border-t border-deep-purple/15 pt-5 space-y-2.5 relative group hover:border-vibrant-purple transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-vibrant-purple">
                          [0{idx + 1}]
                        </span>
                        <CheckCircle2 className="h-4 w-4 text-deep-purple/40 group-hover:text-vibrant-purple transition-colors" />
                      </div>
                      <p className="text-sm sm:text-base text-deep-purple/85 leading-relaxed font-sans">
                        {feature}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full border-t border-deep-purple/15 pt-6">
                    <p className="text-base text-deep-purple/80 font-sans leading-relaxed">
                      {product.keyFeatures}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* STAGE 04: TURNKEY INSTALLATION PROCESS */}
          <section className="py-12 sm:py-16 border-b border-deep-purple/10">
            <div className="space-y-8">
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold uppercase tracking-widest text-vibrant-purple flex items-center gap-2">
                  <Layers className="h-3.5 w-3.5 text-vibrant-purple" />
                  <span>03 // INSTALLATION &amp; COMMISSIONING</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-sans font-bold text-deep-purple">
                  Our Execution Methodology
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4 border-t border-deep-purple/10">
                <div className="space-y-3 border-l border-deep-purple/15 pl-6">
                  <div className="text-xs font-mono font-bold text-vibrant-purple tracking-wider">
                    PHASE 01 // LOAD AUDIT
                  </div>
                  <h3 className="text-lg font-sans font-bold text-deep-purple">Heat Load &amp; Sizing</h3>
                  <p className="text-xs sm:text-sm text-deep-purple/70 font-sans leading-relaxed">
                    Accurate room-by-room heat gain analysis, CFD airflow distribution, and pipe sizing calculations before mobilization.
                  </p>
                </div>

                <div className="space-y-3 border-l border-deep-purple/15 pl-6">
                  <div className="text-xs font-mono font-bold text-vibrant-purple tracking-wider">
                    PHASE 02 // PIPING &amp; ERECTION
                  </div>
                  <h3 className="text-lg font-sans font-bold text-deep-purple">Precision Installation</h3>
                  <p className="text-xs sm:text-sm text-deep-purple/70 font-sans leading-relaxed">
                    Heavy rooftop frame erection, anti-vibration spring isolators, nitrogen purging, and clean ductwork routing.
                  </p>
                </div>

                <div className="space-y-3 border-l border-deep-purple/15 pl-6">
                  <div className="text-xs font-mono font-bold text-vibrant-purple tracking-wider">
                    PHASE 03 // TESTING &amp; SIGN-OFF
                  </div>
                  <h3 className="text-lg font-sans font-bold text-deep-purple">Handover &amp; Warranty</h3>
                  <p className="text-xs sm:text-sm text-deep-purple/70 font-sans leading-relaxed">
                    450 PSI nitrogen hold test, digital refrigerant charging, acoustic dB inspection, and OEM warranty registration.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* STAGE 05: SEAMLESS CONSULTATION DOCK */}
          <section className="pt-12 sm:pt-16">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-12 border-b border-deep-purple/10">
              <div className="space-y-2 max-w-xl">
                <span className="text-[10px] font-mono uppercase tracking-widest text-vibrant-purple font-extrabold">
                  PROJECT SPECIFICATION DESK
                </span>
                <h2 className="text-2xl sm:text-4xl font-sans font-bold text-deep-purple leading-snug">
                  Require this equipment for your facility?
                </h2>
                <p className="text-sm text-deep-purple/75 font-sans leading-relaxed">
                  Our engineering team reviews your site plan, prepares piping route layouts, and provides complete bill-of-materials and pricing.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/#contact"
                  className="theme-btn-primary flex items-center gap-2 px-6 py-4 text-xs uppercase font-bold tracking-wider shadow-pill group cursor-pointer"
                >
                  <span>Request Project Quotation</span>
                  <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>

                <a
                  href={`mailto:${SITE_CONFIG.email}?subject=Inquiry for ${encodeURIComponent(product.title)}`}
                  className="theme-btn-outline inline-flex items-center gap-2 text-xs uppercase tracking-wider px-5 py-4 cursor-pointer font-bold"
                >
                  <Mail className="h-4 w-4 text-vibrant-purple" />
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
