import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Cog,
  Droplets,
  Wind,
  Leaf,
  Layers,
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

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await getServiceBySlugAction(slug);

  if (!res.success || !res.data) {
    notFound();
  }

  const service = res.data;

  const iconMap: Record<string, React.ReactNode> = {
    Cog: <Cog className="h-8 w-8 text-vibrant-purple" />,
    Zap: <Zap className="h-8 w-8 text-vibrant-purple" />,
    Droplets: <Droplets className="h-8 w-8 text-vibrant-purple" />,
    Wind: <Wind className="h-8 w-8 text-vibrant-purple" />,
    Leaf: <Leaf className="h-8 w-8 text-vibrant-purple" />,
    Layers: <Layers className="h-8 w-8 text-vibrant-purple" />,
  };

  const getServiceIcon = () => {
    return iconMap[service.icon] || <Layers className="h-8 w-8 text-vibrant-purple" />;
  };

  return (
    <div className="flex flex-col min-h-screen bg-warm-cream text-deep-purple relative">
      {/* Background Pattern */}
      <div
        className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(33, 13, 53, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.25) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <PublicHeader />

      <main className="flex-1 pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Breadcrumb Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-deep-purple/10 text-[11px] font-mono tracking-widest text-deep-purple/70 uppercase font-bold">
            <div className="flex items-center gap-2">
              <Link href="/#services" className="hover:text-vibrant-purple flex items-center gap-1.5 transition-colors">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Services
              </Link>
              <span className="text-deep-purple/30">/</span>
              <span className="text-vibrant-purple">{service.title}</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-deep-purple/70">
              <span className="text-vibrant-purple font-bold">•</span>
              <span>Engineering Service</span>
            </div>
          </div>

          {/* Service Card */}
          <article className="theme-card p-8 sm:p-12 shadow-card space-y-8 bg-white">
            <div className="space-y-4 pb-6 border-b border-deep-purple/10">
              <div className="flex items-center justify-between">
                <span className="theme-badge font-mono text-xs shadow-sm">
                  {service.category}
                </span>
                <div className="p-3 rounded-2xl bg-warm-cream border border-deep-purple/15 text-deep-purple shadow-sm">
                  {getServiceIcon()}
                </div>
              </div>

              <h1 className="text-3xl sm:text-5xl font-sans font-bold text-deep-purple">
                {service.title}
              </h1>

              <p className="text-base sm:text-lg text-deep-purple/80 leading-relaxed font-sans">
                {service.overview}
              </p>
            </div>

            {/* Highlights */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-vibrant-purple" />
                <h2 className="text-lg font-sans font-bold text-deep-purple">
                  Key Features &amp; Capabilities
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {service.highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 bg-warm-cream/50 border border-deep-purple/15 rounded-2xl text-sm text-deep-purple font-sans"
                  >
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Standards */}
            <div className="flex items-center gap-3 p-4 bg-soft-lavender/35 border border-deep-purple/15 rounded-2xl text-xs text-deep-purple font-mono font-medium">
              <ShieldCheck className="h-5 w-5 text-vibrant-purple flex-shrink-0" />
              <span>
                Engineering Standards: <strong className="font-bold text-deep-purple">{service.standards}</strong>
              </span>
            </div>

            {/* CTA */}
            <div className="pt-6 border-t border-deep-purple/10 flex flex-col sm:flex-row items-center justify-between gap-4 bg-warm-cream/60 p-6 rounded-2xl border border-deep-purple/15">
              <div>
                <p className="text-sm font-bold text-deep-purple">
                  Need assistance with this service for your facility?
                </p>
                <p className="text-xs text-deep-purple/70 font-sans mt-0.5">
                  Our team can visit your site, assess requirements, and provide a clear quotation.
                </p>
              </div>
              <Link
                href="/#contact"
                className="theme-btn-primary flex items-center gap-2 whitespace-nowrap shadow-pill px-6 py-3 text-xs uppercase tracking-wider cursor-pointer"
              >
                <span>Request a Quote</span>
                <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </article>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
