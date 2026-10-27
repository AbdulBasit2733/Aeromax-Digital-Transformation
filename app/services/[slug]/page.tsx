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
import { Badge } from "@/components/ui/badge";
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
    Cog: <Cog className="h-8 w-8 text-[#d99a36]" />,
    Zap: <Zap className="h-8 w-8 text-[#d99a36]" />,
    Droplets: <Droplets className="h-8 w-8 text-[#d99a36]" />,
    Wind: <Wind className="h-8 w-8 text-[#d99a36]" />,
    Leaf: <Leaf className="h-8 w-8 text-[#d99a36]" />,
    Layers: <Layers className="h-8 w-8 text-[#d99a36]" />,
  };

  const getServiceIcon = () => {
    return iconMap[service.icon] || <Layers className="h-8 w-8 text-[#d99a36]" />;
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#131726] text-white relative">
      {/* Background Pattern */}
      <div
        className="absolute inset-0 opacity-[0.08] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(217, 154, 54, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(217, 154, 54, 0.25) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <PublicHeader />

      <main className="flex-1 pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Breadcrumb Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800 text-[11px] font-mono tracking-widest text-slate-400 uppercase">
            <div className="flex items-center gap-2">
              <Link href="/#services" className="hover:text-[#d99a36] flex items-center gap-1.5 transition-colors">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Services
              </Link>
              <span className="text-slate-600">/</span>
              <span className="text-[#d99a36]">{service.title}</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-slate-400">
              <span className="text-[#d99a36] font-bold">•</span>
              <span>Engineering Service</span>
            </div>
          </div>

          {/* Service Card */}
          <article className="bg-white text-slate-900 rounded-2xl p-8 sm:p-12 shadow-2xl space-y-8 border border-slate-200">
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <Badge variant="amber" className="font-mono text-xs">
                  {service.category}
                </Badge>
                <div className="p-3 rounded-xl bg-[#131726] border border-slate-800">
                  {getServiceIcon()}
                </div>
              </div>

              <h1 className="text-3xl sm:text-5xl font-serif font-normal text-[#1d2339]">
                {service.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-sans">
                {service.overview}
              </p>
            </div>

            {/* Highlights */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#d99a36]" />
                <h2 className="text-lg font-serif text-[#1d2339]">
                  Key Features &amp; Capabilities
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {service.highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-200/80 rounded-xl text-sm text-slate-700 font-sans"
                  >
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Standards */}
            <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-[#d99a36]/30 rounded-xl text-xs text-[#1d2339] font-mono">
              <ShieldCheck className="h-5 w-5 text-[#d99a36] flex-shrink-0" />
              <span>
                Engineering Standards: <strong className="font-semibold">{service.standards}</strong>
              </span>
            </div>

            {/* CTA */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-6 rounded-xl border border-slate-200/80">
              <div>
                <p className="text-sm font-semibold text-[#1d2339]">
                  Need assistance with this service for your facility?
                </p>
                <p className="text-xs text-slate-500 font-sans mt-0.5">
                  Our team can visit your site, assess requirements, and provide a clear quotation.
                </p>
              </div>
              <Link
                href="/#contact"
                className="button button-amber flex items-center gap-2 whitespace-nowrap shadow-md group"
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
