import { SITE_CONFIG } from "@/lib/site-config";
import type { ProductItem, ServiceItem } from "@/lib/store";

/**
 * Comprehensive SEO keyword taxonomy covering commercial MEP consulting,
 * "near me" intent, dual-city naming (Chhatrapati Sambhajinagar & Aurangabad +
 * common phonetic search variants), industrial MIDC/DMIC zones, and HVAC/VRF/Cleanroom/Electrical/Plumbing engineering.
 */
export const SEO_KEYWORD_CLUSTERS = {
  coreMep: [
    "MEP consultants",
    "MEP consultant near me",
    "MEP consultants near me",
    "MEP engineering consultants",
    "MEP consulting firm",
    "turnkey MEP contractors",
    "MEP design and build consultants",
    "mechanical electrical plumbing consultants",
    "industrial MEP consultants",
    "commercial MEP consultants",
    "MEP project management consultants",
    "MEP coordination and CAD design",
    "BIM MEP engineering services",
    "MEP audit and commissioning",
    "ISHRAE and NBC compliant MEP consultants",
    "MEP tender and BOQ consultants",
  ],
  localChhatrapatiSambhajinagar: [
    "MEP consultant in Chhatrapati Sambhajinagar",
    "MEP consultants in Chhatrapati Sambhajinagar",
    "best MEP consultant in Chhatrapati Sambhajinagar",
    "top MEP engineering company in Chhatrapati Sambhajinagar",
    "MEP contractors in Chhatrapati Sambhajinagar",
    "HVAC consultants in Chhatrapati Sambhajinagar",
    "HVAC contractors in Chhatrapati Sambhajinagar",
    "MEP consultant in Sambhajinagar",
    "MEP consultants Sambhajinagar",
    "MEP consultant in Chatrapati Sambhajinagar",
    "MEP consultant Chatrapati",
    "electrical and plumbing consultants in Chhatrapati Sambhajinagar",
  ],
  localAurangabad: [
    "MEP consultant in Aurangabad",
    "MEP consultants in Aurangabad",
    "best MEP consultant in Aurangabad",
    "top MEP contractors in Aurangabad",
    "MEP engineering services in Aurangabad",
    "HVAC consultants in Aurangabad",
    "HVAC contractors in Aurangabad",
    "commercial HVAC installation Aurangabad",
    "VRF AC dealers and contractors in Aurangabad",
    "industrial MEP company in Aurangabad Maharashtra",
    "MEP consultant Aurangabad MIDC",
  ],
  industrialCorridors: [
    "MEP consultants in Shendra MIDC",
    "MEP contractors Shendra DMIC",
    "MEP consultants Auric Smart City",
    "MEP contractors in Auric City",
    "MEP consultants in Waluj MIDC",
    "HVAC contractors Waluj MIDC Aurangabad",
    "MEP consultants in Chikalthana MIDC",
    "MEP contractors Chikalthana MIDC",
    "MEP consultants in Bidkin DMIC",
    "MEP consultants Paithan MIDC",
    "MEP consultants in Jalna MIDC",
    "MEP consultants in Marathwada",
    "MEP consultants in Maharashtra",
    "industrial MEP contractors Pune and Nashik corridor",
  ],
  hvacAndCleanroom: [
    "commercial HVAC consultants",
    "industrial HVAC contractors near me",
    "VRF system installation",
    "VRV central air conditioning contractors",
    "Midea VRF system contractor",
    "Blue Star VRF dealer and installer",
    "Carrier cleanroom AHU contractor",
    "Daikin VRV commercial installation",
    "pharma cleanroom HVAC consultants",
    "ISO cleanroom air handling unit AHU design",
    "turnkey modular operation theater MOT contractors",
    "cleanroom PUF sandwich panel work",
    "cleanroom fan filter unit FFU HEPA H13 H14",
    "terminal HEPA filter housing",
    "factory fabricated GI rectangular ducting",
    "air cooled and water cooled chiller plant contractors",
    "HVAC cooling load calculation services",
    "comprehensive HVAC and MEP AMC annual maintenance",
  ],
  electricalPlumbingGreen: [
    "industrial electrical consultants",
    "HT LT electrical panel contractors",
    "smart AHU electrical control panel",
    "factory power distribution and earthing consultants",
    "industrial plumbing and firefighting consultants",
    "hydro-pneumatic water system contractors",
    "STP ETP piping engineering",
    "self-leveling pharma grade industrial epoxy flooring",
    "IGBC green building MEP consultants",
    "industrial energy audit and HVAC retrofit",
    "Aeromax Engineering",
    "Aeromax Engineering Solutions",
  ],
} as const;

export const SEO_KEYWORDS: string[] = [
  ...SEO_KEYWORD_CLUSTERS.coreMep,
  ...SEO_KEYWORD_CLUSTERS.localChhatrapatiSambhajinagar,
  ...SEO_KEYWORD_CLUSTERS.localAurangabad,
  ...SEO_KEYWORD_CLUSTERS.industrialCorridors,
  ...SEO_KEYWORD_CLUSTERS.hvacAndCleanroom,
  ...SEO_KEYWORD_CLUSTERS.electricalPlumbingGreen,
];

export interface ServiceCorridorItem {
  zone: string;
  region: string;
  focus: string;
}

export const SERVICE_CORRIDORS: ServiceCorridorItem[] = [
  {
    zone: "Shendra DMIC & Auric Smart City",
    region: "Chhatrapati Sambhajinagar (Aurangabad)",
    focus: "Greenfield manufacturing plants, pharma cleanrooms, central VRF & HT/LT MEP packages",
  },
  {
    zone: "Waluj MIDC Industrial Area",
    region: "Chhatrapati Sambhajinagar (Aurangabad)",
    focus: "Automotive & heavy engineering ventilation, chiller piping, process utilities & electrical panels",
  },
  {
    zone: "Chikalthana MIDC & Commercial Hub",
    region: "Chhatrapati Sambhajinagar (Aurangabad)",
    focus: "Corporate IT parks, hospitals, commercial complexes, multi-split inverter & VRF/VRV HVAC",
  },
  {
    zone: "Bidkin DMIC & Paithan MIDC",
    region: "Delhi-Mumbai Industrial Corridor",
    focus: "Large-scale industrial mechanical piping, AHU filtration, hydro-pneumatic plumbing & earthing grids",
  },
  {
    zone: "Jalna, Nashik & Pune Corridors",
    region: "Maharashtra Industrial Belt",
    focus: "Turnkey MEP consulting, BOQ tendering, Carrier E20-II heat-load audits & factory commissioning",
  },
];

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export const SEO_FAQS: SeoFaqItem[] = [
  {
    question:
      "Who are the leading MEP consultants in Chhatrapati Sambhajinagar (Aurangabad)?",
    answer:
      "Aeromax Engineering Solutions is a specialized turnkey MEP consulting and contracting firm serving Chhatrapati Sambhajinagar (Aurangabad), Shendra DMIC, Auric Smart City, Waluj MIDC, Chikalthana MIDC, and Bidkin DMIC. We deliver NBC 2016 and ISHRAE-compliant mechanical, electrical, plumbing, commercial VRF/VRV HVAC, and pharma cleanroom AHU engineering.",
  },
  {
    question:
      "What services do your MEP consultants provide for industrial and commercial projects?",
    answer:
      "Our end-to-end MEP engineering scope covers Carrier E20-II thermal heat-load modeling, CAD piping and ductwork design, BOQ and tender preparation, commercial VRF/VRV and chiller plant installation, pharma cleanroom AHU integration, HT/LT electrical panels and earthing networks, industrial plumbing/STP-ETP piping, 450 PSI nitrogen leak testing, and manufacturer-backed commissioning.",
  },
  {
    question:
      "Do you offer on-site MEP & HVAC consultation near me across MIDC industrial estates?",
    answer:
      "Yes. Our senior MEP engineers conduct rapid on-site load surveys, dimensional audits, and energy retrofits across Chhatrapati Sambhajinagar (Aurangabad), Waluj MIDC, Chikalthana MIDC, Shendra DMIC, Auric City, Bidkin DMIC, Paithan MIDC, Jalna MIDC, Nashik, and Pune industrial corridors, responding to all technical RFQs within 24 hours.",
  },
  {
    question:
      "Which commercial HVAC and VRF brands does Aeromax Engineering design and commission?",
    answer:
      "We engineer, supply, and commission heavy-duty commercial VRF/VRV systems, chiller plants, ductable splits, and cleanroom Air Handling Units (AHUs) across leading OEM platforms including Midea, Blue Star, Carrier, and Daikin — complete with anti-vibration mounting, BMS automation, and zero-leak nitrogen pressure certification.",
  },
  {
    question:
      "Are Aeromax Engineering MEP designs compliant with NBC, ISHRAE, and industrial safety codes?",
    answer:
      "Every mechanical, electrical, plumbing, and HVAC system we design adheres strictly to the National Building Code of India (NBC 2016), ISHRAE & ASHRAE thermal ventilation standards, BIS/IS electrical safety norms, Uniform Plumbing Code (UPC-I), and IGBC green building energy-efficiency guidelines.",
  },
];

/**
 * Safely serializes JSON-LD payloads, escaping `<` to prevent script-tag injection per Next.js 16 guidance.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function toAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return `${SITE_CONFIG.url}/aeromax-hero.png`;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  return `${SITE_CONFIG.url}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

export function buildHomeJsonLd(services: ServiceItem[]) {
  const businessId = `${SITE_CONFIG.url}/#organization`;
  const websiteId = `${SITE_CONFIG.url}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["HVACBusiness", "ProfessionalService", "GeneralContractor"],
        "@id": businessId,
        name: SITE_CONFIG.company,
        alternateName: [
          SITE_CONFIG.shortName,
          "Aeromax MEP Consultants",
          "Aeromax MEP & HVAC Consultants Chhatrapati Sambhajinagar",
          "Aeromax MEP Consultants Aurangabad",
        ],
        url: SITE_CONFIG.url,
        logo: `${SITE_CONFIG.url}/logo_2.webp`,
        image: [
          `${SITE_CONFIG.url}/aeromax-hero.png`,
          `${SITE_CONFIG.url}/project-nathfoil.jpg`,
          `${SITE_CONFIG.url}/project-warren.jpg`,
        ],
        description:
          "Certified MEP consultants and turnkey HVAC, VRF/VRV, cleanroom AHU, mechanical, electrical, and industrial plumbing engineering contractors in Chhatrapati Sambhajinagar (Aurangabad), Shendra DMIC, Waluj MIDC, Chikalthana MIDC, Auric City, and Maharashtra.",
        telephone: SITE_CONFIG.phone,
        email: SITE_CONFIG.email,
        priceRange: "$$$",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Shendra DMIC & Chikalthana MIDC",
          addressLocality: "Chhatrapati Sambhajinagar (Aurangabad)",
          addressRegion: SITE_CONFIG.state,
          postalCode: SITE_CONFIG.postalCode,
          addressCountry: SITE_CONFIG.country,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: SITE_CONFIG.geo.latitude,
          longitude: SITE_CONFIG.geo.longitude,
        },
        areaServed: SITE_CONFIG.serviceAreas.map((area) => ({
          "@type": "Place",
          name: area,
        })),
        knowsAbout: [
          "MEP Consulting",
          "Mechanical Electrical and Plumbing Engineering",
          "Commercial HVAC & VRF/VRV Air Conditioning",
          "Pharmaceutical Cleanroom AHU Design",
          "Industrial Chiller Plants & Ducting",
          "HT/LT Electrical Infrastructure",
          "Industrial Plumbing & Hydro-Pneumatic Systems",
          "Green Building & Energy Retrofits",
        ],
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ],
            opens: "09:00",
            closes: "19:00",
          },
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: SITE_CONFIG.phone,
            email: SITE_CONFIG.email,
            contactType: "sales and technical engineering consultation",
            areaServed: "IN-MH",
            availableLanguage: ["English", "Hindi", "Marathi"],
          },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "MEP Consulting & Turnkey Engineering Services",
          itemListElement: services.map((s) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: s.title,
              description: s.overview,
              url: `${SITE_CONFIG.url}/services/${s.slug}`,
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_CONFIG.url,
        name: `${SITE_CONFIG.shortName} — MEP & HVAC Consultants`,
        publisher: {
          "@id": businessId,
        },
        inLanguage: "en-IN",
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_CONFIG.url}/#faq`,
        mainEntity: SEO_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function buildServiceJsonLd(service: ServiceItem) {
  const pageUrl = `${SITE_CONFIG.url}/services/${service.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: `${service.title} — MEP Consulting & Turnkey Execution`,
        serviceType: service.category,
        description: service.overview,
        url: pageUrl,
        provider: {
          "@type": "ProfessionalService",
          name: SITE_CONFIG.company,
          telephone: SITE_CONFIG.phone,
          email: SITE_CONFIG.email,
          url: SITE_CONFIG.url,
          address: {
            "@type": "PostalAddress",
            streetAddress: "Shendra DMIC & Chikalthana MIDC",
            addressLocality: "Chhatrapati Sambhajinagar (Aurangabad)",
            addressRegion: SITE_CONFIG.state,
            postalCode: SITE_CONFIG.postalCode,
            addressCountry: SITE_CONFIG.country,
          },
        },
        areaServed: SITE_CONFIG.serviceAreas.map((area) => ({
          "@type": "Place",
          name: area,
        })),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${service.title} Deliverables`,
          itemListElement: service.highlights.map((item) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: item,
            },
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_CONFIG.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "MEP & HVAC Services",
            item: `${SITE_CONFIG.url}/#services`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: service.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

export function buildProductsCatalogJsonLd(products: ProductItem[]) {
  const pageUrl = `${SITE_CONFIG.url}/products`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        name: "Commercial HVAC, VRF & Cleanroom MEP Systems Catalog",
        url: pageUrl,
        description:
          "Commercial VRF/VRV air conditioning, pharma cleanroom AHUs, and industrial HVAC equipment supplied and commissioned by Aeromax Engineering in Chhatrapati Sambhajinagar (Aurangabad) and Maharashtra.",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: products.map((product, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${SITE_CONFIG.url}/products/${product.slug}`,
            name: product.title,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_CONFIG.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Commercial HVAC & MEP Products",
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

export function buildProductJsonLd(product: ProductItem) {
  const pageUrl = `${SITE_CONFIG.url}/products/${product.slug}`;
  const imageUrls =
    product.images && product.images.length > 0
      ? product.images.map((img) => toAbsoluteUrl(img.url))
      : [toAbsoluteUrl(product.image)];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${pageUrl}#product`,
        name: product.title,
        description: product.description,
        image: imageUrls,
        sku: product.modelNumber || product.slug,
        mpn: product.modelNumber || undefined,
        category: product.category,
        brand: {
          "@type": "Brand",
          name: product.brand,
        },
        additionalProperty: [
          {
            "@type": "PropertyValue",
            name: "Rated Capacity",
            value: product.capacity,
          },
          {
            "@type": "PropertyValue",
            name: "Warranty Coverage",
            value: product.warranty,
          },
        ],
        offers: {
          "@type": "Offer",
          url: pageUrl,
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          seller: {
            "@type": "Organization",
            name: SITE_CONFIG.company,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_CONFIG.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Commercial HVAC & MEP Products",
            item: `${SITE_CONFIG.url}/products`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}
