import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProjectCatalogCard } from "@/components/project-catalog-card";
import { store } from "@/lib/store";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Engineering Projects | Aeromax Engineering",
  description: "Browse completed HVAC, VRF, and mechanical engineering installations executed by Aeromax Engineering.",
};

export default function ProjectsPage() {
  const projects = store.getProjects().filter((p) => p.published);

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
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Header Bar */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-800 text-[10px] font-mono tracking-widest text-slate-500 uppercase">
              <div className="flex items-center gap-2">
                <span className="text-[#d99a36] font-bold">+</span>
                <span>SYS_PORTFOLIO // REG-MH-43N</span>
                <span>•</span>
                <span>SPEC: COMMERCIAL MEP / VRF</span>
              </div>
              <div className="flex items-center gap-2">
                <span>COMMISSIONED SITES: {projects.length}</span>
                <span className="text-[#d99a36] font-bold">+</span>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-slate-400 hover:text-[#d99a36] transition-colors mb-6 group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              <span>Return to Aeromax Home</span>
            </Link>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-800">
              <div>
                <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#d99a36] block mb-2">
                  03 // Commissioned Installations
                </span>
                <h1 className="text-4xl sm:text-6xl font-serif font-normal">
                  Projects that <br />
                  <em className="text-transparent bg-clip-text bg-gradient-to-r from-[#e5a947] via-[#d99a36] to-[#f4d180] italic">
                    perform.
                  </em>
                </h1>
              </div>
              <p className="text-sm text-slate-400 max-w-md leading-relaxed font-sans">
                A technical showcase of commercial HVAC and high-capacity VRF systems executed with precision engineering across Maharashtra&apos;s manufacturing hubs.
              </p>
            </div>
          </div>

          {/* Project Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project, index) => (
              <ProjectCatalogCard key={project.slug} project={project} index={index} />
            ))}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
