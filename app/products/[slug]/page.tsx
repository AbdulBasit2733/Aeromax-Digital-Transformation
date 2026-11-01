import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProductDetailGallery } from "@/components/product-detail-gallery";
import { getProductsAction, getProductBySlugAction } from "@/actions/products";
import { ArrowLeft, ArrowUpRight, CheckCircle2, ShieldCheck, Cpu, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const instant = false;

export async function generateStaticParams() {
  try {
    const res = await getProductsAction();
    if (res.success && res.data) {
      return res.data.map((p) => ({ slug: p.slug }));
    }
  } catch (err) {
    console.error("Error in generateStaticParams for products:", err);
  }
  return [];
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await getProductBySlugAction(slug);

  if (!res.success || !res.data) {
    notFound();
  }

  const product = res.data;

  return (
    <div className="flex flex-col min-h-screen bg-[#131726] text-white relative">
      {/* Background Pattern */}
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
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Breadcrumb Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800 text-[11px] font-mono tracking-widest text-slate-400 uppercase">
            <div className="flex items-center gap-2">
              <Link href="/products" className="hover:text-[#d99a36] flex items-center gap-1.5 transition-colors">
                <ArrowLeft className="h-3.5 w-3.5" /> All Products
              </Link>
              <span className="text-slate-600">/</span>
              <span className="text-[#d99a36]">{product.title}</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-slate-400">
              <span className="text-[#d99a36] font-bold">•</span>
              <span>Product Specifications</span>
            </div>
          </div>

          {/* Product Header Banner */}
          <div className="bg-[#1d2339] border border-slate-700/80 rounded-2xl overflow-hidden shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center p-8 sm:p-12">
              <div className="md:col-span-7 space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="amber" className="font-mono text-xs">
                    {product.brand}
                  </Badge>
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                    {product.category}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-serif font-normal text-white leading-tight">
                  {product.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300 font-sans pt-2">
                  <div className="flex items-center gap-1.5">
                    <Cpu className="h-4 w-4 text-[#d99a36]" />
                    <span>{product.capacity}</span>
                  </div>
                  <span className="text-slate-600">•</span>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span>{product.warranty}</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5">
                <ProductDetailGallery
                  images={
                    product.images && product.images.length > 0
                      ? product.images
                      : [{ id: "cover", url: product.image || "/aeromax-hero.png", order: 0, isPrimary: true }]
                  }
                  productTitle={product.title}
                  category={product.category}
                />
              </div>
            </div>
          </div>

          {/* Product Specifications & Details */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-8 space-y-8">
              {/* Product Overview */}
              <div className="bg-[#1d2339] border border-slate-700/80 rounded-xl p-8 space-y-4 shadow-xl">
                <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-[#d99a36]">
                  <Wrench className="h-4 w-4" />
                  <span>Product Overview &amp; Description</span>
                </div>
                <p className="text-slate-300 leading-relaxed font-sans text-base">
                  {product.description}
                </p>
              </div>

              {/* Key Features & Performance */}
              <div className="bg-[#1d2339] border border-slate-700/80 rounded-xl p-8 space-y-4 shadow-xl">
                <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Key Features &amp; Performance Highlights</span>
                </div>
                <p className="text-slate-300 leading-relaxed font-sans text-base">
                  {product.keyFeatures}
                </p>
              </div>
            </div>

            {/* Sidebar Quick Specs */}
            <div className="md:col-span-4 space-y-6">
              <div className="bg-[#1d2339] border border-slate-700/80 rounded-xl p-6 space-y-4 shadow-xl">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 pb-2 border-b border-slate-700/60">
                  Technical Summary
                </h3>
                <div className="space-y-4 text-xs font-mono">
                  <div>
                    <span className="text-slate-400 block mb-0.5">Brand / Manufacturer</span>
                    <span className="text-white font-semibold">{product.brand}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Category</span>
                    <span className="text-white font-semibold">{product.category}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Rated Capacity</span>
                    <span className="text-[#d99a36] font-semibold">{product.capacity}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Warranty &amp; Support</span>
                    <span className="text-emerald-400 font-semibold">{product.warranty}</span>
                  </div>
                </div>
              </div>

              {/* Inquiry Action Callout */}
              <div className="bg-[#1d2339] border border-[#d99a36]/40 rounded-xl p-6 space-y-4 shadow-xl">
                <h3 className="text-base font-serif text-white">Need This Solution?</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Connect with our MEP engineering desk for customized sizing, pricing, and factory installation support.
                </p>
                <Link
                  href="/#contact"
                  className="button button-amber w-full flex items-center justify-center gap-2 text-xs py-3"
                >
                  <span>Request Product Quote</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
