import type { Metadata } from "next";
import { HomePageClient } from "@/components/home-page-client";
import { getHeroSlidesAction } from "@/actions/hero";
import { getServicesAction } from "@/actions/services";
import { getProductsAction } from "@/actions/products";
import { SITE_CONFIG } from "@/lib/site-config";
import {
  SEO_KEYWORDS,
  buildHomeJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

export const instant = false;

export const metadata: Metadata = {
  title: {
    absolute:
      "Aeromax Engineering | MEP Consultants in Chhatrapati Sambhajinagar (Aurangabad) & Turnkey HVAC Contractors",
  },
  description:
    "Looking for top MEP consultants near you? Aeromax Engineering delivers certified MEP consulting, commercial VRF/VRV HVAC, pharma cleanroom AHUs, mechanical piping, HT/LT electrical, and industrial plumbing in Chhatrapati Sambhajinagar (Aurangabad), Shendra DMIC, Waluj MIDC, Chikalthana MIDC, Auric Smart City & Maharashtra.",
  keywords: SEO_KEYWORDS,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title:
      "Aeromax Engineering | MEP Consultants & Turnkey HVAC in Chhatrapati Sambhajinagar (Aurangabad)",
    description:
      "Certified MEP engineering consultants & turnkey HVAC, VRF/VRV, cleanroom AHU, electrical, and plumbing contractors serving Chhatrapati Sambhajinagar (Aurangabad), Shendra DMIC, Waluj MIDC, Chikalthana MIDC & Auric City.",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.company,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/aeromax-hero.png",
        width: 1200,
        height: 630,
        alt: "Aeromax Engineering — MEP Consultants & Industrial HVAC Contractors in Chhatrapati Sambhajinagar (Aurangabad)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Aeromax Engineering | MEP Consultants in Chhatrapati Sambhajinagar (Aurangabad)",
    description:
      "Turnkey MEP consulting, commercial VRF/VRV HVAC, cleanroom AHUs, electrical panels & industrial plumbing across Chhatrapati Sambhajinagar (Aurangabad) & Maharashtra.",
    images: ["/aeromax-hero.png"],
  },
};

export default async function Home() {
  const [heroRes, servicesRes, productsRes] = await Promise.all([
    getHeroSlidesAction(),
    getServicesAction(),
    getProductsAction(),
  ]);

  const publishedHeroSlides =
    heroRes.success && heroRes.data
      ? heroRes.data
          .filter((s) => s.published)
          .sort((a, b) => a.sortOrder - b.sortOrder)
      : [];

  const publishedServicesRaw =
    servicesRes.success && servicesRes.data
      ? servicesRes.data
          .filter((s) => s.published)
          .sort((a, b) => a.sortOrder - b.sortOrder)
      : [];

  const formattedServices = publishedServicesRaw.map((s, idx) => ({
    number: String(idx + 1).padStart(2, "0"),
    slug: s.slug,
    title: s.title,
    text: s.overview,
  }));

  const publishedProducts =
    productsRes.success && productsRes.data
      ? productsRes.data.filter((p) => p.published)
      : [];

  const homeJsonLd = buildHomeJsonLd(publishedServicesRaw);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(homeJsonLd),
        }}
      />
      <HomePageClient
        initialHeroSlides={publishedHeroSlides}
        initialServices={formattedServices}
        initialProducts={publishedProducts}
      />
    </>
  );
}
