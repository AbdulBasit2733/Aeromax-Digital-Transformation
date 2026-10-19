import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { store } from "@/lib/store";
import { ArrowLeft, ArrowUpRight, CheckCircle2, MapPin, Calendar, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export async function generateStaticParams() {
  return [
    { slug: "abs-airtech" },
    { slug: "nathfoil-project" },
    { slug: "warren-remedies-pvt-ltd" },
  ];
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = store.getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#131726] text-white relative">
      {/* Blueprint CAD Grid Overlay */}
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
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Breadcrumb Navigation & Top Telemetry */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800 text-[10px] font-mono tracking-widest text-slate-400 uppercase">
            <div className="flex items-center gap-2">
              <Link href="/projects" className="hover:text-[#d99a36] flex items-center gap-1.5 transition-colors">
                <ArrowLeft className="h-3.5 w-3.5" /> All Projects
              </Link>
              <span className="text-slate-600">/</span>
              <span className="text-[#d99a36]">{project.title}</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-slate-500">
              <span className="text-[#d99a36] font-bold">+</span>
              <span>SYS_DWG // {slug.toUpperCase()}</span>
            </div>
          </div>

          {/* Project Header Banner */}
          <div className="bg-[#1d2339] border border-slate-700/80 rounded-2xl overflow-hidden shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center p-8 sm:p-12">
              <div className="md:col-span-7 space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="amber" className="font-mono text-xs">
                    {project.type}
                  </Badge>
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                    Commercial Commissioning
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-serif font-normal text-white leading-tight">
                  {project.title}
                </h1>

                <div className="flex items-center gap-2 text-sm text-slate-300 font-sans">
                  <MapPin className="h-4 w-4 text-[#d99a36]" />
                  <span>{project.location}</span>
                </div>
              </div>

              <div className="md:col-span-5 relative h-64 rounded-xl overflow-hidden shadow-inner border border-slate-700/80 bg-slate-900">
                <Image
                  src={project.image || "/aeromax-hero.png"}
                  alt={project.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </div>

            {/* Project Specifications Body */}
            <div className="bg-white text-slate-900 p-8 sm:p-12 border-t border-slate-700">
              <div className="space-y-8">
                <div>
                  <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#d99a36] block mb-2">
                    Executive Engineering Summary
                  </span>
                  <p className="text-lg text-slate-800 leading-relaxed font-sans">
                    Aeromax Engineering executed the complete engineering, procurement, installation, and commissioning of the {project.type} at {project.title}, located in {project.location}.
                  </p>
                </div>

                {/* Facts Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-slate-200">
                  <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      <Wrench className="h-4 w-4 text-[#d99a36]" /> Scope of Work
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed font-sans">
                      {project.scope}
                    </p>
                  </div>

                  <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      <Calendar className="h-4 w-4 text-[#d99a36]" /> Turnaround &amp; Timeline
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed font-sans">
                      Completed within {project.duration} with zero operational downtime to facility schedules.
                    </p>
                  </div>

                  <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      <MapPin className="h-4 w-4 text-[#d99a36]" /> Site Location
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed font-sans">
                      {project.location}
                    </p>
                  </div>

                  <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Operational Outcome
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed font-sans">
                      {project.outcome}
                    </p>
                  </div>
                </div>

                {/* CTA Box */}
                <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-6 rounded-xl border border-slate-200/80">
                  <div>
                    <h3 className="text-lg font-serif text-[#1d2339]">
                      Require a similar HVAC or MEP installation?
                    </h3>
                    <p className="text-xs text-slate-500 font-sans mt-0.5">
                      Consult directly with our mechanical and thermal design engineers.
                    </p>
                  </div>
                  <Link
                    href="/#contact"
                    className="button button-amber flex items-center gap-2 whitespace-nowrap shadow-md group"
                  >
                    <span>Start a Project Conversation</span>
                    <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
