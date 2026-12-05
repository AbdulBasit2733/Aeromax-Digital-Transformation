import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { FeedbackProvider } from "@/context/feedback-context";
import { GlobalFeedbackDialog } from "@/components/global-feedback-dialog";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { SITE_CONFIG } from "@/lib/site-config";
import { SEO_KEYWORDS } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default:
      "Aeromax Engineering | MEP Consultants & HVAC Contractors in Chhatrapati Sambhajinagar (Aurangabad)",
    template: "%s | Aeromax Engineering — MEP & HVAC Consultants",
  },
  description:
    "Top MEP consultants and turnkey HVAC, VRF/VRV, pharma cleanroom AHU, mechanical, electrical, and industrial plumbing contractors in Chhatrapati Sambhajinagar (Aurangabad), Shendra DMIC, Waluj MIDC, Chikalthana MIDC, Auric City, and Maharashtra.",
  keywords: SEO_KEYWORDS,
  applicationName: SITE_CONFIG.company,
  authors: [{ name: SITE_CONFIG.company, url: SITE_CONFIG.url }],
  creator: SITE_CONFIG.company,
  publisher: SITE_CONFIG.company,
  category: "MEP Engineering & Commercial HVAC Consulting",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.company,
    title:
      "Aeromax Engineering | MEP Consultants & Turnkey HVAC in Chhatrapati Sambhajinagar (Aurangabad)",
    description:
      "NBC & ISHRAE compliant MEP engineering consultants, commercial VRF/VRV air conditioning, cleanroom AHUs, electrical panels, and industrial piping across Chhatrapati Sambhajinagar (Aurangabad) & Maharashtra.",
    images: [
      {
        url: "/aeromax-hero.png",
        width: 1200,
        height: 630,
        alt: "Aeromax Engineering — Industrial MEP & Commercial HVAC Consultants in Chhatrapati Sambhajinagar (Aurangabad)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Aeromax Engineering | MEP Consultants in Chhatrapati Sambhajinagar (Aurangabad)",
    description:
      "Certified MEP consultants & turnkey commercial HVAC, VRF, cleanroom AHU, electrical, and plumbing contractors across Shendra DMIC, Waluj MIDC, Chikalthana MIDC & Auric City.",
    images: ["/aeromax-hero.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "geo.region": "IN-MH",
    "geo.placename":
      "Chhatrapati Sambhajinagar, Aurangabad, Maharashtra, India",
    "geo.position": `${SITE_CONFIG.geo.latitude};${SITE_CONFIG.geo.longitude}`,
    ICBM: `${SITE_CONFIG.geo.latitude}, ${SITE_CONFIG.geo.longitude}`,
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <FeedbackProvider>
          {children}
          <GlobalFeedbackDialog />
          {/* Floating Action Button */}
          <div className="fixed bottom-20 right-4 sm:right-6 lg:bottom-6 lg:right-6 z-50">
            <WhatsAppButton />
          </div>
        </FeedbackProvider>
      </body>
    </html>
  );
}
