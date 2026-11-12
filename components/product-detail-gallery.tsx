"use client";

import { useState } from "react";
import Image from "next/image";
import { Camera, Expand } from "lucide-react";
import { ProductImageSliderDialog } from "@/components/product-image-slider-dialog";

interface GalleryImage {
  id: string;
  url: string;
  order: number;
  isPrimary: boolean;
}

interface ProductDetailGalleryProps {
  images: GalleryImage[];
  productTitle: string;
  category: string;
}

export function ProductDetailGallery({ images, productTitle, category }: ProductDetailGalleryProps) {
  const [sliderOpen, setSliderOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const sorted = [...images].sort((a, b) => a.order - b.order);
  const currentImage = sorted[activeImageIndex] ?? sorted[0];
  const hasMultiple = sorted.length > 1;

  function openSlider(index: number) {
    setActiveImageIndex(index);
    setSliderOpen(true);
  }

  return (
    <div className="w-full space-y-3">
      {/* Main Architectural Viewport (No heavy card container, clean hairline frame with CAD crosshairs) */}
      <div className="relative group">
        {/* Architectural CAD Crosshairs at the 4 corners */}
        <span className="absolute -top-1 -left-1 text-deep-purple/30 font-mono text-[10px] leading-none pointer-events-none z-20 select-none">
          +
        </span>
        <span className="absolute -top-1 -right-1 text-deep-purple/30 font-mono text-[10px] leading-none pointer-events-none z-20 select-none">
          +
        </span>
        <span className="absolute -bottom-1 -left-1 text-deep-purple/30 font-mono text-[10px] leading-none pointer-events-none z-20 select-none">
          +
        </span>
        <span className="absolute -bottom-1 -right-1 text-deep-purple/30 font-mono text-[10px] leading-none pointer-events-none z-20 select-none">
          +
        </span>

        {/* Viewport Frame */}
        <div
          className="relative w-full aspect-[4/3] sm:aspect-[16/11] overflow-hidden border border-deep-purple/15 bg-white rounded-2xl shadow-card cursor-pointer"
          onClick={() => openSlider(activeImageIndex)}
        >
          <Image
            src={currentImage?.url || "/aeromax-hero.png"}
            alt={productTitle}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 filter contrast-[1.03]"
            priority
          />

          {/* Blueprint Grid Blend Overlay */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none mix-blend-overlay"
            style={{
              backgroundImage:
                "linear-gradient(rgba(33, 13, 53, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.3) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          {/* Vignette Gradients */}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-deep-purple/30 to-transparent pointer-events-none" />

          {/* Image Counter & Tag Badge */}
          {hasMultiple && (
            <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md border border-deep-purple/15 px-3 py-1 rounded-full text-[11px] font-mono font-bold text-deep-purple flex items-center gap-1.5 shadow-card select-none">
              <Camera className="h-3.5 w-3.5 text-vibrant-purple" />
              <span>
                {activeImageIndex + 1} / {sorted.length} Photos
              </span>
            </div>
          )}

          {/* Expand Fullscreen Trigger */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openSlider(activeImageIndex);
            }}
            className="absolute top-3 right-3 p-2 bg-white/95 backdrop-blur-md border border-deep-purple/15 rounded-full text-deep-purple hover:text-vibrant-purple hover:border-vibrant-purple transition-colors shadow-card"
            aria-label="Open full screen CAD photo lightbox"
          >
            <Expand className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filmstrip Thumbnails */}
      {hasMultiple && (
        <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-2 scrollbar-none">
          {sorted.map((img, idx) => {
            const isActive = idx === activeImageIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-16 h-14 sm:w-20 sm:h-16 shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? "border-2 border-vibrant-purple opacity-100 shadow-sm"
                    : "border border-deep-purple/15 opacity-60 hover:opacity-100 hover:border-vibrant-purple"
                }`}
                aria-label={`View photo ${idx + 1}`}
              >
                <Image
                  src={img.url}
                  alt={`${productTitle} - Photo ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
                {isActive && (
                  <div className="absolute inset-0 bg-soft-lavender/20 pointer-events-none" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Dialog */}
      <ProductImageSliderDialog
        open={sliderOpen}
        onOpenChange={setSliderOpen}
        images={sorted}
        initialIndex={activeImageIndex}
        productTitle={productTitle}
        category={category}
      />
    </div>
  );
}
