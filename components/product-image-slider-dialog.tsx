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

interface ProductImageSliderDialogProps {
  images: SliderImage[];
  productTitle: string;
  category: string;
  initialIndex?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductImageSliderDialog({
  images,
  productTitle,
  category,
  initialIndex = 0,
  open,
  onOpenChange,
}: ProductImageSliderDialogProps) {
  return (
    <ProductImageSliderDialogInner
      key={`${open}-${initialIndex}`}
      images={images}
      productTitle={productTitle}
      category={category}
      initialIndex={initialIndex}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
}

function ProductImageSliderDialogInner({
  images,
  productTitle,
  category,
  initialIndex = 0,
  open,
  onOpenChange,
}: ProductImageSliderDialogProps) {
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

  const currentImage = images[currentIndex] || images[0];

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl p-4 sm:p-6 outline-none focus:outline-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-700/60 mb-4">
            <div className="space-y-0.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#d99a36]">
                {category}
              </span>
              <DialogPrimitive.Title className="text-lg sm:text-xl font-serif text-white">
                {productTitle}
              </DialogPrimitive.Title>
            </div>

            <div className="flex items-center gap-4">
              <span className="font-mono text-xs text-slate-400">
                {currentIndex + 1} / {images.length}
              </span>
              <DialogPrimitive.Close className="rounded-lg p-2 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                <X className="h-5 w-5" />
                <span className="sr-only">Close gallery</span>
              </DialogPrimitive.Close>
            </div>
          </div>

          {/* Main Photo Viewport */}
          <div className="relative aspect-[16/10] sm:aspect-[16/9] max-h-[65vh] w-full bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
            <Image
              src={currentImage.url}
              alt={`${productTitle} - Photo ${currentIndex + 1}`}
              fill
              sizes="(max-width: 1024px) 100vw, 1200px"
              className="object-contain"
              priority
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white border border-slate-700 backdrop-blur-sm transition-all hover:scale-105 active:scale-95"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white border border-slate-700 backdrop-blur-sm transition-all hover:scale-105 active:scale-95"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Ribbon */}
          {images.length > 1 && (
            <div
              ref={thumbnailStripRef}
              className="flex items-center gap-2 sm:gap-3 mt-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-700"
            >
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={cn(
                    "relative flex-shrink-0 w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden border-2 transition-all",
                    idx === currentIndex
                      ? "border-[#d99a36] scale-105 ring-2 ring-[#d99a36]/30"
                      : "border-slate-800 opacity-60 hover:opacity-100"
                  )}
                  aria-label={`View photo ${idx + 1}`}
                >
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
