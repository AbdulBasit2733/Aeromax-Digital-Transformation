import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { FeedbackProvider } from "@/context/feedback-context";
import { GlobalFeedbackDialog } from "@/components/global-feedback-dialog";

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
      <body className="min-h-full flex flex-col bg-[#f8fafc] text-[#1e293b]">
        <FeedbackProvider>
          {children}
          <GlobalFeedbackDialog />
        </FeedbackProvider>
      </body>
    </html>
  );
}
