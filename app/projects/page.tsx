import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProjectCatalogCard } from "@/components/project-catalog-card";
import { getProjectsAction } from "@/actions/projects";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Engineering Projects | Aeromax Engineering",
  description:
    "Browse completed HVAC, VRF, and mechanical engineering projects executed by Aeromax Engineering across Maharashtra.",
};

export const instant = false;

export default async function ProjectsPage() {
  const res = await getProjectsAction();
  const projects = (res.success && res.data ? res.data : []).filter((p) => p.published);

  return (
    <div className="flex flex-col min-h-screen bg-[#131726] text-white relative">
      {/* Background Grid Pattern */}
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
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-800 text-[11px] font-mono tracking-widest text-slate-400 uppercase">
              <div className="flex items-center gap-2">
                <span className="text-[#d99a36] font-bold">•</span>
                <span>Commercial HVAC &amp; MEP Projects</span>
                <span>•</span>
                <span>Maharashtra</span>
              </div>
              <div className="flex items-center gap-2 text-[#d99a36]">
                <span>Completed Projects: {projects.length}</span>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-slate-400 hover:text-[#d99a36] transition-colors mb-6 group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Home</span>
            </Link>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-800">
              <div>
                <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#d99a36] block mb-2">
                  Our Project Portfolio
                </span>
                <h1 className="text-4xl sm:text-6xl font-serif font-normal">
                  Projects that <br />
                  <em className="text-transparent bg-clip-text bg-gradient-to-r from-[#e5a947] via-[#d99a36] to-[#f4d180] italic">
                    deliver results.
                  </em>
                </h1>
              </div>
              <p className="text-sm text-slate-400 max-w-md leading-relaxed font-sans">
                A showcase of commercial HVAC and VRF air conditioning systems successfully completed across industrial plants and commercial buildings in Maharashtra.
              </p>
            </div>
          </div>

          {/* Project Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project, index) => (
              <ProjectCatalogCard key={project.slug} project={project} index={index} />
            ))}
          </div>

          {projects.length === 0 && (
            <div className="py-16 text-center text-slate-400">
              <p>No projects currently published. Check back soon.</p>
            </div>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
