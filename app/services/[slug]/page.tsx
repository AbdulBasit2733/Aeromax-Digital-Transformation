import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { SITE_CONFIG } from "@/lib/site-config";
import {
  SEO_KEYWORDS,
  buildServiceJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
import {
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Cog,
  Droplets,
  Wind,
  Leaf,
  Layers,
  Phone,
  ClipboardCheck,
  MapPin,
} from "lucide-react";
import { getServicesAction, getServiceBySlugAction } from "@/actions/services";

export const instant = false;

export async function generateStaticParams() {
  try {
    const res = await getServicesAction();
    if (res.success && res.data) {
      return res.data.map((s) => ({ slug: s.slug }));
    }
  } catch (err) {
    console.error("Error in generateStaticParams for services:", err);
  }
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await getServiceBySlugAction(slug);

  if (!res.success || !res.data) {
    return {
      title: "MEP Engineering Service",
    };
  }

  const service = res.data;
  const title = `${service.title} — MEP Consultants in Chhatrapati Sambhajinagar (Aurangabad)`;
  const description = `${service.overview} Certified ${service.title.toLowerCase()} & turnkey MEP consulting across Chhatrapati Sambhajinagar (Aurangabad), Shendra DMIC, Waluj MIDC, Chikalthana MIDC, and Auric Smart City.`;

  return {
    title,
    description,
    keywords: [
      `${service.title} consultants`,
      `${service.title} in Chhatrapati Sambhajinagar`,
      `${service.title} in Aurangabad`,
      `${service.category} contractors near me`,
      ...SEO_KEYWORDS,
    ],
    alternates: {
      canonical: `/services/${service.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_CONFIG.url}/services/${service.slug}`,
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: service.image || "/aeromax-hero.png",
          width: 1200,
          height: 630,
          alt: `${service.title} — Aeromax Engineering MEP Consultants`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [service.image || "/aeromax-hero.png"],
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [res, allServicesRes] = await Promise.all([
    getServiceBySlugAction(slug),
    getServicesAction(),
  ]);

  if (!res.success || !res.data) {
    notFound();
  }

  const service = res.data;
  const otherServices = (
    allServicesRes.success && allServicesRes.data ? allServicesRes.data : []
  )
    .filter((s) => s.published && s.slug !== service.slug)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 4);

  const iconMap: Record<string, React.ReactNode> = {
    Cog: <Cog className="h-6 w-6 text-vibrant-purple" />,
    Zap: <Zap className="h-6 w-6 text-vibrant-purple" />,
    Droplets: <Droplets className="h-6 w-6 text-vibrant-purple" />,
    Wind: <Wind className="h-6 w-6 text-vibrant-purple" />,
    Leaf: <Leaf className="h-6 w-6 text-vibrant-purple" />,
    Layers: <Layers className="h-6 w-6 text-vibrant-purple" />,
  };

  const serviceIcon =
    iconMap[service.icon] || <Layers className="h-6 w-6 text-vibrant-purple" />;
  const serviceJsonLd = buildServiceJsonLd(service);

  return (
    <div className="flex flex-col min-h-screen bg-warm-cream text-deep-purple relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(serviceJsonLd),
        }}
      />
      {/* Subtle Blueprint CAD Grid */}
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

      <main className="flex-1 pt-24 sm:pt-32 pb-20 sm:pb-24 px-4 sm:px-6 lg:px-10 relative z-10">
        <div className="max-w-[1440px] w-full mx-auto space-y-10 sm:space-y-12">
          {/* Clean Breadcrumb Bar */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-deep-purple/12 text-xs sm:text-sm text-deep-purple/75 font-sans"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <Link
                href="/#services"
                className="inline-flex items-center gap-1.5 font-semibold text-deep-purple hover:text-vibrant-purple transition-colors group py-1"
              >
                <ArrowLeft className="h-4 w-4 text-vibrant-purple motion-safe:group-hover:-translate-x-0.5 motion-safe:transition-transform shrink-0" />
                <span>All services</span>
              </Link>
              <span className="text-deep-purple/30" aria-hidden="true">
                /
              </span>
              <span className="text-vibrant-purple font-semibold truncate">
                {service.title}
              </span>
            </div>
            <span className="text-xs text-deep-purple/65 font-medium">
              {service.category}
            </span>
          </nav>

          {/* Architectural Dossier Header */}
          <header className="space-y-5 pb-8 sm:pb-10 border-b border-deep-purple/15">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3 min-w-0 flex-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-soft-lavender/60 border border-deep-purple/15 text-xs font-semibold text-deep-purple">
                  <span>{service.category}</span>
                </div>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-sans font-extrabold text-deep-purple leading-[1.08] tracking-tight break-words">
                  {service.title}
                </h1>
              </div>
              <div className="hidden sm:flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white border border-deep-purple/15 shadow-sm">
                {serviceIcon}
              </div>
            </div>

            <p className="text-base sm:text-xl text-deep-purple/80 leading-relaxed font-sans max-w-3xl">
              {service.overview}
            </p>
          </header>

          {/* Main 2-Column Technical Dossier Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Ruled Scope of Field Work */}
            <section className="lg:col-span-7 space-y-6">
              <div className="flex items-center justify-between gap-4 border-b border-deep-purple/15 pb-3">
                <h2 className="text-xl sm:text-2xl font-sans font-bold text-deep-purple">
                  Scope of engineering work
                </h2>
                <span className="font-mono text-xs font-bold text-vibrant-purple">
                  {String(service.highlights.length).padStart(2, "0")} deliverables
                </span>
              </div>

              <ol className="divide-y divide-deep-purple/12 border-b border-deep-purple/12">
                {service.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="py-4 sm:py-5 flex items-start gap-4 sm:gap-5"
                  >
                    <span className="font-mono text-sm font-bold text-vibrant-purple pt-0.5 shrink-0 w-7">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="text-sm sm:text-base text-deep-purple/85 leading-relaxed font-sans min-w-0">
                      {item}
                    </div>
                  </li>
                ))}
              </ol>

              {/* Execution Sequence Summary */}
              <div className="pt-2 space-y-4">
                <h3 className="text-base sm:text-lg font-sans font-bold text-deep-purple">
                  Site execution sequence
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 border-t border-deep-purple/12 pt-4">
                  <div className="space-y-1.5 border-l-2 border-vibrant-purple/60 pl-3.5">
                    <div className="font-mono text-xs font-bold text-vibrant-purple">
                      01
                    </div>
                    <div className="text-sm font-bold text-deep-purple font-sans">
                      Load survey &amp; layout
                    </div>
                    <p className="text-xs text-deep-purple/75 leading-relaxed font-sans">
                      On-site dimensional verification, capacity calculations, and routing drawings.
                    </p>
                  </div>
                  <div className="space-y-1.5 border-l-2 border-deep-purple/25 pl-3.5">
                    <div className="font-mono text-xs font-bold text-deep-purple/70">
                      02
                    </div>
                    <div className="text-sm font-bold text-deep-purple font-sans">
                      Fabrication &amp; rigging
                    </div>
                    <p className="text-xs text-deep-purple/75 leading-relaxed font-sans">
                      Vibration-isolated mounting, brazing, cabling, and clean duct integration.
                    </p>
                  </div>
                  <div className="space-y-1.5 border-l-2 border-deep-purple/25 pl-3.5">
                    <div className="font-mono text-xs font-bold text-deep-purple/70">
                      03
                    </div>
                    <div className="text-sm font-bold text-deep-purple font-sans">
                      Pressure test &amp; handover
                    </div>
                    <p className="text-xs text-deep-purple/75 leading-relaxed font-sans">
                      Leak hold checks, balancing logs, acoustic checks, and OEM warranty sign-off.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Right Column: Technical Compliance & Consultation Desk */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-deep-purple/15 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-card space-y-6">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-deep-purple/10">
                  <h2 className="text-lg sm:text-xl font-sans font-bold text-deep-purple">
                    Technical specification summary
                  </h2>
                  <ClipboardCheck className="h-5 w-5 text-vibrant-purple shrink-0" />
                </div>

                <dl className="divide-y divide-deep-purple/10 text-sm">
                  <div className="py-3 space-y-1">
                    <dt className="text-xs font-semibold text-deep-purple/65 font-sans flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-vibrant-purple shrink-0" />
                      <span>Governing standards</span>
                    </dt>
                    <dd className="font-sans font-bold text-deep-purple leading-snug">
                      {service.standards || "National Building Code (NBC 2016) & ISHRAE"}
                    </dd>
                  </div>

                  <div className="py-3 space-y-1">
                    <dt className="text-xs font-semibold text-deep-purple/65 font-sans">
                      Quality verification protocol
                    </dt>
                    <dd className="font-sans font-medium text-deep-purple/85 leading-snug">
                      Zero-leak nitrogen hold testing, electrical earthing audit, and calibrated airflow balancing
                    </dd>
                  </div>

                  <div className="py-3 space-y-1">
                    <dt className="text-xs font-semibold text-deep-purple/65 font-sans flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-vibrant-purple shrink-0" />
                      <span>Active industrial zones</span>
                    </dt>
                    <dd className="font-sans font-medium text-deep-purple/85 leading-snug">
                      Chhatrapati Sambhajinagar (Aurangabad) — Shendra DMIC, Chikalthana MIDC, Waluj MIDC, Bidkin &amp; Auric Smart City
                    </dd>
                  </div>
                </dl>

                {/* Direct Consultation Triggers */}
                <div className="pt-4 border-t border-deep-purple/12 space-y-3">
                  <p className="text-xs text-deep-purple/75 font-sans leading-relaxed">
                    Share your floor plan or facility load requirement for a site survey and itemized bill of materials.
                  </p>
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
                    <Link
                      href="/#contact"
                      className="theme-btn-primary w-full min-h-[44px] px-5 py-3 text-sm group cursor-pointer"
                    >
                      <span>Request site survey &amp; quote</span>
                      <ArrowUpRight className="h-4 w-4 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:transition-transform shrink-0" />
                    </Link>

                    <a
                      href={`tel:${SITE_CONFIG.phone.replace(/[^0-9+]/g, "")}`}
                      className="theme-btn-outline w-full min-h-[44px] px-5 py-3 text-sm cursor-pointer"
                    >
                      <Phone className="h-4 w-4 text-vibrant-purple shrink-0" />
                      <span>Call {SITE_CONFIG.phone}</span>
                    </a>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Related Engineering Disciplines Strip */}
          {otherServices.length > 0 && (
            <section className="pt-8 sm:pt-10 border-t border-deep-purple/15 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg sm:text-xl font-sans font-bold text-deep-purple">
                  Other engineering disciplines
                </h2>
                <Link
                  href="/#services"
                  className="text-xs sm:text-sm font-semibold text-vibrant-purple hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {otherServices.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/services/${other.slug}`}
                    className="p-4 sm:p-5 bg-white border border-deep-purple/15 rounded-2xl hover:border-vibrant-purple transition-colors flex flex-col justify-between gap-3 group"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="text-xs font-semibold text-vibrant-purple truncate">
                        {other.category}
                      </div>
                      <div className="text-base font-sans font-bold text-deep-purple group-hover:text-vibrant-purple transition-colors break-words">
                        {other.title}
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1 text-xs font-semibold text-deep-purple/75 group-hover:text-vibrant-purple transition-colors">
                      <span>Read scope</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
