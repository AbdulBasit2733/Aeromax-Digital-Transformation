import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProductCatalogCard } from "@/components/product-catalog-card";
import { getProductsAction } from "@/actions/products";
import { SITE_CONFIG } from "@/lib/site-config";
import {
  SEO_KEYWORDS,
  buildProductsCatalogJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title:
    "Commercial HVAC, VRF & Cleanroom MEP Systems in Chhatrapati Sambhajinagar (Aurangabad)",
  description:
    "Explore commercial HVAC, Midea/Blue Star/Carrier VRF air conditioning, and pharma cleanroom AHU systems supplied and commissioned by Aeromax MEP Consultants across Chhatrapati Sambhajinagar (Aurangabad), Shendra DMIC, Waluj MIDC & Chikalthana MIDC.",
  keywords: [
    "commercial VRF systems Aurangabad",
    "HVAC equipment Chhatrapati Sambhajinagar",
    "cleanroom AHU contractors Maharashtra",
    "Midea VRF dealer Aurangabad",
    "Blue Star VRF contractor",
    "Carrier cleanroom HVAC",
    ...SEO_KEYWORDS,
  ],
  alternates: {
    canonical: "/products",
  },
  openGraph: {
    title:
      "Commercial HVAC, VRF & Cleanroom MEP Systems | Aeromax Engineering",
    description:
      "Turnkey commercial VRF/VRV air conditioning, cleanroom AHUs, and industrial MEP equipment across Chhatrapati Sambhajinagar (Aurangabad) & Maharashtra.",
    url: `${SITE_CONFIG.url}/products`,
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/aeromax-hero.png",
        width: 1200,
        height: 630,
        alt: "Aeromax Commercial HVAC & VRF Equipment Catalog",
      },
    ],
  },
};

export const instant = false;

export default async function ProductsPage() {
  const res = await getProductsAction();
  const products = (res.success && res.data ? res.data : []).filter((p) => p.published);
  const catalogJsonLd = buildProductsCatalogJsonLd(products);

  return (
    <div className="flex flex-col min-h-screen bg-warm-cream text-deep-purple relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(catalogJsonLd),
        }}
      />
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

      <main className="flex-1 pt-24 sm:pt-32 pb-24 px-4 sm:px-6 lg:px-10 relative z-10">
        <div className="max-w-[1440px] w-full mx-auto space-y-10 sm:space-y-12">
          {/* Header Bar */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-deep-purple/10 text-xs sm:text-sm text-deep-purple/75 font-sans">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 font-semibold text-deep-purple hover:text-vibrant-purple transition-colors group"
                >
                  <ArrowLeft className="h-4 w-4 text-vibrant-purple motion-safe:group-hover:-translate-x-1 motion-safe:transition-transform" />
                  <span>Back to home</span>
                </Link>
                <span className="text-deep-purple/30" aria-hidden="true">
                  /
                </span>
                <span>Commercial HVAC &amp; MEP systems</span>
              </div>
              <div className="text-vibrant-purple font-semibold">
                {products.length} {products.length === 1 ? "product" : "products"}
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-deep-purple/10">
              <div>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-sans font-extrabold text-deep-purple leading-tight">
                  Products built for <br />
                  <span className="text-vibrant-purple">
                    performance &amp; endurance.
                  </span>
                </h1>
              </div>
              <p className="text-sm sm:text-base text-deep-purple/75 max-w-md leading-relaxed font-sans">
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
