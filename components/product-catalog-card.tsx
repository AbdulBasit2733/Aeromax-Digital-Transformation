"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, ArrowUpRight, Camera, Cpu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
            src={product.image || "/aeromax-hero.png"}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />

          <div className="absolute top-4 left-4 bg-[#131726]/85 backdrop-blur-sm border border-slate-700/80 px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider text-[#d99a36]">
            Product #{index + 1}
          </div>

          <div className="absolute top-4 right-4">
            <Badge variant="amber" className="font-mono text-[10px]">
              {product.brand}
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
          href={`/products/${product.slug}`}
          className="p-6 flex-1 flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-[#d99a36] uppercase tracking-wider">
                {product.category}
              </span>
              {product.modelNumber && (
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-1.5 py-0.5 rounded">
                  {product.modelNumber}
                </span>
              )}
            </div>
            <h2 className="text-2xl font-serif font-normal text-white group-hover:text-[#d99a36] transition-colors">
              {product.title}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-sans">
              <Cpu className="h-3.5 w-3.5 text-[#d99a36] flex-shrink-0" />
              <span>{product.capacity}</span>
            </div>
          </div>

          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed font-sans">
            {product.description}
          </p>

          <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> {product.warranty}
            </span>
            <span className="inline-flex items-center gap-1 text-[#d99a36] font-mono font-semibold tracking-wider uppercase text-[11px] group-hover:translate-x-0.5 transition-transform">
              <span>View Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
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
