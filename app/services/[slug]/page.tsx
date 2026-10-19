import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ArrowLeft, ArrowUpRight, CheckCircle2, ShieldCheck, Zap, Cog, Droplets, Wind, Leaf } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ServiceData {
  title: string;
  category: string;
  overview: string;
  highlights: string[];
  standards: string;
}

const servicesMap: Record<string, ServiceData> = {
  mechanical: {
    title: "Mechanical Systems",
    category: "Heavy Engineering & MEP",
    overview:
      "Advanced mechanical design, fabrication, and thermal management systems engineered for maximum efficiency, industrial durability, and seamless integration across industrial and commercial facilities.",
    highlights: [
      "Custom ductwork and ventilation airflow optimization",
      "Vibration isolation and sound attenuation engineering",
      "Pump and piping pressure distribution calculations",
      "Full compliance with international mechanical codes",
    ],
    standards: "ASHRAE / ISHRAE / NBC Standards",
  },
  electrical: {
    title: "Electrical Infrastructure",
    category: "Power Distribution & Safety",
    overview:
      "High-reliability electrical distribution systems tailored to power modern industrial machinery and commercial facilities with stringent safety, fault tolerance, and power factor efficiency.",
    highlights: [
      "HT/LT electrical panel design and load balancing",
      "Transformer and backup generator synchronization",
      "Harmonic suppression and power quality audits",
      "Earthing and lightning protection grid networks",
    ],
    standards: "IEC / IEEE / Bureau of Indian Standards",
  },
  plumbing: {
    title: "Plumbing & Sanitation",
    category: "Fluid Dynamics & Water Treatment",
    overview:
      "Comprehensive plumbing and fluid networks for industrial process water supply, treated wastewater, storm drainage, and sanitation, ensuring reliable pressure maintenance and environmental compliance.",
    highlights: [
      "Hydro-pneumatic booster pumping systems",
      "Effluent and sewage treatment plant (STP/ETP) interconnects",
      "Water recycling and rainwater harvesting networks",
      "Backflow prevention and precision metering",
    ],
    standards: "Uniform Plumbing Code (UPC-I) / NBC",
  },
  hvac: {
    title: "HVAC & VRF Climate Systems",
    category: "Thermal Comfort & Clean Air",
    overview:
      "State-of-the-art Variable Refrigerant Flow (VRF) and centralized chiller systems providing precision zone temperature control, indoor air quality filtration, and lower operating lifecycle costs.",
    highlights: [
      "VRF/VRV multi-split inverter technology installation",
      "HEPA air filtration and positive/negative pressure rooms",
      "Smart central BMS automation and remote telemetry",
      "Carrier, Blue Star, and Midea certified installation",
    ],
    standards: "ASHRAE Standard 62.1 & 90.1 Compliance",
  },
  "green-environment-solutions": {
    title: "Green Environment Solutions",
    category: "Sustainability & Renewable Systems",
    overview:
      "Eco-centric engineering solutions driving industrial decarbonization through renewable energy retrofits, waste heat recovery, water conservation, and high-efficiency thermal envelopes.",
    highlights: [
      "Solar rooftop integration and net metering planning",
      "Heat recovery ventilation and thermal insulation",
      "Energy auditing and IGBC / LEED green building compliance",
      "Zero liquid discharge (ZLD) planning assistance",
    ],
    standards: "IGBC / LEED / BEE Star Rating Protocols",
  },
};

export async function generateStaticParams() {
  return [
    { slug: "mechanical" },
    { slug: "electrical" },
    { slug: "plumbing" },
    { slug: "hvac" },
    { slug: "green-environment-solutions" },
  ];
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = servicesMap[slug];

  if (!service) {
    notFound();
  }

  const getServiceIcon = () => {
    switch (slug) {
      case "mechanical":
        return <Cog className="h-8 w-8 text-[#d99a36]" />;
      case "electrical":
        return <Zap className="h-8 w-8 text-[#d99a36]" />;
      case "plumbing":
        return <Droplets className="h-8 w-8 text-[#d99a36]" />;
      case "hvac":
        return <Wind className="h-8 w-8 text-[#d99a36]" />;
      case "green-environment-solutions":
      default:
        return <Leaf className="h-8 w-8 text-[#d99a36]" />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#131726] text-white relative">
      {/* Blueprint CAD Grid Overlay */}
      <div
        className="absolute inset-0 opacity-[0.08] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(217, 154, 54, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(217, 154, 54, 0.25) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <PublicHeader />

      <main className="flex-1 pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Breadcrumb Navigation & Top Telemetry */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800 text-[10px] font-mono tracking-widest text-slate-400 uppercase">
            <div className="flex items-center gap-2">
              <Link href="/#services" className="hover:text-[#d99a36] flex items-center gap-1.5 transition-colors">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Capabilities
              </Link>
              <span className="text-slate-600">/</span>
              <span className="text-[#d99a36]">{service.title}</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-slate-500">
              <span className="text-[#d99a36] font-bold">+</span>
              <span>SYS_CAPABILITY // {slug.toUpperCase()}</span>
            </div>
          </div>

          {/* Service Card */}
          <article className="bg-white text-slate-900 rounded-2xl p-8 sm:p-12 shadow-2xl space-y-8 border border-slate-200">
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <Badge variant="amber" className="font-mono text-xs">
                  {service.category}
                </Badge>
                <div className="p-3 rounded-xl bg-[#131726] border border-slate-800">
                  {getServiceIcon()}
                </div>
              </div>

              <h1 className="text-3xl sm:text-5xl font-serif font-normal text-[#1d2339]">
                {service.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-sans">
                {service.overview}
              </p>
            </div>

            {/* Highlights */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#d99a36]" />
                <h2 className="text-lg font-serif text-[#1d2339]">
                  Key Engineering Deliverables &amp; Capabilities
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {service.highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-200/80 rounded-xl text-sm text-slate-700 font-sans"
                  >
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Standards */}
            <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-[#d99a36]/30 rounded-xl text-xs text-[#1d2339] font-mono">
              <ShieldCheck className="h-5 w-5 text-[#d99a36] flex-shrink-0" />
              <span>
                Standard Compliance: <strong className="font-semibold">{service.standards}</strong>
              </span>
            </div>

            {/* CTA */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-6 rounded-xl border border-slate-200/80">
              <div>
                <p className="text-sm font-semibold text-[#1d2339]">
                  Have an upcoming tender or engineering requirement?
                </p>
                <p className="text-xs text-slate-500 font-sans mt-0.5">
                  Our specialists provide comprehensive design sizing and quote estimates.
                </p>
              </div>
              <Link
                href="/#contact"
                className="button button-amber flex items-center gap-2 whitespace-nowrap shadow-md group"
              >
                <span>Consult Engineering Desk</span>
                <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </article>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
