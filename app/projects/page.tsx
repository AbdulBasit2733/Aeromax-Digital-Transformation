import Image from "next/image";
import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { store } from "@/lib/store";
import { ArrowLeft, ArrowUpRight, MapPin, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Engineering Projects | Aeromax Engineering",
  description: "Browse completed HVAC, VRF, and mechanical engineering installations executed by Aeromax Engineering.",
};

export default function ProjectsPage() {
  const projects = store.getProjects().filter((p) => p.published);

  return (
    <div className="flex flex-col min-h-screen bg-[#1d2339] text-white">
      <PublicHeader />

      <main className="flex-1 pt-32 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Header Bar */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-400 hover:text-[#d99a36] transition-colors mb-6"
            >
              <ArrowLeft className="h-4 w-4" /> Return to Aeromax Home
            </Link>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-800">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#d99a36] block mb-2">
                  03 / Selected Portfolio
                </span>
                <h1 className="text-4xl sm:text-6xl font-serif font-normal">
                  Projects that <br />
                  <em className="text-[#d99a36] italic">perform.</em>
                </h1>
              </div>
              <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                A showcase of commercial HVAC and high-capacity VRF systems executed with precision engineering across industrial corridors.
              </p>
            </div>
          </div>

          {/* Project Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project, index) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="group bg-[#252d49] border border-slate-700/80 hover:border-amber-400/80 rounded-xl overflow-hidden transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-lg"
              >
                <div className="relative h-60 w-full overflow-hidden">
                  <Image
                    src={project.image || "/aeromax-hero.png"}
                    alt={project.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <Badge variant="amber" className="font-mono text-[10px]">
                      0{index + 1} / {project.type}
                    </Badge>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-serif font-normal text-white group-hover:text-[#d99a36] transition-colors">
                      {project.title}
                    </h2>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
                      <span>{project.location}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {project.scope}
                  </p>

                  <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-300">
                    <span className="flex items-center gap-1 text-slate-400">
                      <Clock className="h-3 w-3" /> {project.duration}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#d99a36] font-semibold tracking-wider uppercase text-[11px] group-hover:translate-x-0.5 transition-transform">
                      View Specs <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
