import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProductCatalogCard } from "@/components/product-catalog-card";
import { getProductsAction } from "@/actions/products";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Commercial Products | Aeromax Engineering",
  description:
    "Explore high-efficiency commercial HVAC, VRF air conditioning, and cleanroom air handling systems certified for industrial and commercial facilities in Maharashtra.",
};

export const instant = false;

export default async function ProductsPage() {
  const res = await getProductsAction();
  const products = (res.success && res.data ? res.data : []).filter((p) => p.published);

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
                <span>Commercial HVAC &amp; MEP Systems</span>
                <span>•</span>
                <span>Maharashtra</span>
              </div>
              <div className="flex items-center gap-2 text-[#d99a36]">
                <span>Available Products: {products.length}</span>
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
                  Commercial Product Line
                </span>
                <h1 className="text-4xl sm:text-6xl font-serif font-normal">
                  Products built for <br />
                  <em className="text-transparent bg-clip-text bg-gradient-to-r from-[#e5a947] via-[#d99a36] to-[#f4d180] italic">
                    performance &amp; endurance.
                  </em>
                </h1>
              </div>
              <p className="text-sm text-slate-400 max-w-md leading-relaxed font-sans">
                Browse our lineup of commercial VRF systems, cleanroom AHUs, and industrial climate solutions engineered with energy-saving DC inverter tech and certified durability.
              </p>
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product, index) => (
              <ProductCatalogCard key={product.slug} product={product} index={index} />
            ))}
          </div>

          {products.length === 0 && (
            <div className="py-16 text-center text-slate-400">
              <p>No products currently published. Check back soon.</p>
            </div>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
