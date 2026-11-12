"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SliderImage {
  id: string;
  url: string;
  order: number;
  isPrimary: boolean;
}

interface ProjectImageSliderDialogProps {
  images: SliderImage[];
  projectTitle: string;
  projectType: string;
  initialIndex?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProjectImageSliderDialog({
  images,
  projectTitle,
  projectType,
  initialIndex = 0,
  open,
  onOpenChange,
}: ProjectImageSliderDialogProps) {
  return (
    <ProjectImageSliderDialogInner
      key={`${open}-${initialIndex}`}
      images={images}
      projectTitle={projectTitle}
      projectType={projectType}
      initialIndex={initialIndex}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
}

function ProjectImageSliderDialogInner({
  images,
  projectTitle,
  projectType,
  initialIndex = 0,
  open,
  onOpenChange,
}: ProjectImageSliderDialogProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const touchStartX = useRef<number | null>(null);
  const thumbnailStripRef = useRef<HTMLDivElement>(null);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, goNext, goPrev]);

  useEffect(() => {
    if (!thumbnailStripRef.current) return;
    const activeThumb = thumbnailStripRef.current.children[currentIndex] as HTMLElement | undefined;
    if (activeThumb) {
      activeThumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [currentIndex]);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 50) {
      if (delta < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  }

  if (images.length === 0) return null;

  const sorted = [...images].sort((a, b) => a.order - b.order);
  const current = sorted[currentIndex] ?? sorted[0];
  const total = sorted.length;
  const displayIndex = String(currentIndex + 1).padStart(2, "0");
  const displayTotal = String(total).padStart(2, "0");

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed inset-0 z-50 flex flex-col outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <DialogPrimitive.Title className="sr-only">
            {projectTitle} — Image Gallery
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Viewing image {displayIndex} of {displayTotal} for {projectTitle}
          </DialogPrimitive.Description>

          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-deep-purple/95 backdrop-blur-md border-b border-white/10 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-[10px] font-mono font-bold tracking-wider text-vibrant-purple uppercase hidden sm:inline-block">
                Project Gallery
              </span>
              <span className="hidden sm:inline-block text-white/30">|</span>
              <span className="text-sm font-sans font-bold text-white truncate">{projectTitle}</span>
              <span className="text-[10px] font-mono text-white/70 uppercase tracking-wider hidden md:inline-block">
                {projectType}
              </span>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <span className="text-[11px] font-mono tracking-wider text-white/70 uppercase font-semibold">
                IMAGE {displayIndex} / {displayTotal}
              </span>
              <DialogPrimitive.Close className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer">
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </DialogPrimitive.Close>
            </div>
          </div>

          {/* Main viewport */}
          <div className="flex-1 relative flex items-center justify-center min-h-0 px-2 sm:px-16 py-4">
            {/* Previous */}
            {total > 1 && (
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-2 sm:left-4 z-10 p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            )}

            {/* Image */}
            <div className="relative w-full h-full max-w-5xl mx-auto">
              <Image
                key={current.id}
                src={current.url}
                alt={`${projectTitle} — Image ${displayIndex}`}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 80vw"
                priority
              />
            </div>

            {/* Next */}
            {total > 1 && (
              <button
                type="button"
                onClick={goNext}
                className="absolute right-2 sm:right-4 z-10 p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            )}
          </div>

          {/* Bottom thumbnail strip */}
          {total > 1 && (
            <div className="shrink-0 px-4 sm:px-6 py-3 bg-deep-purple/95 backdrop-blur-md border-t border-white/10">
              <div
                ref={thumbnailStripRef}
                className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar"
              >
                {sorted.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={cn(
                      "relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer",
                      idx === currentIndex
                        ? "border-vibrant-purple ring-2 ring-vibrant-purple/40 opacity-100"
                        : "border-transparent opacity-60 hover:opacity-90"
                    )}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <Image
                      src={img.url}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
