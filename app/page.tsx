"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProductImageSliderDialog } from "@/components/product-image-slider-dialog";
import { CoolingCalculator } from "@/components/cooling-calculator";
import { useFeedback } from "@/context/feedback-context";
import { submitInquiryAction } from "@/actions/inquiries";
import { getServicesAction } from "@/actions/services";
import { getProductsAction } from "@/actions/products";
import { getHeroSlidesAction } from "@/actions/hero";
import { HeroSlideItem, ProductItem } from "@/lib/store";
import { SITE_CONFIG } from "@/lib/site-config";
import {
  ArrowUpRight,
  Send,
  MapPin,
  Mail,
  Phone,
  Clock,
  Wind,
  Activity,
  Layers,
  Compass,
  Gauge,
  CheckCircle2,
  Zap,
  Cog,
  Droplets,
  Leaf,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountUpStat } from "@/hooks/use-count-up";

/* Services are loaded dynamically via getServicesAction in the component */

function getServiceIcon(slug: string) {
  switch (slug) {
    case "mechanical":
      return <Cog className="h-5 w-5" />;
    case "electrical":
      return <Zap className="h-5 w-5" />;
    case "plumbing":
      return <Droplets className="h-5 w-5" />;
    case "hvac":
      return <Wind className="h-5 w-5" />;
    case "green-environment-solutions":
      return <Leaf className="h-5 w-5" />;
    default:
      return <Layers className="h-5 w-5" />;
  }
}

export default function Home() {
  const { showSuccess, showError } = useFeedback();
  const [activeSlide, setActiveSlide] = useState(0);
  const [heroSlides, setHeroSlides] = useState<HeroSlideItem[]>([]);
  const [commercialProducts, setCommercialProducts] = useState<ProductItem[]>([]);
  const [sliderProduct, setSliderProduct] = useState<ProductItem | null>(null);
  const [services, setServices] = useState<
    { number: string; slug: string; title: string; text: string }[]
  >([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "HVAC",
    message: "",
    website_hp: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (heroSlides.length === 0) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  useEffect(() => {
    getHeroSlidesAction().then((res) => {
      if (res.success && res.data) {
        setHeroSlides(
          res.data
            .filter((s) => s.published)
            .sort((a, b) => a.sortOrder - b.sortOrder),
        );
      }
    });
  }, []);

  useEffect(() => {
    getProductsAction().then((res) => {
      if (res.success && res.data) {
        setCommercialProducts(res.data.filter((p) => p.published));
      }
    });
  }, []);

  useEffect(() => {
    getServicesAction().then((res) => {
      if (res.success && res.data) {
        setServices(
          res.data
            .filter((s) => s.published)
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((s, idx) => ({
              number: String(idx + 1).padStart(2, "0"),
              slug: s.slug,
              title: s.title,
              text: s.overview,
            })),
        );
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await submitInquiryAction(formData);

      if (!res.success) {
        showError({
          title: res.retryAfter ? "Rate Limit Exceeded" : "Submission Failed",
          message:
            res.error ||
            "Unable to send your inquiry. Please try again shortly.",
          details: res.retryAfter
            ? `Retry allowed in ${res.retryAfter} seconds.`
            : undefined,
        });
      } else {
        showSuccess({
          title: "Inquiry Successfully Dispatched",
          message:
            res.data?.message ||
            "Thank you. Our engineering team will review your specifications and contact you shortly.",
        });
        setFormData({
          name: "",
          email: "",
          phone: "",
          service: "HVAC",
    message: "",
    website_hp: "",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Connection Error",
        message:
          "Network request failed. Please check your connection and try again.",
        details: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyEstimate = (summary: string) => {
    setFormData((prev) => ({
      ...prev,
      service: "HVAC",
      message: summary,
    }));
  };

  return (
    <div className="flex flex-col min-h-screen">
      <PublicHeader />

      <main className="flex-1">
        {/* HERO SECTION: MODERN INDUSTRIAL & MEP ENGINEERING SHOWCASE */}
        <section
          id="home"
          className="relative min-h-[820px] pt-32 pb-24 overflow-hidden bg-[#131726] text-white flex items-center"
        >
          {/* Blueprint CAD Grid Overlay */}
          <div
            className="absolute inset-0 opacity-[0.14] pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(217, 154, 54, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(217, 154, 54, 0.25) 1px, transparent 1px), linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)",
              backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
            }}
          />

          {/* Ambient Lighting Accents */}
          <div className="absolute top-1/4  -translate-x-1/2 -translate-y-1/2 w-[680px] h-[480px] bg-[#d99a36]/10 blur-[140px] pointer-events-none rounded-full" />
          <div className="absolute top-1/3 right-10 w-[420px] h-[340px] bg-blue-500/10 blur-[130px] pointer-events-none rounded-full" />

          {/* Full-Height Right-Side Background-Merged Slider Canvas (1/2 width on lg, full section height, seamless blend) */}
          <div className="absolute inset-y-0 right-0 w-full lg:w-1/2 overflow-hidden pointer-events-none select-none z-0">
            {/* Ambient Volumetric Backdrop Lighting behind imagery */}
            <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-[#d99a36]/15 blur-[130px] rounded-full" />
            <div className="absolute top-1/4 right-1/3 w-80 h-80 bg-blue-600/15 blur-[140px] rounded-full" />

            {/* Slides Cross-Fade Stack */}
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                  idx === activeSlide
                    ? "opacity-80 scale-100"
                    : "opacity-0 scale-105 pointer-events-none"
                }`}
              >
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className="object-cover object-center filter contrast-105 brightness-95"
                />
                {/* Blueprint CAD Grid Blend on Imagery */}
                <div
                  className="absolute inset-0 opacity-[0.22] mix-blend-overlay"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(217, 154, 54, 0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(217, 154, 54, 0.4) 1px, transparent 1px)",
                    backgroundSize: "48px 48px",
                  }}
                />
              </div>
            ))}

            {/* Mobile Contrast Dimmer (Ensures 100% text legibility on narrow screens) */}
            <div className="absolute inset-0 bg-[#131726]/65 lg:hidden" />

            {/* Seamless Vignette & Boundary Dissolve Gradients into #131726 */}
            {/* Left Edge Dissolve: Wide horizontal gradient blending seamlessly into solid navy */}
            <div className="absolute inset-y-0 left-0 w-36 sm:w-60 lg:w-80 bg-gradient-to-r from-[#131726] via-[#131726]/80 to-transparent" />
            {/* Top Edge Dissolve: Blends under the header */}
            <div className="absolute inset-x-0 top-0 h-36 sm:h-44 bg-gradient-to-b from-[#131726] via-[#131726]/60 to-transparent" />
            {/* Bottom Edge Dissolve: Blends above the telemetry strip and next section */}
            <div className="absolute inset-x-0 bottom-0 h-44 sm:h-56 bg-gradient-to-t from-[#131726] via-[#131726]/90 to-transparent" />
            {/* Right Edge Vignette */}
            <div className="absolute inset-y-0 right-0 w-24 sm:w-32 bg-gradient-to-l from-[#131726]/70 to-transparent" />
            {/* Radial soft depth focus */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#131726_88%)]" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Left Column: Headlines & Action Hub */}
              <div className="w-full lg:col-span-7 space-y-6 lg:pr-4">
                {/* Live Engineering Status Pill */}
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#1e253d] border border-slate-700/80 shadow-inner">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-[11px] font-mono font-semibold tracking-wider text-slate-300 uppercase">
                    CERTIFIED MEP &amp; HVAC ENGINEERING
                  </span>
                  <span className="hidden sm:inline-block text-slate-600">
                    •
                  </span>
                  <span className="hidden sm:inline-block text-[11px] font-mono text-[#d99a36] tracking-wider uppercase font-medium">
                    AURANGABAD MIDC &amp; SHENDRA DMIC
                  </span>
                </div>

                {/* Main Architectural Headline */}
                <h1 className="text-4xl sm:text-6xl xl:text-7xl font-serif font-normal leading-[1.08] tracking-tight text-white">
                  Precision MEP &amp; <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e5a947] via-[#d99a36] to-[#f4d180]">
                    Industrial HVAC.
                  </span>
                  <br />
                  Built to endure.
                </h1>

                {/* Engineering Subtitle */}
                <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
                  Aeromax Engineering executes end-to-end commercial VRF climate
                  systems, heavy mechanical pipe routing, and industrial
                  electrical installations with thorough leak-testing and energy-saving designs.
                </p>

                {/* Primary Action Controls */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/products"
                    className="button button-amber flex items-center gap-2.5 shadow-lg shadow-[#d99a36]/20 group px-6 py-3.5"
                  >
                    <span>Explore Products</span>
                    <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                  <Link
                    href="/#contact"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white px-5 py-3.5 rounded bg-[#1e253d] border border-slate-700 hover:border-[#d99a36] hover:bg-[#252f4e] transition-all"
                  >
                    <Compass className="h-4 w-4 text-[#d99a36]" />
                    <span>Get a Quote</span>
                  </Link>
                  <Link
                    href="/#services"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-[#d99a36] py-2 transition-colors ml-1"
                  >
                    <Layers className="h-3.5 w-3.5 text-[#d99a36]" />
                    <span>Services</span>
                  </Link>
                </div>

                {/* Micro CAD Technical Specs Bar */}
                <div className="pt-6 border-t border-slate-800/80 flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] font-mono text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#d99a36]" />
                    <span>Government &amp; NBC Compliant</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-blue-400" />
                    <span>Quality Tested &amp; Inspected</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-amber-400" />
                    <span>Energy Saving Inverter Tech</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Floating Industrial CAD Telemetry HUD & Interactive Slider Controls */}
              <div className="w-full lg:col-span-5 relative mt-8 lg:mt-0 min-h-[460px] sm:min-h-[500px] flex flex-col justify-between">
                {heroSlides.length > 0 && (
                  <>
                    {/* Top Architectural Telemetry Tag (Boundless floating HUD) */}
                    {(heroSlides[activeSlide]?.dwg || heroSlides[activeSlide]?.badge) && (
                      <div className="flex items-center justify-between text-xs gap-3">
                        {heroSlides[activeSlide]?.dwg ? (
                          <div className="bg-[#131726]/85 backdrop-blur-md px-3.5 py-1.5 rounded-lg border border-slate-700/80 flex items-center gap-2 shadow-xl">
                            <Activity className="h-3.5 w-3.5 text-[#d99a36] animate-pulse" />
                            <span className="font-mono text-[10px] uppercase font-bold text-slate-200 tracking-wider">
                              {heroSlides[activeSlide]?.dwg}
                            </span>
                          </div>
                        ) : <div />}
                        {heroSlides[activeSlide]?.badge ? (
                          <div className="bg-[#d99a36] text-[#131726] font-mono text-[10px] font-bold px-3 py-1.5 rounded-md tracking-wider uppercase shadow-md flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#131726] animate-ping" />
                            <span>{heroSlides[activeSlide]?.badge}</span>
                          </div>
                        ) : null}
                      </div>
                    )}

                    {/* Middle Floating Telemetry HUD Cards */}
                    {((heroSlides[activeSlide]?.metric1Label && heroSlides[activeSlide]?.metric1Val) ||
                      (heroSlides[activeSlide]?.metric2Label && heroSlides[activeSlide]?.metric2Val)) && (
                      <div className="my-auto py-6 space-y-4">
                        {/* Floating HUD Pill 1 (Top-Right aligned) */}
                        {heroSlides[activeSlide]?.metric1Label && heroSlides[activeSlide]?.metric1Val && (
                          <div className="bg-[#131726]/85 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-xl shadow-2xl space-y-1 max-w-[240px] ml-auto transition-all duration-500">
                            <div className="flex items-center gap-2.5">
                              <div className="p-2 rounded-lg bg-[#d99a36]/20 text-[#d99a36]">
                                <Wind className="h-4 w-4" />
                              </div>
                              <div>
                                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                                  {heroSlides[activeSlide]?.metric1Label}
                                </div>
                                <div className="text-xs font-bold text-white font-mono">
                                  {heroSlides[activeSlide]?.metric1Val}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Floating HUD Pill 2 (Bottom-Left aligned) */}
                        {heroSlides[activeSlide]?.metric2Label && heroSlides[activeSlide]?.metric2Val && (
                          <div className="bg-[#131726]/85 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-xl shadow-2xl flex items-center gap-3 max-w-[260px] mr-auto transition-all duration-500">
                            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                              <Gauge className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                                {heroSlides[activeSlide]?.metric2Label}
                              </div>
                              <div className="text-xs font-bold text-white font-mono">
                                {heroSlides[activeSlide]?.metric2Val}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Bottom Blueprint Spec Banner & Slide Controls */}
                    <div className="bg-[#131726]/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-4 shadow-2xl space-y-3">
                      <div className="flex items-center justify-between text-xs gap-3">
                        {heroSlides[activeSlide]?.slug ? (
                          <Link
                            href={
                              heroSlides[activeSlide]?.targetType === "product"
                                ? `/products/${heroSlides[activeSlide]?.slug}`
                                : `/projects/${heroSlides[activeSlide]?.slug}`
                            }
                            className="flex items-center gap-2.5 group hover:text-[#d99a36] transition-colors min-w-0"
                          >
                            <div className="h-2 w-2 rounded-full bg-[#d99a36] group-hover:scale-125 transition-transform shrink-0" />
                            <div className="truncate">
                              <div className="font-serif text-white font-medium text-sm sm:text-base truncate group-hover:text-[#d99a36] transition-colors">
                                {heroSlides[activeSlide]?.title}
                              </div>
                              {heroSlides[activeSlide]?.type && (
                                <div className="text-[11px] font-mono text-slate-400 truncate">
                                  {heroSlides[activeSlide]?.type}
                                </div>
                              )}
                            </div>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#d99a36] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0 ml-1" />
                          </Link>
                        ) : (
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="h-2 w-2 rounded-full bg-[#d99a36] shrink-0" />
                            <div className="truncate">
                              <div className="font-serif text-white font-medium text-sm sm:text-base truncate">
                                {heroSlides[activeSlide]?.title}
                              </div>
                              {heroSlides[activeSlide]?.type && (
                                <div className="text-[11px] font-mono text-slate-400 truncate">
                                  {heroSlides[activeSlide]?.type}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[11px] font-mono text-slate-400 mr-1.5">
                            {heroSlides[activeSlide]?.id} / 0{heroSlides.length}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveSlide(
                                (prev) =>
                                    (prev - 1 + heroSlides.length) %
                                    heroSlides.length,
                              )
                            }
                            aria-label="Previous Slide"
                            className="p-1.5 rounded-lg bg-[#1e253d] hover:bg-[#252f4e] text-slate-300 hover:text-white transition-colors"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveSlide(
                                (prev) => (prev + 1) % heroSlides.length,
                              )
                            }
                            aria-label="Next Slide"
                            className="p-1.5 rounded-lg bg-[#1e253d] hover:bg-[#252f4e] text-slate-300 hover:text-white transition-colors"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Progress Bar & Indicators */}
                      <div className="flex items-center gap-2 pt-1">
                        {heroSlides.map((slide, idx) => (
                          <button
                            key={slide.id}
                            type="button"
                            onClick={() => setActiveSlide(idx)}
                            className="flex-1 group cursor-pointer py-1"
                            aria-label={`Jump to slide ${slide.id}: ${slide.title}`}
                          >
                            <div
                              className={`h-1 rounded-full transition-all duration-300 ${
                                idx === activeSlide
                                  ? "bg-[#d99a36] shadow-sm shadow-[#d99a36]/50"
                                  : "bg-slate-700/80 group-hover:bg-slate-600"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Bottom Engineering Performance Telemetry Strip */}
            <div className="mt-16 pt-8 border-t border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <CountUpStat
                    end={230}
                    suffix="+ HP"
                    className="text-2xl sm:text-3xl font-serif text-[#d99a36]"
                  />
                </div>
                <div className="text-xs font-semibold text-white">
                  Delivered VRF Capacity
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Chikaltha MIDC &amp; Shendra DMIC commercial installations
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <CountUpStat
                    end={100}
                    suffix="%"
                    className="text-2xl sm:text-3xl font-serif text-[#d99a36]"
                  />
                </div>
                <div className="text-xs font-semibold text-white">
                  Quality Tested &amp; Inspected
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Complete pressure testing &amp; zero-leak assurance on all pipelines
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <CountUpStat
                    end={100}
                    suffix="%"
                    className="text-2xl sm:text-3xl font-serif text-[#d99a36]"
                  />
                </div>
                <div className="text-xs font-semibold text-white">
                  On-Time Commissioning
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Turnaround on schedule with manufacturer-certified sign-off
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <CountUpStat
                    end={0.5}
                    decimals={1}
                    prefix="<"
                    suffix=" mm"
                    className="text-2xl sm:text-3xl font-serif text-[#d99a36]"
                  />
                </div>
                <div className="text-xs font-semibold text-white">
                  Structural Alignment
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Vibration isolation and precision leveling on heavy rooftops
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 01: ABOUT US */}
        <section
          id="about"
          className="section-light section-pad bg-white relative overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="section-label text-[#d99a36] mb-4">
              About Aeromax
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-3xl sm:text-5xl font-serif font-normal text-[#1d2339] leading-tight">
                  Engineering with <br />
                  <span className="text-slate-500">intention.</span>
                </h2>
                <div className="pt-2 text-xs font-mono text-slate-500 uppercase tracking-wider flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d99a36]" />
                  <span>Built to National Building Code (NBC) &amp; Industry Standards</span>
                </div>
              </div>
              <div className="lg:col-span-7 space-y-6 text-slate-600 leading-relaxed text-base sm:text-lg">
                <p className="text-slate-800 font-medium leading-relaxed font-sans">
                  We believe the best engineering is felt before it is seen. It
                  is the confidence in a structure, the ease of climate control,
                  and the quiet assurance that every single detail has been
                  considered.
                </p>
                <p className="font-sans">
                  From complex industrial infrastructure in Aurangabad MIDC and
                  Auric Smart City to purposeful commercial spaces, Aeromax
                  brings technical rigour, precision calculation, and execution
                  excellence together to build systems that stand the test of
                  time.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs font-mono text-slate-700">
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                    <span className="text-[#d99a36] font-bold">[01]</span>
                    <span>
                      Accurate cooling load calculation &amp; airflow design
                    </span>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                    <span className="text-[#d99a36] font-bold">[02]</span>
                    <span>
                      Thorough leak-proof testing &amp; quality sign-off
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/#approach"
                    className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-[#1d2339] border-b-2 border-[#d99a36] pb-1 hover:text-[#d99a36] transition-colors group"
                  >
                    <span>Our Approach</span>
                    <ArrowUpRight className="h-4 w-4 text-[#d99a36] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 02: SERVICES */}
        <section
          id="services"
          className="section-mist section-pad bg-[#f1f5f9] relative"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <div className="section-label text-[#d99a36] mb-2">
                  Our Services
                </div>
                <h2 className="text-3xl sm:text-5xl font-serif font-normal text-[#1d2339]">
                  Expertise that <br />
                  <span className="text-slate-500">moves you forward.</span>
                </h2>
              </div>
              <p className="text-sm text-slate-500 max-w-sm mt-4 md:mt-0 leading-relaxed font-sans">
                Integrated mechanical, electrical, and HVAC services engineered
                for peak energy efficiency, durability, and full code
                compliance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <Link
                  key={service.number}
                  href={`/services/${service.slug}`}
                  className="bg-white p-8 rounded-xl border border-slate-200 hover:border-[#d99a36] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-[#d99a36] tracking-widest">
                        Service {service.number}
                      </span>
                      <div className="p-2.5 rounded-lg bg-amber-500/10 text-[#d99a36] group-hover:bg-[#d99a36] group-hover:text-[#131726] transition-colors">
                        {getServiceIcon(service.slug)}
                      </div>
                    </div>
                    <h3 className="text-2xl font-serif font-normal text-[#1d2339] group-hover:text-[#d99a36] transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-sans">
                      {service.text}
                    </p>
                  </div>
                  <div className="pt-6 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400 group-hover:text-[#1d2339] transition-colors">
                    <span>View Details</span>
                    <ArrowUpRight className="h-4 w-4 text-[#d99a36] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

                {/* SECTION 03: COMMERCIAL PRODUCTS */}
        <section
          id="products"
          className="section-dark section-pad bg-[#1d2339] text-white relative"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
              <div>
                <div className="section-label text-[#d99a36] mb-2">
                  Our Products
                </div>
                <h2 className="text-3xl sm:text-5xl font-serif font-normal">
                  Engineered for performance.
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#d99a36] hover:text-[#f4d180] transition-colors mt-4 sm:mt-0"
              >
                <span>View All Products</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {commercialProducts.map((product, idx) => {
                const hasMultipleImages = (product.images?.length ?? 0) > 1;
                return (
                  <div
                    key={product.slug}
                    className="group bg-[#252d49] rounded-xl overflow-hidden border border-slate-700/80 hover:border-[#d99a36] transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-xl"
                  >
                    <div
                      className="relative h-64 w-full overflow-hidden bg-slate-900 cursor-pointer"
                      onClick={() => setSliderProduct(product)}
                    >
                      <Image
                        src={product.image}
                        alt={product.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4 bg-[#131726]/85 backdrop-blur-sm border border-slate-700/80 px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider text-[#d99a36]">
                        Product #{idx + 1}
                      </div>
                      <div className="absolute top-4 right-4 bg-[#d99a36] text-[#131726] font-mono text-[10px] font-bold px-2 py-0.5 rounded shadow">
                        {product.brand}
                      </div>
                      {hasMultipleImages && (
                        <div className="absolute bottom-3 right-3 bg-[#131726]/85 backdrop-blur-sm border border-slate-700/80 px-2 py-1 rounded-full text-[10px] font-mono text-[#d99a36] flex items-center gap-1">
                          {product.images!.length} Photos
                        </div>
                      )}
                    </div>
                    <Link
                      href={`/products/${product.slug}`}
                      className="p-6 flex-1 flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#d99a36]">
                          {product.category}
                        </span>
                        <h3 className="text-xl font-serif font-normal text-white mt-1 group-hover:text-[#d99a36] transition-colors">
                          {product.title}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2 font-sans">
                          <Cpu className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
                          <span>{product.capacity}</span>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between text-[11px] font-mono text-slate-300">
                        <span className="flex items-center gap-1 text-emerald-400">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>{product.warranty}</span>
                        </span>
                        <span className="flex items-center gap-1 text-[#d99a36] group-hover:translate-x-0.5 transition-transform">
                          <span>View Details</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>

            {sliderProduct && (
              <ProductImageSliderDialog
                open={!!sliderProduct}
                onOpenChange={(open) => {
                  if (!open) setSliderProduct(null);
                }}
                images={
                  sliderProduct.images ?? [
                    {
                      id: "legacy",
                      url: sliderProduct.image,
                      order: 0,
                      isPrimary: true,
                    },
                  ]
                }
                productTitle={sliderProduct.title}
                category={sliderProduct.category}
              />
            )}
          </div>
        </section>

        {/* SECTION: INTERACTIVE COOLING & TONNAGE CALCULATOR */}
        <CoolingCalculator onApplyEstimate={handleApplyEstimate} />

        {/* SECTION 04: OUR APPROACH */}
        <section id="approach" className="section-light section-pad bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="section-label text-[#d99a36] mb-4">
              How We Work
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-12">
              <div className="lg:col-span-5">
                <h2 className="text-3xl sm:text-5xl font-serif font-normal text-[#1d2339] leading-tight">
                  Clear thinking. <br />
                  <span className="text-slate-500">Rigorous outcomes.</span>
                </h2>
              </div>
              <div className="lg:col-span-7">
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-sans">
                  Engineering excellence requires an uncompromising commitment
                  to listening, thermodynamic and fluid dynamic modeling, and
                  disciplined on-site verification.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-200">
              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3 relative group hover:border-[#d99a36] transition-colors">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <span className="text-xs font-mono font-bold text-[#d99a36] tracking-widest">
                    STEP 01 // SITE VISIT &amp; AUDIT
                  </span>
                  <div className="h-2 w-2 rounded-full bg-[#d99a36]" />
                </div>
                <h3 className="text-xl font-serif text-[#1d2339]">
                  Listen &amp; Model
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-sans">
                  Every installation begins with understanding architectural
                  constraints, occupancy loads, and heat gain calculations with
                  certified Carrier E20-II modeling.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3 relative group hover:border-[#d99a36] transition-colors">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <span className="text-xs font-mono font-bold text-[#d99a36] tracking-widest">
                    STEP 02 // DESIGN &amp; PLANNING
                  </span>
                  <div className="h-2 w-2 rounded-full bg-[#d99a36]" />
                </div>
                <h3 className="text-xl font-serif text-[#1d2339]">
                  Calculate &amp; Route
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-sans">
                  We prepare detailed layout plans, refrigerant piping routes,
                  and equipment mounting designs before starting work on site.

                </p>
              </div>

              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3 relative group hover:border-[#d99a36] transition-colors">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <span className="text-xs font-mono font-bold text-[#d99a36] tracking-widest">
                    STEP 03 // INSTALLATION &amp; TESTING
                  </span>
                  <div className="h-2 w-2 rounded-full bg-[#d99a36]" />
                </div>
                <h3 className="text-xl font-serif text-[#1d2339]">
                  Commission &amp; Sign-off
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-sans">
                  We test all pipelines and units thoroughly, check noise and
                  cooling levels, and complete final handover with official
                  manufacturer warranty.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 05: INTERACTIVE CONTACT & INQUIRY FORM */}
        <section
          id="contact"
          className="section-pad bg-[#131726] text-white relative overflow-hidden border-t border-slate-800"
        >
          {/* Blueprint CAD Grid Overlay */}
          <div
            className="absolute inset-0 opacity-[0.08] pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(217, 154, 54, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(217, 154, 54, 0.25) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Heading & Contact Meta */}
              <div className="w-full lg:col-span-5 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1e253d] border border-slate-700/80 text-[11px] font-mono uppercase tracking-widest font-bold text-[#d99a36]">
                  Get In Touch
                </div>
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-normal text-white leading-tight">
                  Let&apos;s build <br />
                  something{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e5a947] via-[#d99a36] to-[#f4d180]">
                    lasting.
                  </span>
                </h2>
                <p className="text-base text-slate-300 leading-relaxed max-w-xl font-sans">
                  Have an industrial MEP or VRF HVAC project in mind, or want to
                  audit your existing facility&apos;s energy footprint? Submit
                  your specifications directly to our engineering desk.
                </p>

                {/* Contact Meta Cards */}
                <div className="w-full space-y-3 pt-2">
                  <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#1d2339]/90 border border-slate-700/80 hover:border-[#d99a36]/50 transition-colors">
                    <div className="p-2.5 rounded-lg bg-[#252d49] text-[#d99a36] shrink-0 mt-0.5">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono uppercase font-bold tracking-wider text-slate-400">
                        Operational Facilities
                      </div>
                      <div className="text-sm font-semibold text-white leading-snug mt-0.5 font-sans">
                        Shendra DMIC &amp; Chikaltha MIDC, Aurangabad, MH, India
                      </div>
                    </div>
                  </div>

                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="flex items-start gap-3.5 p-4 rounded-xl bg-[#1d2339]/90 border border-slate-700/80 hover:border-[#d99a36] transition-colors group block"
                  >
                    <div className="p-2.5 rounded-lg bg-[#252d49] text-[#d99a36] shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono uppercase font-bold tracking-wider text-slate-400">
                        Engineering Inquiries
                      </div>
                      <div className="text-sm font-semibold text-white group-hover:text-[#d99a36] truncate mt-0.5 flex items-center gap-1.5 font-sans">
                        <span>{SITE_CONFIG.email}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#d99a36] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>
                  </a>

                  <a
                    href={`tel:${SITE_CONFIG.phone}`}
                    className="flex items-start gap-3.5 p-4 rounded-xl bg-[#1d2339]/90 border border-slate-700/80 hover:border-[#d99a36] transition-colors group block"
                  >
                    <div className="p-2.5 rounded-lg bg-[#252d49] text-[#d99a36] shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono uppercase font-bold tracking-wider text-slate-400">
                        Direct Consultation Line
                      </div>
                      <div className="text-sm font-semibold text-white group-hover:text-[#d99a36] mt-0.5 flex items-center gap-1.5 font-sans">
                        <span>{SITE_CONFIG.phone}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#d99a36] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>
                  </a>

                  <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#1d2339]/90 border border-slate-700/80 hover:border-[#d99a36]/50 transition-colors">
                    <div className="p-2.5 rounded-lg bg-[#252d49] text-[#d99a36] shrink-0 mt-0.5">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono uppercase font-bold tracking-wider text-slate-400">
                        Guaranteed Turnaround
                      </div>
                      <div className="text-sm font-semibold text-white leading-snug mt-0.5 font-sans">
                        Quick reply &amp; consultation within 24 hours

                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Inquiry Form Card */}
              <div className="w-full lg:col-span-7 bg-white p-6 sm:p-8 md:p-10 rounded-2xl shadow-2xl border border-slate-200 text-slate-900">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-6">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-serif font-normal text-[#1d2339]">
                      Engineering Consultation
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Fill out the form below and our team will get in touch shortly.

                    </p>
                  </div>
                  <div className="hidden sm:block text-[10px] font-mono text-[#d99a36] border border-[#d99a36]/40 px-2 py-1 rounded">
                    100% Secure &amp; Confidential
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Anti-spam Bot Honeypot */}
                  <div className="hidden" aria-hidden="true" style={{ display: "none" }}>
                    <label htmlFor="website_hp">Leave this field empty</label>
                    <input
                      id="website_hp"
                      name="website_hp"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website_hp}
                      onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-700">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="e.g. Sunil Deshmukh"
                        className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] transition-all font-sans"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-700">
                        Corporate Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="e.g. s.deshmukh@company.com"
                        className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] transition-all font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-700">
                        Contact Number
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder="+91 98000 00000"
                        className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] transition-all font-sans"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-700">
                        Primary Service
                      </label>
                      <select
                        value={formData.service}
                        onChange={(e) =>
                          setFormData({ ...formData, service: e.target.value })
                        }
                        className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] transition-all font-sans"
                      >
                        <option value="HVAC">HVAC &amp; VRF Systems</option>
                        <option value="Mechanical">
                          Mechanical Engineering
                        </option>
                        <option value="Electrical">
                          Electrical Installations
                        </option>
                        <option value="Plumbing">
                          Plumbing &amp; Water Systems
                        </option>
                        <option value="Green Environment Solutions">
                          Green Energy Solutions
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-700">
                      Project Scope &amp; Location *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Outline your building size, location (e.g. Shendra DMIC), tonnage/HP requirement, or project timeline..."
                      className="w-full p-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] transition-all font-sans"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    variant="default"
                    className="w-full h-12  bg-[#1d2339] text-white hover:bg-[#252f49] text-xs font-mono font-bold tracking-widest uppercase flex items-center justify-center gap-2 rounded-lg cursor-pointer transition-colors shadow-md group"
                  >
                    {isSubmitting ? (
                      "Sending Inquiry..."
                    ) : (
                      <>
                        <Send className="sm:h-4 sm:w-4 h-8 w-8 text-[#d99a36] group-hover:translate-x-0.5 transition-transform" />
                        <span className=" text-wrap">Send Inquiry</span>
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
