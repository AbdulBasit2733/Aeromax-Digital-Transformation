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
    <div className="flex flex-col min-h-screen bg-warm-cream text-deep-purple relative">
      {/* Background Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(33, 13, 53, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.25) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <PublicHeader />

      <main className="flex-1 pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Header Bar */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-deep-purple/10 text-[11px] font-mono tracking-widest text-deep-purple/70 uppercase font-bold">
              <div className="flex items-center gap-2">
                <span className="text-vibrant-purple font-bold">•</span>
                <span>Commercial HVAC &amp; MEP Systems</span>
                <span>•</span>
                <span>Maharashtra</span>
              </div>
              <div className="flex items-center gap-2 text-vibrant-purple font-bold">
                <span>Available Products: {products.length}</span>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-deep-purple/75 hover:text-vibrant-purple transition-colors mb-6 group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Home</span>
            </Link>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-deep-purple/10">
              <div>
                <div className="theme-badge mb-3">
                  Commercial Product Line
                </div>
                <h1 className="text-4xl sm:text-6xl font-sans font-extrabold text-deep-purple">
                  Products built for <br />
                  <span className="text-vibrant-purple">
                    performance &amp; endurance.
                  </span>
                </h1>
              </div>
              <p className="text-sm text-deep-purple/75 max-w-md leading-relaxed font-sans">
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
