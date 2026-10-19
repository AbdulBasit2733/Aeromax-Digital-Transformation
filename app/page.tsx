"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { useFeedback } from "@/context/feedback-context";
import { submitInquiryAction } from "@/actions/inquiries";
import {
  ArrowUpRight,
  Send,
  MapPin,
  Mail,
  Clock,
  Wind,
  Activity,
  Layers,
  Compass,
  Gauge,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const services = [
  {
    number: "01",
    slug: "mechanical",
    title: "Mechanical",
    text: "Advanced mechanical systems designed for efficiency, durability, and seamless integration across diverse engineering applications.",
  },
  {
    number: "02",
    slug: "electrical",
    title: "Electrical",
    text: "Reliable electrical installations and systems tailored to power modern infrastructure with safety and energy efficiency.",
  },
  {
    number: "03",
    slug: "plumbing",
    title: "Plumbing",
    text: "Comprehensive plumbing solutions for water supply, drainage, and sanitation, ensuring reliability and compliance with industry standards.",
  },
  {
    number: "04",
    slug: "hvac",
    title: "HVAC",
    text: "Cutting-edge HVAC solutions for optimal climate control, energy efficiency, and indoor air quality in residential and commercial spaces.",
  },
  {
    number: "05",
    slug: "green-environment-solutions",
    title: "Green Environment Solutions",
    text: "Eco-friendly solutions promoting sustainability through renewable energy, resource conservation, waste reduction, and energy-efficient technologies.",
  },
];

const projects = [
  {
    slug: "abs-airtech",
    title: "ABS Airtech",
    type: "88 HP Midea VRF System",
    location: "Chikaltha MIDC, Aurangabad",
    image: "/aeromax-hero.png",
  },
  {
    slug: "nathfoil-project",
    title: "Nathfoil Project",
    type: "76 HP Bluestar VRF System",
    location: "Shendra DMIC, Auric City, Aurangabad",
    image: "/aeromax-hero.png",
  },
  {
    slug: "warren-remedies-pvt-ltd",
    title: "Warren Remedies Pvt. Ltd.",
    type: "66 HP Carrier VRF System",
    location: "Shendra DMIC, Auric City, Aurangabad",
    image: "/aeromax-hero.png",
  },
];

export default function Home() {
  const { showSuccess, showError } = useFeedback();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "HVAC",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await submitInquiryAction(formData);

      if (!res.success) {
        showError({
          title: res.retryAfter ? "Rate Limit Exceeded" : "Submission Failed",
          message: res.error || "Unable to send your inquiry. Please try again shortly.",
          details: res.retryAfter ? `Retry allowed in ${res.retryAfter} seconds.` : undefined,
        });
      } else {
        showSuccess({
          title: "Inquiry Successfully Dispatched",
          message: res.data?.message || "Thank you. Our engineering team will review your specifications and contact you shortly.",
        });
        setFormData({
          name: "",
          email: "",
          phone: "",
          service: "HVAC",
          message: "",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Connection Error",
        message: "Network request failed. Please check your connection and try again.",
        details: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsSubmitting(false);
    }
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
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[480px] bg-[#d99a36]/10 blur-[140px] pointer-events-none rounded-full" />
          <div className="absolute top-1/3 right-10 w-[420px] h-[340px] bg-blue-500/10 blur-[130px] pointer-events-none rounded-full" />

          {/* Technical Blueprint Perimeter Coordinate Markers */}
          <div className="absolute top-24 left-8 hidden xl:flex items-center gap-3 text-[10px] font-mono tracking-widest text-slate-500 select-none">
            <span className="text-[#d99a36] font-bold">+</span>
            <span>SYS_ID // AMX-ENG-MH</span>
            <span>•</span>
            <span>COORD: 19°53&apos;47&quot;N 75°23&apos;54&quot;E</span>
            <span>•</span>
            <span>DATUM: WGS84</span>
          </div>

          <div className="absolute top-24 right-8 hidden xl:flex items-center gap-3 text-[10px] font-mono tracking-widest text-slate-500 select-none">
            <span>GRID: ZONE-43N</span>
            <span>•</span>
            <span>SPEC: MEP-HVAC-VRF-REV4</span>
            <span className="text-[#d99a36] font-bold">+</span>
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
                  <span className="hidden sm:inline-block text-slate-600">•</span>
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
                  Aeromax Engineering executes end-to-end commercial VRF climate systems, heavy mechanical pipe routing, and industrial electrical installations engineered with zero-leak nitrogen pressure testing and thermal modeling.
                </p>

                {/* Primary Action Controls */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/projects"
                    className="button button-amber flex items-center gap-2.5 shadow-lg shadow-[#d99a36]/20 group px-6 py-3.5"
                  >
                    <span>Explore Commissioned Projects</span>
                    <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                  <Link
                    href="/#contact"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white px-5 py-3.5 rounded bg-[#1e253d] border border-slate-700 hover:border-[#d99a36] hover:bg-[#252f4e] transition-all"
                  >
                    <Compass className="h-4 w-4 text-[#d99a36]" />
                    <span>Request Engineering Audit</span>
                  </Link>
                  <Link
                    href="/#services"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-[#d99a36] py-2 transition-colors ml-1"
                  >
                    <Layers className="h-3.5 w-3.5 text-[#d99a36]" />
                    <span>Capabilities</span>
                  </Link>
                </div>

                {/* Micro CAD Technical Specs Bar */}
                <div className="pt-6 border-t border-slate-800/80 flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] font-mono text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#d99a36]" />
                    <span>ISO 9001:2015 Standards</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-blue-400" />
                    <span>450 PSI Nitrogen Verified</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-amber-400" />
                    <span>High-COP Inverter Tech</span>
                  </div>
                </div>
              </div>

              {/* Right Column: High-Tech Blueprint Framing & Live Telemetry HUD */}
              <div className="w-full lg:col-span-5 relative mt-6 lg:mt-0">
                {/* Architectural Blueprint Visual Frame */}
                <div className="relative mx-auto w-full max-w-md lg:max-w-none">
                  {/* Decorative Corner Bracket Markers */}
                  <div className="absolute -top-3 -left-3 w-6 h-6 border-t-2 border-l-2 border-[#d99a36] z-20 pointer-events-none" />
                  <div className="absolute -top-3 -right-3 w-6 h-6 border-t-2 border-r-2 border-[#d99a36] z-20 pointer-events-none" />
                  <div className="absolute -bottom-3 -left-3 w-6 h-6 border-b-2 border-l-2 border-[#d99a36] z-20 pointer-events-none" />
                  <div className="absolute -bottom-3 -right-3 w-6 h-6 border-b-2 border-r-2 border-[#d99a36] z-20 pointer-events-none" />

                  {/* Main Project Visual Container */}
                  <div className="relative h-[430px] sm:h-[490px] rounded-2xl overflow-hidden shadow-2xl border border-slate-700/80 group bg-[#161c30]">
                    <Image
                      src="/aeromax-hero.png"
                      alt="Aeromax commercial HVAC and MEP industrial engineering"
                      fill
                      priority
                      className="object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
                    />
                    {/* Gradient Overlay for Depth */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0e1220] via-transparent to-black/30 opacity-85" />

                    {/* Top Architectural Badge */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-xs z-10">
                      <div className="bg-[#131726]/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/80 flex items-center gap-2">
                        <Activity className="h-3.5 w-3.5 text-[#d99a36]" />
                        <span className="font-mono text-[10px] uppercase font-bold text-slate-200 tracking-wider">
                          DWG // VRF-MIDC-01
                        </span>
                      </div>
                      <div className="bg-[#d99a36] text-[#131726] font-mono text-[10px] font-bold px-2.5 py-1 rounded tracking-wider uppercase shadow-xs">
                        LIVE SPEC
                      </div>
                    </div>

                    {/* Floating Telemetry HUD Card 1 (Thermal / VRF Capacity) */}
                    <div className="absolute top-20 right-4 sm:-right-4 z-20 bg-[#131726]/90 backdrop-blur-md border border-slate-700/90 p-3 rounded-xl shadow-2xl space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <div className="p-1.5 rounded-md bg-[#d99a36]/20 text-[#d99a36]">
                          <Wind className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <div className="text-[10px] font-mono text-slate-400 uppercase">Thermal COP</div>
                          <div className="text-xs font-bold text-white font-mono">4.8 High-Efficiency</div>
                        </div>
                      </div>
                    </div>

                    {/* Floating Telemetry HUD Card 2 (Pressure & Delivery) */}
                    <div className="absolute bottom-20 left-4 sm:-left-4 z-20 bg-[#131726]/90 backdrop-blur-md border border-slate-700/90 p-3.5 rounded-xl shadow-2xl flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                        <Gauge className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-[10px] font-mono text-slate-400 uppercase">Hold Pressure</div>
                        <div className="text-sm font-bold text-white font-mono">450 PSI • Nitrogen Held</div>
                      </div>
                    </div>

                    {/* Bottom Blueprint Spec Footer Strip */}
                    <div className="absolute bottom-0 inset-x-0 bg-[#0e1220]/95 backdrop-blur-md border-t border-slate-800 p-4 flex items-center justify-between text-xs z-10">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-[#d99a36]" />
                        <span className="font-serif text-slate-200">
                          ABS Airtech &amp; Nathfoil Facilities
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 tracking-wider uppercase">
                        Aurangabad, India
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Engineering Performance Telemetry Strip */}
            <div className="mt-16 pt-8 border-t border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-serif text-[#d99a36]">230+ HP</span>
                </div>
                <div className="text-xs font-semibold text-white">Delivered VRF Capacity</div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Chikaltha MIDC &amp; Shendra DMIC commercial installations
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-serif text-[#d99a36]">450 PSI</span>
                </div>
                <div className="text-xs font-semibold text-white">Nitrogen Pressure Tested</div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Zero-leak assurance across commercial refrigerant piping
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-serif text-[#d99a36]">100%</span>
                </div>
                <div className="text-xs font-semibold text-white">On-Time Commissioning</div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Turnaround on schedule with manufacturer-certified sign-off
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-serif text-[#d99a36]">&lt;0.5 mm</span>
                </div>
                <div className="text-xs font-semibold text-white">Structural Alignment</div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Vibration isolation and precision leveling on heavy rooftops
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 01: ABOUT US */}
        <section id="about" className="section-light section-pad bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="section-label text-[#d99a36] mb-4">01 / Who We Are</div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <h2 className="text-3xl sm:text-5xl font-serif font-normal text-[#1d2339] leading-tight">
                  Engineering with <br />
                  <span className="text-slate-500">intention.</span>
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-6 text-slate-600 leading-relaxed text-base sm:text-lg">
                <p className="text-slate-800 font-medium leading-relaxed">
                  We believe the best engineering is felt before it is seen. It is the confidence in a structure, the ease of climate control, and the quiet assurance that every single detail has been considered.
                </p>
                <p>
                  From complex industrial infrastructure in Aurangabad MIDC and Auric Smart City to purposeful commercial spaces, Aeromax brings technical rigour, precision calculation, and execution excellence together to build systems that stand the test of time.
                </p>
                <div className="pt-2">
                  <Link
                    href="/#approach"
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1d2339] border-b-2 border-[#d99a36] pb-1 hover:text-[#d99a36] transition-colors"
                  >
                    Discover Our Approach <ArrowUpRight className="h-4 w-4 text-[#d99a36]" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 02: SERVICES */}
        <section id="services" className="section-mist section-pad bg-[#f1f5f9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <div className="section-label text-[#d99a36] mb-2">02 / What We Do</div>
                <h2 className="text-3xl sm:text-5xl font-serif font-normal text-[#1d2339]">
                  Expertise that <br />
                  <span className="text-slate-500">moves you forward.</span>
                </h2>
              </div>
              <p className="text-sm text-slate-500 max-w-sm mt-4 md:mt-0 leading-relaxed">
                Integrated mechanical, electrical, and HVAC services engineered for peak energy efficiency and durability.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <Link
                  key={service.number}
                  href={`/services/${service.slug}`}
                  className="bg-white p-8 rounded-lg border border-slate-200 hover:border-amber-400 hover:shadow-lg transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <span className="text-xs font-mono font-bold text-[#d99a36] tracking-widest">
                      {service.number}
                    </span>
                    <h3 className="text-2xl font-serif font-normal text-[#1d2339] group-hover:text-[#d99a36] transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {service.text}
                    </p>
                  </div>
                  <div className="pt-6 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-[#1d2339] transition-colors">
                    <span>Learn Capability</span>
                    <ArrowUpRight className="h-4 w-4 text-[#d99a36] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 03: SELECTED PROJECTS */}
        <section id="projects" className="section-dark section-pad bg-[#1d2339] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
              <div>
                <div className="section-label text-[#d99a36] mb-2">03 / Selected Work</div>
                <h2 className="text-3xl sm:text-5xl font-serif font-normal">
                  Made to matter.
                </h2>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d99a36] hover:underline mt-4 sm:mt-0"
              >
                View All Projects <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {projects.map((project, idx) => (
                <Link
                  key={project.title}
                  href={`/projects/${project.slug}`}
                  className="group bg-[#252d49] rounded-xl overflow-hidden border border-slate-700/80 hover:border-amber-400/80 transition-all flex flex-col"
                >
                  <div className="relative h-64 w-full overflow-hidden">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4 bg-[#1d2339]/80 backdrop-blur-sm px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider text-amber-300">
                      Project 0{idx + 1}
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                        {project.type}
                      </span>
                      <h3 className="text-xl font-serif font-normal text-white mt-1 group-hover:text-[#d99a36] transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-2">
                        {project.location}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-300">
                      <span>View Specifications</span>
                      <ArrowUpRight className="h-4 w-4 text-[#d99a36] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 04: OUR APPROACH */}
        <section id="approach" className="section-light section-pad bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="section-label text-[#d99a36] mb-4">04 / How We Work</div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-12">
              <div className="lg:col-span-5">
                <h2 className="text-3xl sm:text-5xl font-serif font-normal text-[#1d2339] leading-tight">
                  Clear thinking. <br />
                  <span className="text-slate-500">Strong outcomes.</span>
                </h2>
              </div>
              <div className="lg:col-span-7">
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                  Engineering excellence requires an uncompromising commitment to listening, rigorous mathematical and thermal modeling, and hands-on site coordination.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-200">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600 font-mono font-bold text-sm">
                    01
                  </span>
                  <h3 className="text-xl font-serif text-[#1d2339]">Listen closely</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Every successful installation begins with understanding the ambition, architectural constraints, and thermal demands behind the facility.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600 font-mono font-bold text-sm">
                    02
                  </span>
                  <h3 className="text-xl font-serif text-[#1d2339]">Think rigorously</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  We turn complexity into buildable, compliant solutions through disciplined calculations and manufacturer-certified engineering.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600 font-mono font-bold text-sm">
                    03
                  </span>
                  <h3 className="text-xl font-serif text-[#1d2339]">Deliver together</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  We stay present on site from first schematic review to commissioning and safety testing, making progress tangible and transparent.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 05: INTERACTIVE CONTACT & INQUIRY FORM */}
        <section id="contact" className="section-pad bg-gradient-to-br from-[#d99a36] via-[#cf902d] to-[#c48729] text-[#1d2339] overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Heading & Contact Meta */}
              <div className="w-full lg:col-span-5 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/10 text-xs uppercase tracking-widest font-bold text-[#1d2339]">
                  05 / Start a Project
                </div>
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-normal text-[#1d2339] leading-tight">
                  Let&apos;s build <br />
                  something <em className="italic font-serif">lasting.</em>
                </h2>
                <p className="text-base text-[#1d2339]/90 leading-relaxed max-w-xl">
                  Have an industrial MEP or VRF HVAC project in mind, or want to audit your existing energy systems? Submit your specifications directly to our engineering desk.
                </p>

                {/* Responsive Contact Info with Lucide Icons */}
                <div className="w-full space-y-3 pt-2">
                  <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-black/10 border border-black/10 backdrop-blur-xs transition-colors hover:bg-black/15">
                    <div className="p-2.5 rounded-lg bg-[#1d2339] text-[#d99a36] shrink-0 mt-0.5 shadow-xs">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] uppercase font-bold tracking-wider text-[#1d2339]/75">
                        Operational Facilities
                      </div>
                      <div className="text-sm font-semibold text-[#1d2339] leading-snug mt-0.5">
                        Shendra DMIC & Chikaltha MIDC, Aurangabad, MH, India
                      </div>
                    </div>
                  </div>

                  <a
                    href="mailto:hello@aeromaxengineering.com"
                    className="flex items-start gap-3.5 p-3.5 rounded-xl bg-black/10 border border-black/10 backdrop-blur-xs transition-colors hover:bg-black/15 group block"
                  >
                    <div className="p-2.5 rounded-lg bg-[#1d2339] text-[#d99a36] shrink-0 mt-0.5 shadow-xs group-hover:scale-105 transition-transform">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] uppercase font-bold tracking-wider text-[#1d2339]/75">
                        Engineering Inquiries
                      </div>
                      <div className="text-sm font-semibold text-[#1d2339] group-hover:underline truncate mt-0.5 flex items-center gap-1.5">
                        <span>hello@aeromaxengineering.com</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#1d2339]/70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>
                  </a>

                  <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-black/10 border border-black/10 backdrop-blur-xs transition-colors hover:bg-black/15">
                    <div className="p-2.5 rounded-lg bg-[#1d2339] text-[#d99a36] shrink-0 mt-0.5 shadow-xs">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] uppercase font-bold tracking-wider text-[#1d2339]/75">
                        Guaranteed Turnaround
                      </div>
                      <div className="text-sm font-semibold text-[#1d2339] leading-snug mt-0.5">
                        Technical review & consultation within 24 business hours
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Inquiry Form Card */}
              <div className="w-full lg:col-span-7 bg-white p-6 sm:p-8 md:p-10 rounded-2xl shadow-2xl border border-white/40">
                <h3 className="text-2xl sm:text-3xl font-serif font-normal text-[#1d2339] mb-1.5">
                  Request an Engineering Consultation
                </h3>
                <p className="text-xs text-slate-500 mb-6">
                  Protected with sliding-window rate limiting and secure submission handling.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Sunil Deshmukh"
                        className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                        Corporate Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="e.g. s.deshmukh@company.com"
                        className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                        Contact Number
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98000 00000"
                        className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                        Primary Service
                      </label>
                      <select
                        value={formData.service}
                        onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                        className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] transition-all"
                      >
                        <option value="HVAC">HVAC & VRF Systems</option>
                        <option value="Mechanical">Mechanical Engineering</option>
                        <option value="Electrical">Electrical Installations</option>
                        <option value="Plumbing">Plumbing & Water Systems</option>
                        <option value="Green Environment Solutions">Green Energy Solutions</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                      Project Scope & Location *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Outline your building size, location, tonnage/HP requirement, or project timeline..."
                      className="w-full p-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d99a36] transition-all"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    variant="default"
                    className="w-full h-12 bg-[#1d2339] text-white hover:bg-[#252d49] text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 rounded-lg cursor-pointer transition-colors shadow-md"
                  >
                    {isSubmitting ? (
                      "Transmitting Specification..."
                    ) : (
                      <>
                        <Send className="h-4 w-4 text-[#d99a36]" /> Send Inquiry to Aeromax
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
