"use client";

import { useState } from "react";
import Image from "next/image";
import { Camera, Expand } from "lucide-react";
import { ProjectImageSliderDialog } from "@/components/project-image-slider-dialog";

interface GalleryImage {
  id: string;
  url: string;
  order: number;
  isPrimary: boolean;
}

interface ProjectDetailGalleryProps {
  images: GalleryImage[];
  projectTitle: string;
  projectType: string;
}

export function ProjectDetailGallery({ images, projectTitle, projectType }: ProjectDetailGalleryProps) {
  const [sliderOpen, setSliderOpen] = useState(false);
  const [sliderIndex, setSliderIndex] = useState(0);

  const sorted = [...images].sort((a, b) => a.order - b.order);
  const heroImage = sorted.find((i) => i.isPrimary) ?? sorted[0];
  const hasMultiple = sorted.length > 1;

  function openSlider(index: number) {
    setSliderIndex(index);
    setSliderOpen(true);
  }

  return (
    <>
      <div>
        <div
          className="relative h-64 rounded-xl overflow-hidden shadow-inner border border-slate-700/80 bg-slate-900 cursor-pointer group"
          onClick={() => openSlider(0)}
        >
          <Image
            src={heroImage?.url || "/aeromax-hero.png"}
            alt={projectTitle}
            fill
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
            priority
          />

          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); openSlider(0); }}
              className="absolute bottom-3 right-3 bg-[#131726]/85 backdrop-blur-sm border border-slate-700/80 px-3 py-1.5 rounded-full text-xs font-mono text-[#d99a36] flex items-center gap-1.5 cursor-pointer hover:bg-[#131726] transition-colors"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>+{sorted.length - 1} Photos</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); openSlider(0); }}
            className="absolute top-3 right-3 p-2 rounded-lg bg-[#131726]/85 backdrop-blur-sm border border-slate-700/80 text-slate-300 hover:text-[#d99a36] hover:bg-[#131726] transition-colors"
            aria-label="Open image gallery"
          >
            <Expand className="h-4 w-4" />
          </button>
        </div>

        {hasMultiple && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            {sorted.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => openSlider(idx)}
                className="relative w-16 h-16 rounded-lg overflow-hidden border-2 border-transparent cursor-pointer transition-all shrink-0 hover:border-[#d99a36]/50"
              >
                <Image
                  src={img.url}
                  alt={`${projectTitle} - Image ${idx + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <ProjectImageSliderDialog
        open={sliderOpen}
        onOpenChange={setSliderOpen}
        images={sorted}
        initialIndex={sliderIndex}
        projectTitle={projectTitle}
        projectType={projectType}
      />
    </>
  );
}
