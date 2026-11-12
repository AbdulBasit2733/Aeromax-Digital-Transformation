"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, ArrowUpRight, Camera, Cpu } from "lucide-react";
import { ProductImageSliderDialog } from "@/components/product-image-slider-dialog";

interface ProductCardProps {
  product: {
    slug: string;
    title: string;
    modelNumber?: string;
    category: string;
    brand: string;
    capacity: string;
    warranty: string;
    description: string;
    image: string;
    images?: Array<{ id: string; url: string; order: number; isPrimary: boolean }>;
  };
  index: number;
}

export function ProductCatalogCard({ product, index }: ProductCardProps) {
  const [sliderOpen, setSliderOpen] = useState(false);

  const allImages =
    product.images && product.images.length > 0
      ? product.images
      : [{ id: "legacy", url: product.image, order: 0, isPrimary: true }];

  const photoCount = allImages.length;

  return (
    <>
      <div className="theme-card overflow-hidden transition-all duration-300 flex flex-col group min-w-0 h-full">
        {/* Image Section — opens slider dialog */}
        <div
          className="relative h-52 sm:h-60 w-full overflow-hidden bg-warm-cream cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            setSliderOpen(true);
          }}
        >
          <Image
            src={product.image || "/aeromax-hero.png"}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Top Overlay Badges: Single flex container preventing overlap or overflow */}
          <div className="absolute top-3 sm:top-4 inset-x-3 sm:inset-x-4 flex items-center justify-between gap-2 pointer-events-none z-10">
            <span className="bg-white/95 backdrop-blur-md border border-deep-purple/15 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-deep-purple font-bold shadow-sm shrink-0">
              Product #{index + 1}
            </span>
            {product.brand && (
              <span className="theme-badge !py-1 !px-2.5 font-mono text-[10px] sm:text-[11px] shadow-sm truncate max-w-[55%]">
                {product.brand}
              </span>
            )}
          </div>

          {photoCount > 1 && (
            <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md border border-deep-purple/15 px-2.5 py-1 rounded-full text-[10px] font-mono text-deep-purple font-bold flex items-center gap-1 shadow-sm z-10">
              <Camera className="h-3 w-3 text-vibrant-purple" />
              <span>{photoCount} Photos</span>
            </div>
          )}
        </div>

        {/* Content Section — navigates to detail page */}
        <Link
          href={`/products/${product.slug}`}
          className="p-4 sm:p-5 md:p-6 min-w-0 flex-1 flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-[11px] sm:text-xs font-mono text-vibrant-purple uppercase tracking-wider font-bold truncate block">
                {product.category}
              </span>
              {product.modelNumber && (
                <span className="text-[10px] font-mono text-deep-purple bg-soft-lavender border border-deep-purple/15 px-2 py-0.5 rounded-full font-bold shrink-0">
                  {product.modelNumber}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-sans font-bold text-deep-purple group-hover:text-vibrant-purple transition-colors line-clamp-2 leading-snug break-words">
              {product.title}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-deep-purple/70 font-sans font-medium truncate min-w-0">
              <Cpu className="h-3.5 w-3.5 text-vibrant-purple flex-shrink-0" />
              <span className="truncate">{product.capacity}</span>
            </div>
          </div>

          <p className="text-xs sm:text-[13px] text-deep-purple/75 line-clamp-2 leading-relaxed font-sans break-words">
            {product.description}
          </p>

          <div className="pt-4 border-t border-deep-purple/10 flex items-center justify-between gap-2 text-[11px] font-mono text-deep-purple/80 min-w-0">
            <span className="flex items-center gap-1 text-emerald-700 font-semibold truncate min-w-0">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
              <span className="truncate">{product.warranty}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-deep-purple font-mono font-bold tracking-wider uppercase group-hover:text-vibrant-purple group-hover:translate-x-0.5 transition-all shrink-0">
              <span>View Details</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple shrink-0" />
            </span>
          </div>
        </Link>
      </div>

      <ProductImageSliderDialog
        open={sliderOpen}
        onOpenChange={setSliderOpen}
        images={allImages}
        productTitle={product.title}
        category={product.category}
      />
    </>
  );
}
