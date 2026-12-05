import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProductDetailGallery } from "@/components/product-detail-gallery";
import { getProductsAction, getProductBySlugAction } from "@/actions/products";
import { SITE_CONFIG } from "@/lib/site-config";
import {
  SEO_KEYWORDS,
  buildProductJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await getProductBySlugAction(slug);

  if (!res.success || !res.data) {
    return {
      title: "Commercial HVAC & MEP System",
    };
  }

  const product = res.data;
  const primaryImg =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    product.image ||
    "/aeromax-hero.png";
  const title = `${product.title} (${product.capacity}) — HVAC & MEP Supply in Chhatrapati Sambhajinagar (Aurangabad)`;
  const description = `${product.description} Turnkey ${product.brand} ${product.category} installation, piping, and commissioning by Aeromax MEP Consultants across Chhatrapati Sambhajinagar (Aurangabad), Shendra DMIC, Waluj MIDC & Chikalthana MIDC.`;

  return {
    title,
    description,
    keywords: [
      product.title,
      `${product.brand} ${product.category}`,
      `${product.brand} VRF HVAC contractor Aurangabad`,
      `${product.brand} HVAC dealer Chhatrapati Sambhajinagar`,
      ...(product.modelNumber ? [product.modelNumber] : []),
      ...SEO_KEYWORDS,
    ],
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_CONFIG.url}/products/${product.slug}`,
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: primaryImg,
          width: 1200,
          height: 630,
          alt: `${product.title} — ${product.brand} ${product.category}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [primaryImg],
    },
  };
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
  const productJsonLd = buildProductJsonLd(product);

  return (
    <div className="flex flex-col min-h-screen bg-warm-cream text-deep-purple relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(productJsonLd),
        }}
      />
      {/* Blueprint CAD Background Grid */}
      <div
        className="absolute inset-0 opacity-[0.045] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(33, 13, 53, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.25) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
        aria-hidden="true"
      />

      <PublicHeader />

      <main className="flex-1 pt-24 sm:pt-32 pb-20 sm:pb-24 relative z-10">
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">
          
          {/* ARCHITECTURAL BREADCRUMB & METADATA BAR */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-deep-purple/10 text-xs sm:text-sm text-deep-purple/75 font-sans"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <Link
                href="/products"
                className="hover:text-vibrant-purple inline-flex items-center gap-1.5 font-semibold transition-colors group"
              >
                <ArrowLeft className="h-3.5 w-3.5 motion-safe:group-hover:-translate-x-1 motion-safe:transition-transform text-vibrant-purple shrink-0" />
                <span>All products</span>
              </Link>
              <span className="text-deep-purple/30" aria-hidden="true">/</span>
              <span className="text-deep-purple/70 truncate">{product.category}</span>
              <span className="text-deep-purple/30" aria-hidden="true">/</span>
              <span className="text-vibrant-purple font-semibold truncate">{product.brand}</span>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs text-deep-purple/70 font-medium">
              <span>Commercial HVAC specification sheet</span>
            </div>
          </nav>

          {/* STAGE 01: HERO SHOWCASE */}
          <section className="py-8 sm:py-14 border-b border-deep-purple/10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
              
              {/* Left Column: Headlines, Specs & Actions */}
              <div className="lg:col-span-7 space-y-6 min-w-0">
                {/* Meta Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="theme-badge text-xs shadow-sm">
                    OEM: {product.brand}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-deep-purple/15 bg-white text-xs text-deep-purple font-semibold shadow-sm">
                    {product.category}
                  </span>
                  {product.modelNumber && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-vibrant-purple/40 bg-soft-lavender/40 text-xs font-mono text-deep-purple font-bold shadow-sm">
                      Model {product.modelNumber}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-sans font-extrabold text-deep-purple leading-[1.08] tracking-tight break-words">
                  {product.title}
                </h1>

                {/* Lead Description */}
                <p className="text-base sm:text-lg text-deep-purple/80 font-sans leading-relaxed pt-1">
                  {product.description}
                </p>

                {/* Ruled Horizontal Technical Metric Strip */}
                <div className="pt-5 pb-5 border-y border-deep-purple/10 grid grid-cols-1 min-[375px]:grid-cols-2 sm:grid-cols-3 gap-5 sm:gap-6">
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs font-sans text-deep-purple/70 block font-semibold">
                      Rated capacity
                    </span>
                    <div className="flex items-center gap-1.5 text-sm sm:text-base font-mono font-bold text-deep-purple">
                      <Cpu className="h-4 w-4 text-vibrant-purple shrink-0" />
                      <span className="break-words">{product.capacity}</span>
                    </div>
                  </div>

                  <div className="space-y-1 min-w-0">
                    <span className="text-xs font-sans text-deep-purple/70 block font-semibold">
                      Warranty coverage
                    </span>
                    <div className="flex items-center gap-1.5 text-sm sm:text-base font-mono font-bold text-emerald-700">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span className="break-words">{product.warranty}</span>
                    </div>
                  </div>

                  <div className="space-y-1 min-[375px]:col-span-2 sm:col-span-1 min-w-0">
                    <span className="text-xs font-sans text-deep-purple/70 block font-semibold">
                      Testing protocol
                    </span>
                    <div className="flex items-center gap-1.5 text-sm sm:text-base font-mono font-bold text-deep-purple">
                      <Gauge className="h-4 w-4 text-vibrant-purple shrink-0" />
                      <span>450 PSI Nitrogen</span>
                    </div>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                  <Link
                    href="/#contact"
                    className="theme-btn-primary min-h-[44px] flex items-center justify-center gap-2.5 px-6 py-3 text-sm group shadow-pill cursor-pointer"
                  >
                    <span>Request quotation</span>
                    <ArrowUpRight className="h-4 w-4 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:transition-transform" />
                  </Link>

                  <a
                    href={`tel:${SITE_CONFIG.phone.replace(/[^0-9+]/g, "")}`}
                    className="theme-btn-outline min-h-[44px] inline-flex items-center justify-center gap-2 text-sm px-5 py-3 cursor-pointer font-bold"
                  >
                    <Phone className="h-4 w-4 text-vibrant-purple" />
                    <span>Talk to an engineer</span>
                  </a>
                </div>

                {/* Technical Footnote */}
                <p className="pt-1 text-xs font-sans text-deep-purple/70 font-medium">
                  Turnkey supply, pipeline routing, and factory installation support across Maharashtra.
                </p>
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
          <section className="py-10 sm:py-16 border-b border-deep-purple/10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Column Section Heading */}
              <div className="lg:col-span-4 space-y-3">
                <h2 className="text-2xl sm:text-3xl font-sans font-bold text-deep-purple flex items-center gap-2">
                  <Activity className="h-5 w-5 text-vibrant-purple shrink-0" />
                  <span>Factory specifications</span>
                </h2>
                <p className="text-sm text-deep-purple/70 leading-relaxed font-sans max-w-sm">
                  Verified parameters and compliance data for industrial architectural tendering and MEP design submittals.
                </p>
              </div>

              {/* Right Column: Ruled Technical Data Sheet */}
              <div className="lg:col-span-8">
                <div className="border-t border-deep-purple/10 divide-y divide-deep-purple/10 text-sm">
                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 font-sans font-medium">Manufacturer / Brand</span>
                    <span className="text-deep-purple font-mono font-bold sm:text-right">{product.brand}</span>
                  </div>

                  {product.modelNumber && (
                    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <span className="text-deep-purple/70 font-sans font-medium">Model / Specification No.</span>
                      <span className="text-vibrant-purple font-mono font-bold sm:text-right">{product.modelNumber}</span>
                    </div>
                  )}

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 font-sans font-medium">System classification</span>
                    <span className="text-deep-purple font-sans font-bold sm:text-right">{product.category}</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 font-sans font-medium">Rated cooling &amp; heat load</span>
                    <span className="text-vibrant-purple font-mono font-bold sm:text-right">{product.capacity}</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 font-sans font-medium">Warranty &amp; service SLA</span>
                    <span className="text-emerald-700 font-mono font-bold sm:text-right">{product.warranty}</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 font-sans font-medium">Engineering compliance</span>
                    <span className="text-deep-purple sm:text-right font-sans font-medium">National Building Code (NBC) &amp; ISHRAE Guidelines</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 font-sans font-medium">Pressure hold test</span>
                    <span className="text-deep-purple sm:text-right font-sans font-medium">Zero-leak nitrogen verified handover</span>
                  </div>

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-deep-purple/70 font-sans font-medium">Turnkey deployment regions</span>
                    <span className="text-deep-purple/85 sm:text-right font-sans font-medium">
                      Chhatrapati Sambhajinagar (Aurangabad) — Chikalthana MIDC, Shendra DMIC, Waluj MIDC &amp; Auric Smart City
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* STAGE 03: KEY ENGINEERING CAPABILITIES */}
          <section className="py-10 sm:py-16 border-b border-deep-purple/10">
            <div className="space-y-8 sm:space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="text-2xl sm:text-4xl font-sans font-bold text-deep-purple flex items-center gap-2.5">
                    <Wrench className="h-5 w-5 text-vibrant-purple shrink-0" />
                    <span>Engineered for continuous operation</span>
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-deep-purple/70 font-sans font-medium max-w-sm">
                  Field-proven in industrial manufacturing, cleanroom pharma plants, and commercial complexes.
                </p>
              </div>

              {/* Numbered Highlights Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-10 pt-2">
                {featuresList.length > 0 ? (
                  featuresList.map((feature, idx) => (
                    <div
                      key={idx}
                      className="border-t border-deep-purple/15 pt-4 sm:pt-5 space-y-2.5 relative group hover:border-vibrant-purple transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-vibrant-purple">
                          {String(idx + 1).padStart(2, "0")}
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
          <section className="py-10 sm:py-16 border-b border-deep-purple/10">
            <div className="space-y-8">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-sans font-bold text-deep-purple flex items-center gap-2.5">
                  <Layers className="h-5 w-5 text-vibrant-purple shrink-0" />
                  <span>Execution methodology</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 pt-4 border-t border-deep-purple/10">
                <div className="space-y-2.5 border-l-2 border-vibrant-purple/50 pl-5">
                  <div className="text-xs font-mono font-bold text-vibrant-purple">
                    01 / Load audit
                  </div>
                  <h3 className="text-lg font-sans font-bold text-deep-purple">Heat load &amp; sizing</h3>
                  <p className="text-xs sm:text-sm text-deep-purple/75 font-sans leading-relaxed">
                    Accurate room-by-room heat gain analysis, CFD airflow distribution, and pipe sizing calculations before mobilization.
                  </p>
                </div>

                <div className="space-y-2.5 border-l-2 border-deep-purple/20 pl-5">
                  <div className="text-xs font-mono font-bold text-vibrant-purple">
                    02 / Piping &amp; erection
                  </div>
                  <h3 className="text-lg font-sans font-bold text-deep-purple">Precision installation</h3>
                  <p className="text-xs sm:text-sm text-deep-purple/75 font-sans leading-relaxed">
                    Heavy rooftop frame erection, anti-vibration spring isolators, nitrogen purging, and clean ductwork routing.
                  </p>
                </div>

                <div className="space-y-2.5 border-l-2 border-deep-purple/20 pl-5">
                  <div className="text-xs font-mono font-bold text-vibrant-purple">
                    03 / Testing &amp; sign-off
                  </div>
                  <h3 className="text-lg font-sans font-bold text-deep-purple">Handover &amp; warranty</h3>
                  <p className="text-xs sm:text-sm text-deep-purple/75 font-sans leading-relaxed">
                    450 PSI nitrogen hold test, digital refrigerant charging, acoustic dB inspection, and OEM warranty registration.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* STAGE 05: SEAMLESS CONSULTATION DOCK */}
          <section className="pt-10 sm:pt-16">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8 pb-10 border-b border-deep-purple/10">
              <div className="space-y-2 max-w-xl">
                <h2 className="text-2xl sm:text-4xl font-sans font-bold text-deep-purple leading-snug">
                  Require this equipment for your facility?
                </h2>
                <p className="text-sm text-deep-purple/75 font-sans leading-relaxed">
                  Our engineering team reviews your site plan, prepares piping route layouts, and provides complete bill-of-materials and pricing.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                <Link
                  href="/#contact"
                  className="theme-btn-primary min-h-[44px] flex items-center justify-center gap-2 px-6 py-3.5 text-sm shadow-pill group cursor-pointer"
                >
                  <span>Request project quotation</span>
                  <ArrowUpRight className="h-4 w-4 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:transition-transform" />
                </Link>

                <a
                  href={`mailto:${SITE_CONFIG.email}?subject=Inquiry for ${encodeURIComponent(product.title)}`}
                  className="theme-btn-outline min-h-[44px] inline-flex items-center justify-center gap-2 text-sm px-5 py-3.5 cursor-pointer font-bold"
                >
                  <Mail className="h-4 w-4 text-vibrant-purple" />
                  <span>Email technical desk</span>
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
