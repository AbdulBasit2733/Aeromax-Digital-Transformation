"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, ArrowUpRight, Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProjectImageSliderDialog } from "@/components/project-image-slider-dialog";

interface ProjectCardProps {
  project: {
    slug: string;
    title: string;
    type: string;
    location: string;
    duration: string;
    scope: string;
    image: string;
    images?: Array<{ id: string; url: string; order: number; isPrimary: boolean }>;
  };
  index: number;
}

export function ProjectCatalogCard({ project, index }: ProjectCardProps) {
  const [sliderOpen, setSliderOpen] = useState(false);

  const allImages = project.images && project.images.length > 0
    ? project.images
    : [{ id: "legacy", url: project.image, order: 0, isPrimary: true }];

  const photoCount = allImages.length;

  return (
    <>
      <div className="group bg-[#1d2339] border border-slate-700/80 hover:border-[#d99a36] rounded-xl overflow-hidden transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-xl">
        {/* Image Section — opens slider dialog */}
        <div
          className="relative h-60 w-full overflow-hidden bg-slate-900 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            setSliderOpen(true);
          }}
        >
          <Image
            src={project.image || "/aeromax-hero.png"}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />

          <div className="absolute top-4 left-4 bg-[#131726]/85 backdrop-blur-sm border border-slate-700/80 px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider text-[#d99a36]">
            Project #{index + 1}
          </div>

          <div className="absolute top-4 right-4">
            <Badge variant="amber" className="font-mono text-[10px]">
              {project.type}
            </Badge>
          </div>

          {photoCount > 1 && (
            <div className="absolute bottom-3 right-3 bg-[#131726]/85 backdrop-blur-sm border border-slate-700/80 px-2 py-1 rounded-full text-[10px] font-mono text-[#d99a36] flex items-center gap-1">
              <Camera className="h-3 w-3" />
              <span>{photoCount} Photos</span>
            </div>
          )}
        </div>

        {/* Content Section — navigates to detail page */}
        <Link
          href={`/projects/${project.slug}`}
          className="p-6 flex-1 flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2">
            <h2 className="text-2xl font-serif font-normal text-white group-hover:text-[#d99a36] transition-colors">
              {project.title}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-sans">
              <MapPin className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
              <span>{project.location}</span>
            </div>
          </div>

          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed font-sans">
            {project.scope}
          </p>

          <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
              <Clock className="h-3 w-3 text-[#d99a36]" /> {project.duration}
            </span>
            <span className="inline-flex items-center gap-1 text-[#d99a36] font-mono font-semibold tracking-wider uppercase text-[11px] group-hover:translate-x-0.5 transition-transform">
              <span>View Specs</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
      </div>

      <ProjectImageSliderDialog
        open={sliderOpen}
        onOpenChange={setSliderOpen}
        images={allImages}
        projectTitle={project.title}
        projectType={project.type}
        initialIndex={0}
      />
    </>
  );
}
