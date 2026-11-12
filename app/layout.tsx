import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { FeedbackProvider } from "@/context/feedback-context";
import { GlobalFeedbackDialog } from "@/components/global-feedback-dialog";
import { WhatsAppButton } from "@/components/whatsapp-button";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Aeromax Engineering | Built for the Future",
  description:
    "Aeromax Engineering delivers considered structural, civil, and MEP project solutions for the places that shape how we live and work.",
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
