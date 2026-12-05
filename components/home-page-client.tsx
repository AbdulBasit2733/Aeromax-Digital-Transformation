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
import { HeroSlideItem, ProductItem } from "@/lib/store";
import { SITE_CONFIG } from "@/lib/site-config";
import { SERVICE_CORRIDORS, SEO_FAQS } from "@/lib/seo";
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
  ChevronDown,
  HelpCircle,
} from "lucide-react";
import { CountUpStat } from "@/hooks/use-count-up";

export interface HomeServiceCardItem {
  number: string;
  slug: string;
  title: string;
  text: string;
}

interface HomePageClientProps {
  initialHeroSlides: HeroSlideItem[];
  initialServices: HomeServiceCardItem[];
  initialProducts: ProductItem[];
}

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

export function HomePageClient({
  initialHeroSlides,
  initialServices,
  initialProducts,
}: HomePageClientProps) {
  const { showSuccess, showError } = useFeedback();
  const [activeSlide, setActiveSlide] = useState(0);
  const [sliderProduct, setSliderProduct] = useState<ProductItem | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "HVAC",
    message: "",
    website_hp: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const heroSlides = initialHeroSlides;
  const services = initialServices;
  const commercialProducts = initialProducts;

  useEffect(() => {
    if (heroSlides.length === 0) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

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
          className="relative min-h-0 lg:min-h-[780px] pt-24 sm:pt-32 pb-16 sm:pb-24 overflow-hidden bg-warm-cream text-deep-purple flex items-center"
        >
          {/* Blueprint CAD Grid Overlay */}
          <div
            className="absolute inset-0 opacity-[0.07] pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(33, 13, 53, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.25) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
            aria-hidden="true"
          />

          {/* Full-Height Right-Side Background-Merged Slider Canvas */}
          <div className="absolute inset-y-0 right-0 w-full lg:w-1/2 overflow-hidden pointer-events-none select-none z-0">
            {/* Slides Cross-Fade Stack */}
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity motion-safe:transition-transform duration-1000 ease-in-out ${
                  idx === activeSlide
                    ? "opacity-85 scale-100"
                    : "opacity-0 scale-105 pointer-events-none"
                }`}
              >
                <Image
                  src={slide.image}
                  alt={`${slide.title} — MEP & Commercial HVAC Engineering in ${slide.location || "Chhatrapati Sambhajinagar (Aurangabad)"}`}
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

          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Column: Headlines & Action Hub */}
              <div className="w-full lg:col-span-7 space-y-5 sm:space-y-6 lg:pr-4 min-w-0">
                {/* Engineering Status Pill */}
                <div className="theme-badge max-w-full">
                  <span className="text-xs font-sans font-semibold truncate">
                    Certified MEP Consultants &amp; HVAC Contractors
                  </span>
                  <span
                    className="hidden sm:inline-block text-deep-purple/40"
                    aria-hidden="true"
                  >
                    /
                  </span>
                  <span className="hidden sm:inline-block text-xs font-sans font-bold">
                    Chhatrapati Sambhajinagar (Aurangabad)
                  </span>
                </div>

                {/* Main Architectural Headline */}
                <h1 className="text-3xl min-[390px]:text-4xl sm:text-6xl xl:text-7xl font-sans font-extrabold leading-[1.08] tracking-tight text-deep-purple break-words">
                  Precision MEP &amp; <br />
                  <span className="text-vibrant-purple">
                    Industrial HVAC.
                  </span>
                  <br />
                  Built to endure.
                </h1>

                {/* Engineering Subtitle */}
                <p className="text-sm sm:text-lg text-deep-purple/80 max-w-2xl leading-relaxed font-sans">
                  Turnkey MEP consulting, commercial VRF/VRV air conditioning,
                  pharma cleanroom AHUs, heavy mechanical piping, and industrial
                  electrical &amp; plumbing systems across Chhatrapati
                  Sambhajinagar (Aurangabad), Shendra DMIC, Waluj MIDC,
                  Chikalthana MIDC, Auric City, and Maharashtra.
                </p>

                {/* Primary Action Controls */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
                  <Link
                    href="/products"
                    className="theme-btn-primary min-h-[44px] flex items-center gap-2 px-5 sm:px-6 py-3 text-sm group cursor-pointer"
                  >
                    <span>Explore products</span>
                    <ArrowUpRight className="h-4 w-4 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:transition-transform" />
                  </Link>
                  <Link
                    href="/#contact"
                    className="theme-btn-outline min-h-[44px] inline-flex items-center gap-2 text-sm px-5 py-3 cursor-pointer"
                  >
                    <Compass className="h-4 w-4 text-vibrant-purple" />
                    <span>Consult MEP Engineer</span>
                  </Link>
                  <Link
                    href="/#services"
                    className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-deep-purple/80 hover:text-vibrant-purple px-2 py-2 transition-colors"
                  >
                    <Layers className="h-4 w-4 text-vibrant-purple" />
                    <span>Services</span>
                  </Link>
                </div>

                {/* Micro CAD Technical Specs Bar */}
                <div className="pt-5 border-t border-deep-purple/15 flex flex-wrap items-center gap-y-2.5 gap-x-6 text-xs font-sans text-deep-purple/80 font-semibold">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-vibrant-purple shrink-0" />
                    <span>NBC &amp; ISHRAE compliant</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Gauge className="h-4 w-4 text-vibrant-purple shrink-0" />
                    <span>450 PSI leak-tested</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-vibrant-purple shrink-0" />
                    <span>Inverter VRF &amp; cleanroom systems</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Floating Industrial CAD Telemetry HUD & Interactive Slider Controls */}
              <div className="w-full lg:col-span-5 relative mt-4 lg:mt-0 min-h-[380px] sm:min-h-[480px] flex flex-col justify-between min-w-0">
                {heroSlides.length > 0 && (
                  <>
                    {/* Top Architectural Telemetry Tag */}
                    {(heroSlides[activeSlide]?.dwg ||
                      heroSlides[activeSlide]?.badge) && (
                      <div className="flex flex-wrap items-center justify-between text-xs gap-2 sm:gap-3">
                        {heroSlides[activeSlide]?.dwg ? (
                          <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-deep-purple/15 flex items-center gap-2 shadow-card">
                            <Activity className="h-3.5 w-3.5 text-vibrant-purple" />
                            <span className="font-mono text-xs font-bold text-deep-purple">
                              {heroSlides[activeSlide]?.dwg}
                            </span>
                          </div>
                        ) : (
                          <div />
                        )}
                        {heroSlides[activeSlide]?.badge ? (
                          <div className="theme-badge shadow-sm">
                            <span>{heroSlides[activeSlide]?.badge}</span>
                          </div>
                        ) : null}
                      </div>
                    )}

                    {/* Middle Floating Telemetry HUD Cards */}
                    {((heroSlides[activeSlide]?.metric1Label &&
                      heroSlides[activeSlide]?.metric1Val) ||
                      (heroSlides[activeSlide]?.metric2Label &&
                        heroSlides[activeSlide]?.metric2Val)) && (
                      <div className="my-auto py-5 space-y-3.5">
                        {/* Floating HUD Pill 1 (Top-Right aligned) */}
                        {heroSlides[activeSlide]?.metric1Label &&
                          heroSlides[activeSlide]?.metric1Val && (
                            <div className="theme-card p-3.5 shadow-card space-y-1 max-w-[260px] ml-auto transition-colors duration-300">
                              <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-soft-lavender text-deep-purple shrink-0">
                                  <Wind className="h-4 w-4" />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-[11px] font-sans text-deep-purple/70 font-semibold truncate">
                                    {heroSlides[activeSlide]?.metric1Label}
                                  </div>
                                  <div className="text-xs font-extrabold text-deep-purple font-mono truncate">
                                    {heroSlides[activeSlide]?.metric1Val}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                        {/* Floating HUD Pill 2 (Bottom-Left aligned) */}
                        {heroSlides[activeSlide]?.metric2Label &&
                          heroSlides[activeSlide]?.metric2Val && (
                            <div className="theme-card p-3.5 shadow-card flex items-center gap-3 max-w-[270px] mr-auto transition-colors duration-300">
                              <div className="p-2 rounded-xl bg-soft-lavender text-deep-purple shrink-0">
                                <Gauge className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-sans text-deep-purple/70 font-semibold truncate">
                                  {heroSlides[activeSlide]?.metric2Label}
                                </div>
                                <div className="text-xs font-extrabold text-deep-purple font-mono truncate">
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
                            <div className="truncate">
                              <div className="font-sans font-bold text-deep-purple text-sm sm:text-base truncate group-hover:text-vibrant-purple transition-colors">
                                {heroSlides[activeSlide]?.title}
                              </div>
                              {heroSlides[activeSlide]?.type && (
                                <div className="text-xs font-sans text-deep-purple/70 truncate">
                                  {heroSlides[activeSlide]?.type}
                                </div>
                              )}
                            </div>
                            <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:transition-transform shrink-0 ml-1" />
                          </Link>
                        ) : (
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="truncate">
                              <div className="font-sans font-bold text-deep-purple text-sm sm:text-base truncate">
                                {heroSlides[activeSlide]?.title}
                              </div>
                              {heroSlides[activeSlide]?.type && (
                                <div className="text-xs font-sans text-deep-purple/70 truncate">
                                  {heroSlides[activeSlide]?.type}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs font-mono text-deep-purple/70 mr-1 font-bold">
                            {heroSlides[activeSlide]?.id}/
                            {String(heroSlides.length).padStart(2, "0")}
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
                            className="p-2 rounded-full border border-deep-purple/20 text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple hover:bg-soft-lavender/30 transition-colors cursor-pointer"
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
                            className="p-2 rounded-full border border-deep-purple/20 text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple hover:bg-soft-lavender/30 transition-colors cursor-pointer"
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
                              className={`h-1.5 rounded-full transition-colors duration-300 ${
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
            <div className="mt-12 sm:mt-16 pt-8 border-t border-deep-purple/15 grid grid-cols-1 min-[375px]:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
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
                  Chikalthana MIDC, Waluj &amp; Shendra DMIC installations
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
                  Complete 450 PSI nitrogen pressure testing &amp; zero-leak assurance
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
                  On-Time MEP Commissioning
                </div>
                <p className="text-[11px] text-deep-purple/70 leading-normal">
                  Turnkey handover on schedule with OEM-certified sign-off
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
          subText="MEP Consultants & Contractors"
        />

        {/* SECTION 01: ABOUT US */}
        <section
          id="about"
          className="section-pad bg-warm-cream text-deep-purple relative overflow-hidden"
        >
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-3xl sm:text-5xl font-sans font-extrabold text-deep-purple leading-tight">
                  Engineering with <br />
                  <span className="text-deep-purple/60">intention.</span>
                </h2>
                <p className="pt-1 text-xs sm:text-sm font-sans text-deep-purple/70 font-medium">
                  Trusted MEP Consultants in Chhatrapati Sambhajinagar
                  (Aurangabad) • NBC &amp; ISHRAE Certified
                </p>
              </div>
              <div className="lg:col-span-7 space-y-6 text-deep-purple/80 leading-relaxed text-base sm:text-lg">
                <p className="text-deep-purple font-semibold leading-relaxed font-sans">
                  We believe the best MEP engineering is felt before it is seen.
                  It is the confidence in power and piping infrastructure, the
                  precision of industrial climate control, and the quiet
                  assurance that every mechanical, electrical, and plumbing
                  detail has been engineered to code.
                </p>
                <p className="font-sans">
                  As full-service MEP consultants and turnkey HVAC contractors
                  serving Chhatrapati Sambhajinagar (Aurangabad), Waluj MIDC,
                  Chikalthana MIDC, Shendra DMIC, and Auric Smart City, Aeromax
                  combines thermodynamic load modeling, CAD coordination, and
                  disciplined site execution to build facilities that endure.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-deep-purple/15 text-sm font-sans text-deep-purple/90">
                  <div className="theme-card p-4 flex items-start gap-3">
                    <span className="text-vibrant-purple font-mono font-bold text-xs pt-0.5">
                      01
                    </span>
                    <span className="font-medium">
                      Carrier E20-II cooling load calculation, MEP BOQ &amp; CAD
                      duct/pipe design
                    </span>
                  </div>
                  <div className="theme-card p-4 flex items-start gap-3">
                    <span className="text-vibrant-purple font-mono font-bold text-xs pt-0.5">
                      02
                    </span>
                    <span className="font-medium">
                      450 PSI nitrogen leak-proof testing, balancing &amp;
                      turnkey commissioning
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/#approach"
                    className="inline-flex items-center gap-2 text-sm font-sans font-bold text-deep-purple border-b-2 border-vibrant-purple pb-1 hover:text-vibrant-purple transition-colors group"
                  >
                    <span>Our engineering methodology</span>
                    <ArrowUpRight className="h-4 w-4 text-vibrant-purple motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:transition-transform" />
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
          subText="Turnkey MEP & HVAC Disciplines"
        />

        {/* SECTION 02: SERVICES */}
        <section
          id="services"
          className="section-pad bg-warm-cream text-deep-purple relative"
        >
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-4">
              <div>
                <h2 className="text-3xl sm:text-5xl font-sans font-extrabold text-deep-purple">
                  MEP expertise that <br />
                  <span className="text-deep-purple/60">moves you forward.</span>
                </h2>
              </div>
              <p className="text-sm sm:text-base text-deep-purple/75 max-w-md leading-relaxed font-sans">
                Integrated mechanical, electrical, plumbing, commercial VRF/VRV
                HVAC, and green energy consulting engineered for peak
                efficiency and full NBC &amp; ISHRAE compliance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {services.map((service) => (
                <Link
                  key={service.number}
                  href={`/services/${service.slug}`}
                  className="theme-card p-6 sm:p-8 flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-vibrant-purple">
                        {service.number}
                      </span>
                      <div className="p-3 rounded-2xl bg-warm-cream border border-deep-purple/15 text-deep-purple group-hover:bg-vibrant-purple group-hover:text-warm-cream transition-colors shadow-sm">
                        {getServiceIcon(service.slug)}
                      </div>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-sans font-bold text-deep-purple group-hover:text-vibrant-purple transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-sm text-deep-purple/75 leading-relaxed font-sans">
                      {service.text}
                    </p>
                  </div>
                  <div className="pt-5 mt-5 border-t border-deep-purple/10 flex items-center justify-between text-xs font-sans font-bold text-deep-purple/75 group-hover:text-deep-purple transition-colors">
                    <span>View scope &amp; standards</span>
                    <ArrowUpRight className="h-4 w-4 text-vibrant-purple motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:transition-transform" />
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
          subText="Commercial HVAC & VRF Equipment"
        />

        {/* SECTION 03: COMMERCIAL PRODUCTS */}
        <section
          id="products"
          className="section-pad bg-warm-cream text-deep-purple relative"
        >
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 sm:mb-12 gap-4">
              <div>
                <h2 className="text-3xl sm:text-5xl font-sans font-extrabold text-deep-purple">
                  Engineered for performance.
                </h2>
              </div>
              <Link
                href="/products"
                className="theme-btn-outline self-start sm:self-auto px-5 py-2.5 text-xs sm:text-sm min-h-[42px]"
              >
                <span>View all products</span>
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
                        alt={`${product.title} — ${product.brand} ${product.category} in Chhatrapati Sambhajinagar (Aurangabad)`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />

                      {/* Top Overlay Badges */}
                      <div className="absolute top-3 sm:top-4 inset-x-3 sm:inset-x-4 flex items-center justify-between gap-2 pointer-events-none z-10">
                        <span className="bg-white/95 backdrop-blur-md border border-deep-purple/15 px-2.5 py-1 rounded-full text-xs font-mono text-deep-purple font-bold shadow-sm shrink-0">
                          #{idx + 1}
                        </span>
                        {product.brand && (
                          <span className="theme-badge !py-1 !px-2.5 text-xs shadow-sm truncate max-w-[60%]">
                            {product.brand}
                          </span>
                        )}
                      </div>

                      {hasMultipleImages && (
                        <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md border border-deep-purple/15 px-2.5 py-1 rounded-full text-xs font-sans text-deep-purple font-semibold flex items-center gap-1 shadow-sm z-10">
                          <Camera className="h-3.5 w-3.5 text-vibrant-purple" />
                          <span>{product.images!.length} photos</span>
                        </div>
                      )}
                    </div>
                    <Link
                      href={`/products/${product.slug}`}
                      className="p-4 sm:p-5 md:p-6 min-w-0 flex-1 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <span className="text-xs font-sans font-semibold text-vibrant-purple truncate block">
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
                      <div className="pt-4 border-t border-deep-purple/10 flex items-center justify-between gap-2 text-xs font-sans text-deep-purple/80 min-w-0">
                        <span className="flex items-center gap-1 text-emerald-700 font-semibold truncate min-w-0">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{product.warranty}</span>
                        </span>
                        <span className="flex items-center gap-1 text-deep-purple font-bold group-hover:text-vibrant-purple motion-safe:group-hover:translate-x-0.5 motion-safe:transition-transform shrink-0">
                          <span>View details</span>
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
        <section
          id="approach"
          className="section-pad bg-warm-cream text-deep-purple relative"
        >
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-10 sm:mb-12">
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
                  disciplined on-site verification across every industrial and
                  commercial MEP package.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 pt-8 border-t border-deep-purple/10">
              <div className="theme-card p-5 sm:p-6 space-y-3 relative group">
                <div className="flex items-center justify-between pb-3 border-b border-deep-purple/10">
                  <span className="text-xs font-mono font-bold text-vibrant-purple">
                    01 / Site visit &amp; MEP audit
                  </span>
                </div>
                <h3 className="text-xl font-sans font-bold text-deep-purple">
                  Listen &amp; Model
                </h3>
                <p className="text-sm text-deep-purple/75 leading-relaxed font-sans">
                  Every project begins with evaluating architectural
                  constraints, electrical &amp; utility loads, and sensible/latent
                  heat-gain calculations with certified Carrier E20-II modeling.
                </p>
              </div>

              <div className="theme-card p-5 sm:p-6 space-y-3 relative group">
                <div className="flex items-center justify-between pb-3 border-b border-deep-purple/10">
                  <span className="text-xs font-mono font-bold text-vibrant-purple">
                    02 / CAD design &amp; BOQ
                  </span>
                </div>
                <h3 className="text-xl font-sans font-bold text-deep-purple">
                  Calculate &amp; Route
                </h3>
                <p className="text-sm text-deep-purple/75 leading-relaxed font-sans">
                  We prepare clash-free MEP layout drawings, refrigerant and
                  hydronic piping routes, HT/LT cable schedules, and itemized
                  BOQs before mobilizing on site.
                </p>
              </div>

              <div className="theme-card p-5 sm:p-6 space-y-3 relative group">
                <div className="flex items-center justify-between pb-3 border-b border-deep-purple/10">
                  <span className="text-xs font-mono font-bold text-vibrant-purple">
                    03 / Installation &amp; testing
                  </span>
                </div>
                <h3 className="text-xl font-sans font-bold text-deep-purple">
                  Commission &amp; Sign-off
                </h3>
                <p className="text-sm text-deep-purple/75 leading-relaxed font-sans">
                  We pressure-test all pipelines at 450 PSI nitrogen, balance
                  CFM airflow and acoustic levels, and deliver complete
                  as-built documentation with OEM warranty registration.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* DIVIDER 06: APPROACH -> SERVICE CORRIDORS & FAQ */}
        <SectionDivider
          sectionNumber="06"
          label="Regional MEP Coverage"
          icon={MapPin}
          subText="Chhatrapati Sambhajinagar & Maharashtra"
        />

        {/* SECTION 05: REGIONAL SERVICE CORRIDORS & ENGINEERING FAQ (LOCAL SEO AUTHORITY) */}
        <section
          id="regions"
          className="section-pad bg-warm-cream text-deep-purple relative border-t border-deep-purple/10"
        >
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 space-y-14 sm:space-y-16">
            {/* Part A: Industrial & Commercial Service Corridors */}
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
                <div className="lg:col-span-6 space-y-3">
                  <div className="theme-badge text-xs">
                    <span>Local On-Site MEP &amp; HVAC Engineering</span>
                  </div>
                  <h2 className="text-3xl sm:text-5xl font-sans font-extrabold text-deep-purple leading-tight">
                    Serving Chhatrapati Sambhajinagar{" "}
                    <span className="text-vibrant-purple">(Aurangabad)</span>{" "}
                    &amp; MIDC hubs.
                  </h2>
                </div>
                <div className="lg:col-span-6">
                  <p className="text-sm sm:text-base text-deep-purple/75 leading-relaxed font-sans">
                    Looking for experienced MEP consultants near you? Our field
                    engineering teams deploy directly across Chhatrapati
                    Sambhajinagar (formerly Aurangabad) and Maharashtra&apos;s
                    key DMIC and MIDC industrial estates for rapid site surveys,
                    tender consulting, and turnkey execution.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
                {SERVICE_CORRIDORS.map((corridor, idx) => (
                  <div
                    key={corridor.zone}
                    className="theme-card p-5 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-vibrant-purple">
                          ZONE {String(idx + 1).padStart(2, "0")}
                        </span>
                        <MapPin className="h-4 w-4 text-vibrant-purple shrink-0" />
                      </div>
                      <h3 className="text-base font-sans font-bold text-deep-purple leading-snug">
                        {corridor.zone}
                      </h3>
                      <p className="text-[11px] font-mono font-semibold text-deep-purple/60">
                        {corridor.region}
                      </p>
                    </div>
                    <p className="text-xs text-deep-purple/75 leading-relaxed font-sans pt-3 border-t border-deep-purple/10">
                      {corridor.focus}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Part B: Frequently Asked Questions (Matches FAQPage JSON-LD) */}
            <div
              id="faq"
              className="pt-10 sm:pt-12 border-t border-deep-purple/15 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
            >
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-vibrant-purple">
                  <HelpCircle className="h-4 w-4" />
                  <span>Technical Consultation FAQ</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-sans font-extrabold text-deep-purple leading-tight">
                  Common questions about our MEP &amp; HVAC consulting.
                </h2>
                <p className="text-sm text-deep-purple/75 leading-relaxed font-sans">
                  Clear answers on scope, compliance codes, commercial VRF/cleanroom
                  sizing, and regional industrial project support across
                  Chhatrapati Sambhajinagar (Aurangabad) and Maharashtra.
                </p>
              </div>

              <div className="lg:col-span-7 space-y-3">
                {SEO_FAQS.map((faq, idx) => (
                  <details
                    key={idx}
                    open={idx === 0}
                    className="group bg-white border border-deep-purple/15 rounded-2xl p-4 sm:p-5 shadow-card open:border-vibrant-purple/50 transition-colors"
                  >
                    <summary className="flex items-start justify-between gap-4 cursor-pointer list-none font-sans font-bold text-sm sm:text-base text-deep-purple">
                      <span>{faq.question}</span>
                      <ChevronDown className="h-4 w-4 text-vibrant-purple shrink-0 mt-1 transition-transform duration-200 group-open:rotate-180" />
                    </summary>
                    <p className="mt-3 pt-3 border-t border-deep-purple/10 text-xs sm:text-sm text-deep-purple/80 leading-relaxed font-sans">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* DIVIDER 07: REGIONS & FAQ -> CONTACT DESK */}
        <SectionDivider
          sectionNumber="07"
          label="Project Consultation"
          icon={ShieldCheck}
          subText="Technical RFQ Desk"
        />

        {/* SECTION 06: INTERACTIVE CONTACT & INQUIRY FORM */}
        <section
          id="contact"
          className="py-12 sm:py-16 md:py-20 lg:py-24 bg-mist/60 border-t border-deep-purple/10 text-deep-purple relative overflow-hidden"
        >
          {/* Blueprint CAD Grid Overlay */}
          <div
            className="absolute inset-0 opacity-[0.045] pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(33, 13, 53, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.3) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
            aria-hidden="true"
          />

          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Column: Heading & Clean Contact Channels */}
              <div className="w-full lg:col-span-5 space-y-6">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-extrabold text-deep-purple leading-tight tracking-tight">
                  Let&apos;s build <br className="hidden sm:inline" />
                  something{" "}
                  <span className="text-vibrant-purple">lasting.</span>
                </h2>
                <p className="text-sm sm:text-base text-deep-purple/80 leading-relaxed max-w-xl font-sans">
                  Planning an industrial MEP package, pharma cleanroom AHU, or
                  commercial VRF/HVAC system in Chhatrapati Sambhajinagar
                  (Aurangabad) or across Maharashtra? Submit your project
                  specifications directly to our senior MEP consulting desk.
                </p>

                {/* Ruled Contact Directory */}
                <div className="border-t border-b border-deep-purple/15 divide-y divide-deep-purple/12">
                  <a
                    href={`tel:${SITE_CONFIG.phone.replace(/[^0-9+]/g, "")}`}
                    className="py-3.5 flex items-center gap-3.5 group hover:bg-white/50 px-2 -mx-2 rounded-xl transition-colors"
                  >
                    <div className="p-2.5 rounded-xl bg-white border border-deep-purple/15 text-vibrant-purple shrink-0">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-sans font-semibold text-deep-purple/65">
                        Direct phone consultation
                      </div>
                      <div className="text-sm font-bold text-deep-purple group-hover:text-vibrant-purple mt-0.5 flex items-center gap-1.5 font-mono transition-colors truncate">
                        <span>{SITE_CONFIG.phone}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:transition-transform shrink-0" />
                      </div>
                    </div>
                  </a>

                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="py-3.5 flex items-center gap-3.5 group hover:bg-white/50 px-2 -mx-2 rounded-xl transition-colors"
                  >
                    <div className="p-2.5 rounded-xl bg-white border border-deep-purple/15 text-vibrant-purple shrink-0">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-sans font-semibold text-deep-purple/65">
                        Engineering inquiries
                      </div>
                      <div className="text-sm font-bold text-deep-purple group-hover:text-vibrant-purple truncate mt-0.5 flex items-center gap-1.5 font-sans transition-colors">
                        <span className="truncate">{SITE_CONFIG.email}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:transition-transform shrink-0" />
                      </div>
                    </div>
                  </a>

                  <div className="py-3.5 flex items-center gap-3.5 px-2 -mx-2">
                    <div className="p-2.5 rounded-xl bg-white border border-deep-purple/15 text-vibrant-purple shrink-0">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-sans font-semibold text-deep-purple/65">
                        Operational facilities
                      </div>
                      <div className="text-sm font-bold text-deep-purple leading-snug mt-0.5 font-sans">
                        Shendra DMIC &amp; Chikalthana MIDC, Chhatrapati
                        Sambhajinagar (Aurangabad), MH
                      </div>
                    </div>
                  </div>

                  <div className="py-3.5 flex items-center gap-3.5 px-2 -mx-2">
                    <div className="p-2.5 rounded-xl bg-white border border-deep-purple/15 text-vibrant-purple shrink-0">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-sans font-semibold text-deep-purple/65">
                        Turnaround time
                      </div>
                      <div className="text-sm font-bold text-deep-purple leading-snug mt-0.5 font-sans">
                        Technical review and response within 24 hours
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Inquiry Form Card */}
              <div className="w-full lg:col-span-7 bg-warm-cream p-5 sm:p-7 md:p-9 rounded-3xl sm:rounded-[2rem] shadow-card border-2 border-deep-purple text-deep-purple">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-deep-purple/15 mb-6">
                  <div>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-sans font-bold text-deep-purple">
                      MEP &amp; HVAC consultation
                    </h3>
                    <p className="text-xs text-deep-purple/70 mt-1 font-sans">
                      Fill out your parameters below and our engineering desk
                      will respond promptly.
                    </p>
                  </div>
                  <div className="self-start sm:self-auto theme-badge text-xs shadow-sm">
                    100% confidential
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Anti-spam Bot Honeypot */}
                  <div
                    className="hidden"
                    aria-hidden="true"
                    style={{ display: "none" }}
                  >
                    <label htmlFor="website_hp">Leave this field empty</label>
                    <input
                      id="website_hp"
                      name="website_hp"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website_hp}
                      onChange={(e) =>
                        setFormData({ ...formData, website_hp: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-sans font-semibold text-deep-purple">
                        Full name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="e.g. Sunil Deshmukh"
                        className="w-full h-11 px-3.5 text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 transition-colors font-sans"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-sans font-semibold text-deep-purple">
                        Corporate email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="e.g. s.deshmukh@company.com"
                        className="w-full h-11 px-3.5 text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 transition-colors font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-sans font-semibold text-deep-purple">
                        Contact number
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder="+91 98000 00000"
                        className="w-full h-11 px-3.5 text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 transition-colors font-sans"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-sans font-semibold text-deep-purple">
                        Primary service
                      </label>
                      <select
                        value={formData.service}
                        onChange={(e) =>
                          setFormData({ ...formData, service: e.target.value })
                        }
                        className="w-full h-11 px-3.5 text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 transition-colors font-sans cursor-pointer"
                      >
                        <option value="HVAC">
                          HVAC, VRF &amp; Split AC Systems
                        </option>
                        <option value="MEP Consulting">
                          Turnkey MEP Consulting &amp; Design
                        </option>
                        <option value="Cleanrooms">
                          Industrial Cleanrooms &amp; AHU
                        </option>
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
                    <label className="text-xs font-sans font-semibold text-deep-purple">
                      Project scope &amp; location *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Outline your building size, location (e.g. Shendra DMIC / Waluj MIDC, Chhatrapati Sambhajinagar), tonnage/HP requirement, or project timeline..."
                      className="w-full p-3.5 text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 transition-colors font-sans resize-y min-h-[96px]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="theme-btn-primary w-full h-12 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-pill group disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      "Sending inquiry..."
                    ) : (
                      <>
                        <Send className="h-4 w-4 text-warm-cream motion-safe:group-hover:translate-x-0.5 motion-safe:transition-transform" />
                        <span>Send inquiry</span>
                      </>
                    )}
                  </button>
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
