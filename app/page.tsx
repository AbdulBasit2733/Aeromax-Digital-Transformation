"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProductImageSliderDialog } from "@/components/product-image-slider-dialog";
import { CoolingCalculator } from "@/components/cooling-calculator";
import { SectionDivider } from "@/components/ui/section-divider";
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
  Camera,
} from "lucide-react";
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
          className="relative min-h-[820px] pt-32 pb-24 overflow-hidden bg-warm-cream text-deep-purple flex items-center"
        >
          {/* Blueprint CAD Grid Overlay */}
          <div
            className="absolute inset-0 opacity-[0.08] pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(33, 13, 53, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.25) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />

          {/* Ambient Lighting Accents */}
          <div className="absolute top-1/4 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[480px] bg-soft-lavender/35 blur-[140px] pointer-events-none rounded-full" />
          <div className="absolute top-1/3 right-10 w-[420px] h-[340px] bg-vibrant-purple/10 blur-[130px] pointer-events-none rounded-full" />

          {/* Full-Height Right-Side Background-Merged Slider Canvas */}
          <div className="absolute inset-y-0 right-0 w-full lg:w-1/2 overflow-hidden pointer-events-none select-none z-0">
            {/* Ambient Volumetric Backdrop Lighting behind imagery */}
            <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-soft-lavender/30 blur-[130px] rounded-full" />
            <div className="absolute top-1/4 right-1/3 w-80 h-80 bg-vibrant-purple/15 blur-[140px] rounded-full" />

            {/* Slides Cross-Fade Stack */}
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                  idx === activeSlide
                    ? "opacity-85 scale-100"
                    : "opacity-0 scale-105 pointer-events-none"
                }`}
              >
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className="object-cover object-center filter contrast-105"
                />
                {/* Blueprint CAD Grid Blend on Imagery */}
                <div
                  className="absolute inset-0 opacity-[0.12] mix-blend-overlay"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(33, 13, 53, 0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.4) 1px, transparent 1px)",
                    backgroundSize: "48px 48px",
                  }}
                />
              </div>
            ))}

            {/* Mobile Contrast Dimmer (Ensures 100% text legibility on narrow screens) */}
            <div className="absolute inset-0 bg-warm-cream/70 lg:hidden" />

            {/* Seamless Vignette & Boundary Dissolve Gradients into warm-cream */}
            <div className="absolute inset-y-0 left-0 w-36 sm:w-60 lg:w-80 bg-gradient-to-r from-warm-cream via-warm-cream/80 to-transparent" />
            <div className="absolute inset-x-0 top-0 h-36 sm:h-44 bg-gradient-to-b from-warm-cream via-warm-cream/60 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-44 sm:h-56 bg-gradient-to-t from-warm-cream via-warm-cream/90 to-transparent" />
            <div className="absolute inset-y-0 right-0 w-24 sm:w-32 bg-gradient-to-l from-warm-cream/70 to-transparent" />
            {/* Radial soft depth focus */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,var(--color-warm-cream)_88%)]" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Left Column: Headlines & Action Hub */}
              <div className="w-full lg:col-span-7 space-y-6 lg:pr-4">
                {/* Live Engineering Status Pill */}
                <div className="theme-badge">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-vibrant-purple opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-vibrant-purple" />
                  </span>
                  <span>CERTIFIED MEP &amp; HVAC ENGINEERING</span>
                  <span className="hidden sm:inline-block text-deep-purple/40">•</span>
                  <span className="hidden sm:inline-block font-bold">
                    AURANGABAD MIDC &amp; SHENDRA DMIC
                  </span>
                </div>

                {/* Main Architectural Headline */}
                <h1 className="text-4xl sm:text-6xl xl:text-7xl font-sans font-extrabold leading-[1.08] tracking-tight text-deep-purple">
                  Precision MEP &amp; <br />
                  <span className="text-vibrant-purple">
                    Industrial HVAC.
                  </span>
                  <br />
                  Built to endure.
                </h1>

                {/* Engineering Subtitle */}
                <p className="text-base sm:text-lg text-deep-purple/80 max-w-xl leading-relaxed">
                  Aeromax Engineering executes end-to-end commercial Split AC &amp; HVAC climate
                  systems, heavy mechanical pipe routing, and industrial
                  electrical installations with thorough leak-testing and energy-saving designs.
                </p>

                {/* Primary Action Controls */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/products"
                    className="theme-btn-primary flex items-center gap-2.5 px-6 py-3.5 text-xs uppercase tracking-wider group cursor-pointer"
                  >
                    <span>Explore Products</span>
                    <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                  <Link
                    href="/#contact"
                    className="theme-btn-outline inline-flex items-center gap-2 text-xs uppercase tracking-wider px-5 py-3.5 cursor-pointer"
                  >
                    <Compass className="h-4 w-4 text-vibrant-purple" />
                    <span>Get a Quote</span>
                  </Link>
                  <Link
                    href="/#services"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-deep-purple/75 hover:text-vibrant-purple py-2 transition-colors ml-1"
                  >
                    <Layers className="h-3.5 w-3.5 text-vibrant-purple" />
                    <span>Services</span>
                  </Link>
                </div>

                {/* Micro CAD Technical Specs Bar */}
                <div className="pt-6 border-t border-deep-purple/15 flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] font-mono text-deep-purple/75 font-semibold">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-vibrant-purple" />
                    <span>Government &amp; NBC Compliant</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-vibrant-purple" />
                    <span>Quality Tested &amp; Inspected</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-vibrant-purple" />
                    <span>Energy Saving Inverter Tech</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Floating Industrial CAD Telemetry HUD & Interactive Slider Controls */}
              <div className="w-full lg:col-span-5 relative mt-8 lg:mt-0 min-h-[460px] sm:min-h-[500px] flex flex-col justify-between">
                {heroSlides.length > 0 && (
                  <>
                    {/* Top Architectural Telemetry Tag */}
                    {(heroSlides[activeSlide]?.dwg || heroSlides[activeSlide]?.badge) && (
                      <div className="flex items-center justify-between text-xs gap-3">
                        {heroSlides[activeSlide]?.dwg ? (
                          <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-deep-purple/15 flex items-center gap-2 shadow-card">
                            <Activity className="h-3.5 w-3.5 text-vibrant-purple animate-pulse" />
                            <span className="font-mono text-[10px] uppercase font-bold text-deep-purple tracking-wider">
                              {heroSlides[activeSlide]?.dwg}
                            </span>
                          </div>
                        ) : <div />}
                        {heroSlides[activeSlide]?.badge ? (
                          <div className="theme-badge shadow-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-deep-purple animate-ping" />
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
                          <div className="theme-card p-3.5 shadow-card space-y-1 max-w-[240px] ml-auto transition-all duration-500">
                            <div className="flex items-center gap-2.5">
                              <div className="p-2 rounded-xl bg-soft-lavender text-deep-purple">
                                <Wind className="h-4 w-4" />
                              </div>
                              <div>
                                <div className="text-[10px] font-mono text-deep-purple/70 uppercase tracking-wider font-semibold">
                                  {heroSlides[activeSlide]?.metric1Label}
                                </div>
                                <div className="text-xs font-extrabold text-deep-purple font-mono">
                                  {heroSlides[activeSlide]?.metric1Val}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Floating HUD Pill 2 (Bottom-Left aligned) */}
                        {heroSlides[activeSlide]?.metric2Label && heroSlides[activeSlide]?.metric2Val && (
                          <div className="theme-card p-3.5 shadow-card flex items-center gap-3 max-w-[260px] mr-auto transition-all duration-500">
                            <div className="p-2 rounded-xl bg-soft-lavender text-deep-purple">
                              <Gauge className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="text-[10px] font-mono text-deep-purple/70 uppercase tracking-wider font-semibold">
                                  {heroSlides[activeSlide]?.metric2Label}
                              </div>
                              <div className="text-xs font-extrabold text-deep-purple font-mono">
                                  {heroSlides[activeSlide]?.metric2Val}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Bottom Blueprint Spec Banner & Slide Controls */}
                    <div className="theme-card p-4 shadow-card space-y-3">
                      <div className="flex items-center justify-between text-xs gap-3">
                        {heroSlides[activeSlide]?.slug ? (
                          <Link
                            href={
                              heroSlides[activeSlide]?.targetType === "product"
                                ? `/products/${heroSlides[activeSlide]?.slug}`
                                : `/projects/${heroSlides[activeSlide]?.slug}`
                            }
                            className="flex items-center gap-2.5 group hover:text-vibrant-purple transition-colors min-w-0"
                          >
                            <div className="h-2 w-2 rounded-full bg-vibrant-purple group-hover:scale-125 transition-transform shrink-0" />
                            <div className="truncate">
                              <div className="font-sans font-bold text-deep-purple text-sm sm:text-base truncate group-hover:text-vibrant-purple transition-colors">
                                {heroSlides[activeSlide]?.title}
                              </div>
                              {heroSlides[activeSlide]?.type && (
                                <div className="text-[11px] font-mono text-deep-purple/70 truncate">
                                  {heroSlides[activeSlide]?.type}
                                </div>
                              )}
                            </div>
                            <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0 ml-1" />
                          </Link>
                        ) : (
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="h-2 w-2 rounded-full bg-vibrant-purple shrink-0" />
                            <div className="truncate">
                              <div className="font-sans font-bold text-deep-purple text-sm sm:text-base truncate">
                                {heroSlides[activeSlide]?.title}
                              </div>
                              {heroSlides[activeSlide]?.type && (
                                <div className="text-[11px] font-mono text-deep-purple/70 truncate">
                                  {heroSlides[activeSlide]?.type}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[11px] font-mono text-deep-purple/70 mr-1.5 font-bold">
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
                            className="p-1.5 rounded-full border border-deep-purple/20 text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple hover:bg-soft-lavender/30 transition-all cursor-pointer"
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
                            className="p-1.5 rounded-full border border-deep-purple/20 text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple hover:bg-soft-lavender/30 transition-all cursor-pointer"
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
                              className={`h-1.5 rounded-full transition-all duration-300 ${
                                idx === activeSlide
                                  ? "bg-vibrant-purple shadow-sm shadow-vibrant-purple/50"
                                  : "bg-deep-purple/15 group-hover:bg-deep-purple/30"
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
            <div className="mt-16 pt-8 border-t border-deep-purple/15 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <CountUpStat
                    end={230}
                    suffix="+ HP"
                    className="text-2xl sm:text-3xl font-sans font-extrabold text-vibrant-purple"
                  />
                </div>
                <div className="text-xs font-bold text-deep-purple">
                  Delivered HVAC Capacity
                </div>
                <p className="text-[11px] text-deep-purple/70 leading-normal">
                  Chikaltha MIDC &amp; Shendra DMIC commercial installations
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <CountUpStat
                    end={100}
                    suffix="%"
                    className="text-2xl sm:text-3xl font-sans font-extrabold text-vibrant-purple"
                  />
                </div>
                <div className="text-xs font-bold text-deep-purple">
                  Quality Tested &amp; Inspected
                </div>
                <p className="text-[11px] text-deep-purple/70 leading-normal">
                  Complete pressure testing &amp; zero-leak assurance on all pipelines
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <CountUpStat
                    end={100}
                    suffix="%"
                    className="text-2xl sm:text-3xl font-sans font-extrabold text-vibrant-purple"
                  />
                </div>
                <div className="text-xs font-bold text-deep-purple">
                  On-Time Commissioning
                </div>
                <p className="text-[11px] text-deep-purple/70 leading-normal">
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
                    className="text-2xl sm:text-3xl font-sans font-extrabold text-vibrant-purple"
                  />
                </div>
                <div className="text-xs font-bold text-deep-purple">
                  Structural Alignment
                </div>
                <p className="text-[11px] text-deep-purple/70 leading-normal">
                  Vibration isolation and precision leveling on heavy rooftops
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* DIVIDER 01: HERO -> ABOUT */}
        <SectionDivider
          sectionNumber="01"
          label="Corporate Overview"
          icon={Compass}
          subText="Precision MEP Engineering"
        />

        {/* SECTION 01: ABOUT US */}
        <section
          id="about"
          className="section-pad bg-warm-cream text-deep-purple relative overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="theme-badge mb-4">
              About Aeromax
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-3xl sm:text-5xl font-sans font-extrabold text-deep-purple leading-tight">
                  Engineering with <br />
                  <span className="text-deep-purple/60">intention.</span>
                </h2>
                <div className="pt-2 text-xs font-mono text-deep-purple/70 uppercase tracking-wider flex items-center gap-2 font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-vibrant-purple" />
                  <span>Built to National Building Code (NBC) &amp; Industry Standards</span>
                </div>
              </div>
              <div className="lg:col-span-7 space-y-6 text-deep-purple/80 leading-relaxed text-base sm:text-lg">
                <p className="text-deep-purple font-semibold leading-relaxed font-sans">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-deep-purple/15 text-xs font-mono text-deep-purple/90">
                  <div className="theme-card p-4 flex items-start gap-3">
                    <span className="text-vibrant-purple font-bold">[01]</span>
                    <span className="font-medium">
                      Accurate cooling load calculation &amp; airflow design
                    </span>
                  </div>
                  <div className="theme-card p-4 flex items-start gap-3">
                    <span className="text-vibrant-purple font-bold">[02]</span>
                    <span className="font-medium">
                      Thorough leak-proof testing &amp; quality sign-off
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/#approach"
                    className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-deep-purple border-b-2 border-vibrant-purple pb-1 hover:text-vibrant-purple transition-colors group"
                  >
                    <span>Our Approach</span>
                    <ArrowUpRight className="h-4 w-4 text-vibrant-purple group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DIVIDER 02: ABOUT -> SERVICES */}
        <SectionDivider
          sectionNumber="02"
          label="Core Capabilities"
          icon={Layers}
          subText="Turnkey Solutions"
        />

        {/* SECTION 02: SERVICES */}
        <section
          id="services"
          className="section-pad bg-warm-cream text-deep-purple relative"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <div className="theme-badge mb-2">
                  Our Services
                </div>
                <h2 className="text-3xl sm:text-5xl font-sans font-extrabold text-deep-purple">
                  Expertise that <br />
                  <span className="text-deep-purple/60">moves you forward.</span>
                </h2>
              </div>
              <p className="text-sm text-deep-purple/70 max-w-sm mt-4 md:mt-0 leading-relaxed font-sans">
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
                  className="theme-card p-8 flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-vibrant-purple tracking-widest">
                        Service {service.number}
                      </span>
                      <div className="p-3 rounded-2xl bg-warm-cream border border-deep-purple/15 text-deep-purple group-hover:bg-vibrant-purple group-hover:text-warm-cream transition-colors shadow-sm">
                        {getServiceIcon(service.slug)}
                      </div>
                    </div>
                    <h3 className="text-2xl font-sans font-bold text-deep-purple group-hover:text-vibrant-purple transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-sm text-deep-purple/75 leading-relaxed font-sans">
                      {service.text}
                    </p>
                  </div>
                  <div className="pt-6 border-t border-deep-purple/10 flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-deep-purple/70 group-hover:text-deep-purple transition-colors">
                    <span>View Details</span>
                    <ArrowUpRight className="h-4 w-4 text-vibrant-purple group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* DIVIDER 03: SERVICES -> PRODUCTS */}
        <SectionDivider
          sectionNumber="03"
          label="Engineered Systems"
          icon={Cpu}
          subText="Commercial Equipment"
        />

        {/* SECTION 03: COMMERCIAL PRODUCTS */}
        <section
          id="products"
          className="section-pad bg-warm-cream text-deep-purple relative"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
              <div>
                <div className="theme-badge mb-2">
                  Our Products
                </div>
                <h2 className="text-3xl sm:text-5xl font-sans font-extrabold text-deep-purple">
                  Engineered for performance.
                </h2>
              </div>
              <Link
                href="/products"
                className="theme-btn-outline px-4 py-2 text-xs uppercase tracking-wider mt-4 sm:mt-0"
              >
                <span>View All Products</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
              {commercialProducts.map((product, idx) => {
                const hasMultipleImages = (product.images?.length ?? 0) > 1;
                return (
                  <div
                    key={product.slug}
                    className="theme-card overflow-hidden flex flex-col group min-w-0 h-full"
                  >
                    <div
                      className="relative h-52 sm:h-60 md:h-64 w-full overflow-hidden bg-warm-cream cursor-pointer"
                      onClick={() => setSliderProduct(product)}
                    >
                      <Image
                        src={product.image}
                        alt={product.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Top Overlay Badges: Single flex container preventing overlap or overflow */}
                      <div className="absolute top-3 sm:top-4 inset-x-3 sm:inset-x-4 flex items-center justify-between gap-2 pointer-events-none z-10">
                        <span className="bg-white/95 backdrop-blur-md border border-deep-purple/15 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-deep-purple font-bold shadow-sm shrink-0">
                          Product #{idx + 1}
                        </span>
                        {product.brand && (
                          <span className="theme-badge !py-1 !px-2.5 text-[10px] sm:text-[11px] font-mono shadow-sm truncate max-w-[55%]">
                            {product.brand}
                          </span>
                        )}
                      </div>

                      {hasMultipleImages && (
                        <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md border border-deep-purple/15 px-2.5 py-1 rounded-full text-[10px] font-mono text-deep-purple font-bold flex items-center gap-1 shadow-sm z-10">
                          <Camera className="h-3 w-3 text-vibrant-purple" />
                          <span>{product.images!.length} Photos</span>
                        </div>
                      )}
                    </div>
                    <Link
                      href={`/products/${product.slug}`}
                      className="p-4 sm:p-5 md:p-6 min-w-0 flex-1 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-vibrant-purple truncate block">
                          {product.category}
                        </span>
                        <h3 className="text-lg sm:text-xl font-sans font-bold text-deep-purple group-hover:text-vibrant-purple transition-colors line-clamp-2 leading-snug break-words">
                          {product.title}
                        </h3>
                        {product.description && (
                          <p className="text-xs sm:text-[13px] text-deep-purple/75 line-clamp-2 leading-relaxed font-sans pt-1 break-words">
                            {product.description}
                          </p>
                        )}
                        <div className="flex items-center gap-1.5 text-xs text-deep-purple/70 pt-1 font-sans font-medium truncate min-w-0">
                          <Cpu className="h-3.5 w-3.5 text-vibrant-purple flex-shrink-0" />
                          <span className="truncate">{product.capacity}</span>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-deep-purple/10 flex items-center justify-between gap-2 text-[11px] font-mono text-deep-purple/80 min-w-0">
                        <span className="flex items-center gap-1 text-emerald-700 font-semibold truncate min-w-0">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{product.warranty}</span>
                        </span>
                        <span className="flex items-center gap-1 text-deep-purple font-bold group-hover:text-vibrant-purple group-hover:translate-x-0.5 transition-all shrink-0">
                          <span>View Details</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple shrink-0" />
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

        {/* DIVIDER 04: PRODUCTS -> 3D HVAC CALCULATOR */}
        <SectionDivider
          sectionNumber="04"
          label="3D System Simulator"
          icon={Wind}
          subText="Interactive CAD Load Engine"
        />

        {/* SECTION: INTERACTIVE COOLING & TONNAGE CALCULATOR */}
        <CoolingCalculator onApplyEstimate={handleApplyEstimate} />

        {/* DIVIDER 05: 3D HVAC CALCULATOR -> APPROACH */}
        <SectionDivider
          sectionNumber="05"
          label="Engineering Methodology"
          icon={Gauge}
          subText="Disciplined Quality Checks"
        />

        {/* SECTION 04: OUR APPROACH */}
        <section id="approach" className="section-pad bg-warm-cream text-deep-purple relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="theme-badge mb-4">
              How We Work
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-12">
              <div className="lg:col-span-5">
                <h2 className="text-3xl sm:text-5xl font-sans font-extrabold text-deep-purple leading-tight">
                  Clear thinking. <br />
                  <span className="text-deep-purple/60">Rigorous outcomes.</span>
                </h2>
              </div>
              <div className="lg:col-span-7">
                <p className="text-base sm:text-lg text-deep-purple/75 leading-relaxed font-sans">
                  Engineering excellence requires an uncompromising commitment
                  to listening, thermodynamic and fluid dynamic modeling, and
                  disciplined on-site verification.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-deep-purple/10">
              <div className="theme-card p-6 space-y-3 relative group">
                <div className="flex items-center justify-between pb-3 border-b border-deep-purple/10">
                  <span className="text-xs font-mono font-bold text-vibrant-purple tracking-widest">
                    STEP 01 // SITE VISIT &amp; AUDIT
                  </span>
                  <div className="h-2 w-2 rounded-full bg-vibrant-purple" />
                </div>
                <h3 className="text-xl font-sans font-bold text-deep-purple">
                  Listen &amp; Model
                </h3>
                <p className="text-sm text-deep-purple/75 leading-relaxed font-sans">
                  Every installation begins with understanding architectural
                  constraints, occupancy loads, and heat gain calculations with
                  certified Carrier E20-II modeling.
                </p>
              </div>

              <div className="theme-card p-6 space-y-3 relative group">
                <div className="flex items-center justify-between pb-3 border-b border-deep-purple/10">
                  <span className="text-xs font-mono font-bold text-vibrant-purple tracking-widest">
                    STEP 02 // DESIGN &amp; PLANNING
                  </span>
                  <div className="h-2 w-2 rounded-full bg-vibrant-purple" />
                </div>
                <h3 className="text-xl font-sans font-bold text-deep-purple">
                  Calculate &amp; Route
                </h3>
                <p className="text-sm text-deep-purple/75 leading-relaxed font-sans">
                  We prepare detailed layout plans, refrigerant piping routes,
                  and equipment mounting designs before starting work on site.
                </p>
              </div>

              <div className="theme-card p-6 space-y-3 relative group">
                <div className="flex items-center justify-between pb-3 border-b border-deep-purple/10">
                  <span className="text-xs font-mono font-bold text-vibrant-purple tracking-widest">
                    STEP 03 // INSTALLATION &amp; TESTING
                  </span>
                  <div className="h-2 w-2 rounded-full bg-vibrant-purple" />
                </div>
                <h3 className="text-xl font-sans font-bold text-deep-purple">
                  Commission &amp; Sign-off
                </h3>
                <p className="text-sm text-deep-purple/75 leading-relaxed font-sans">
                  We test all pipelines and units thoroughly, check noise and
                  cooling levels, and complete final handover with official
                  manufacturer warranty.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* DIVIDER 06: APPROACH -> CONTACT DESK */}
        <SectionDivider
          sectionNumber="06"
          label="Project Consultation"
          icon={ShieldCheck}
          subText="Technical RFQ Desk"
        />

        {/* SECTION 05: INTERACTIVE CONTACT & INQUIRY FORM */}
        <section
          id="contact"
          className="py-12 sm:py-16 md:py-20 lg:py-24 bg-warm-cream text-deep-purple relative overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative rounded-[2rem] sm:rounded-[2.5rem] lg:rounded-[3rem] bg-soft-lavender/35 border border-deep-purple/15 p-6 sm:p-8 md:p-10 lg:p-12 overflow-hidden shadow-card">
              {/* Blueprint CAD Grid Overlay */}
              <div
                className="absolute inset-0 opacity-[0.05] pointer-events-none"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(33, 13, 53, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.3) 1px, transparent 1px)",
                  backgroundSize: "48px 48px",
                }}
              />
              {/* Ambient Glows */}
              <div className="absolute -top-24 -left-24 w-80 h-80 bg-soft-lavender/40 blur-[120px] rounded-full pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-vibrant-purple/10 blur-[120px] rounded-full pointer-events-none" />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                {/* Left Column: Heading & Contact Channels */}
                <div className="w-full lg:col-span-5 space-y-6">
                  <div className="theme-badge bg-white text-deep-purple border-deep-purple/20 shadow-sm">
                    Get In Touch // Engineering Desk
                  </div>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-extrabold text-deep-purple leading-tight tracking-tight">
                    Let&apos;s build <br className="hidden sm:inline" />
                    something{" "}
                    <span className="text-vibrant-purple">
                      lasting.
                    </span>
                  </h2>
                  <p className="text-sm sm:text-base text-deep-purple/80 leading-relaxed max-w-xl font-sans">
                    Have an industrial MEP, Split AC, or commercial HVAC project in mind, or want to
                    audit your existing facility&apos;s energy footprint? Submit
                    your specifications directly to our engineering desk.
                  </p>

                  {/* Contact Meta Grid: Responsive (1-col on mobile, 2-col on tablet, 1-col on desktop) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-3.5 pt-1">
                    <a
                      href={`tel:${SITE_CONFIG.phone.replace(/[^0-9+]/g, "")}`}
                      className="theme-card p-3.5 sm:p-4 flex items-start gap-3 bg-white border border-deep-purple/15 hover:border-vibrant-purple transition-all group block shadow-card"
                    >
                      <div className="p-2 sm:p-2.5 rounded-xl bg-warm-cream border border-deep-purple/15 text-vibrant-purple shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                        <Phone className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-mono uppercase font-bold tracking-wider text-deep-purple/70">
                          Direct Phone Consultation
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-deep-purple group-hover:text-vibrant-purple mt-0.5 flex items-center gap-1.5 font-sans transition-colors truncate">
                          <span>{SITE_CONFIG.phone}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                        </div>
                      </div>
                    </a>

                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="theme-card p-3.5 sm:p-4 flex items-start gap-3 bg-white border border-deep-purple/15 hover:border-vibrant-purple transition-all group block shadow-card"
                    >
                      <div className="p-2 sm:p-2.5 rounded-xl bg-warm-cream border border-deep-purple/15 text-vibrant-purple shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                        <Mail className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-mono uppercase font-bold tracking-wider text-deep-purple/70">
                          Engineering Inquiries
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-deep-purple group-hover:text-vibrant-purple truncate mt-0.5 flex items-center gap-1.5 font-sans transition-colors">
                          <span className="truncate">{SITE_CONFIG.email}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                        </div>
                      </div>
                    </a>

                    <div className="theme-card p-3.5 sm:p-4 flex items-start gap-3 bg-white border border-deep-purple/15 hover:border-vibrant-purple transition-all shadow-card">
                      <div className="p-2 sm:p-2.5 rounded-xl bg-warm-cream border border-deep-purple/15 text-vibrant-purple shrink-0 mt-0.5">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-mono uppercase font-bold tracking-wider text-deep-purple/70">
                          Operational Facilities
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-deep-purple leading-snug mt-0.5 font-sans">
                          Shendra DMIC &amp; Chikaltha MIDC, Aurangabad, MH
                        </div>
                      </div>
                    </div>

                    <div className="theme-card p-3.5 sm:p-4 flex items-start gap-3 bg-white border border-deep-purple/15 hover:border-vibrant-purple transition-all shadow-card">
                      <div className="p-2 sm:p-2.5 rounded-xl bg-warm-cream border border-deep-purple/15 text-vibrant-purple shrink-0 mt-0.5">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-mono uppercase font-bold tracking-wider text-deep-purple/70">
                          Guaranteed Turnaround
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-deep-purple leading-snug mt-0.5 font-sans">
                          Fast reply &amp; technical review within 24 hours
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Inquiry Form Card */}
                <div className="w-full lg:col-span-7 bg-warm-cream p-5 sm:p-7 md:p-9 rounded-[1.75rem] sm:rounded-[2rem] shadow-card border-2 border-deep-purple text-deep-purple">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-deep-purple/15 mb-6">
                    <div>
                      <h3 className="text-xl sm:text-2xl md:text-3xl font-sans font-bold text-deep-purple">
                        Engineering Consultation
                      </h3>
                      <p className="text-xs text-deep-purple/70 mt-1 font-sans">
                        Fill out your parameters below and our engineering desk will respond promptly.
                      </p>
                    </div>
                    <div className="self-start sm:self-auto theme-badge text-[10px] shadow-sm">
                      100% Confidential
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-deep-purple">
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
                          className="w-full h-11 px-3.5 text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 transition-all font-sans"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-deep-purple">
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
                          className="w-full h-11 px-3.5 text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 transition-all font-sans"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-deep-purple">
                          Contact Number
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          placeholder="+91 98000 00000"
                          className="w-full h-11 px-3.5 text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 transition-all font-sans"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-deep-purple">
                          Primary Service
                        </label>
                        <select
                          value={formData.service}
                          onChange={(e) =>
                            setFormData({ ...formData, service: e.target.value })
                          }
                          className="w-full h-11 px-3.5 text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 transition-all font-sans cursor-pointer"
                        >
                          <option value="HVAC">HVAC &amp; Split AC Systems</option>
                          <option value="Cleanrooms">Industrial Cleanrooms &amp; AHU</option>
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
                      <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-deep-purple">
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
                        className="w-full p-3.5 text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 transition-all font-sans resize-y min-h-[96px]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="theme-btn-primary w-full h-12 text-xs sm:text-sm font-bold tracking-widest uppercase flex items-center justify-center gap-2 cursor-pointer transition-all shadow-pill group disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        "Sending Inquiry..."
                      ) : (
                        <>
                          <Send className="sm:h-4 sm:w-4 h-5 w-5 text-warm-cream group-hover:translate-x-0.5 transition-transform" />
                          <span>Send Inquiry</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
