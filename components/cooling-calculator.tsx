"use client";

import React, { useState, useId, useMemo } from "react";
import {
  Calculator,
  Building2,
  Factory,
  ShieldCheck,
  Warehouse,
  Wind,
  Gauge,
  Zap,
  ArrowRight,
  RotateCcw,
  Droplets,
  Info,
  Users,
  Grid3X3,
  Sparkles,
} from "lucide-react";
import {
  CoolingCadCanvas,
  CoolingSystemType,
} from "@/components/cooling-cad-canvas";
import { generateHVACLayout } from "@/lib/cooling/generateHVACLayout";

interface FacilityPreset {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  sqftPerTon: number;
}

const FACILITY_TYPES: FacilityPreset[] = [
  { id: "office", name: "Office & Commercial", icon: Building2, sqftPerTon: 450 },
  { id: "industrial", name: "Factory & Workshop", icon: Factory, sqftPerTon: 300 },
  { id: "cleanroom", name: "Cleanroom & Lab", icon: ShieldCheck, sqftPerTon: 180 },
  { id: "warehouse", name: "Warehouse & Storage", icon: Warehouse, sqftPerTon: 600 },
];

const SYSTEMS: { id: CoolingSystemType; short: string; name: string; hint: string }[] = [
  {
    id: "split",
    short: "Split AC",
    name: "Split AC System",
    hint: "Separate indoor units for each room. Ideal for homes, offices & retail.",
  },
  {
    id: "chiller",
    short: "Chiller",
    name: "Chiller System",
    hint: "Central cold-water plant with ducts. Best for large complexes & factories.",
  },
];

interface Metric {
  label: string;
  value: string;
  unit: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface CoolingCalculatorProps {
  onApplyEstimate?: (summary: string) => void;
}

export function CoolingCalculator({ onApplyEstimate }: CoolingCalculatorProps) {
  const [systemType, setSystemType] = useState<CoolingSystemType>("split");
  const [facilityId, setFacilityId] = useState<string>("industrial");
  const [unit, setUnit] = useState<"sqft" | "sqm">("sqft");
  const [area, setArea] = useState<number>(3500);
  const [ceilingHeight, setCeilingHeight] = useState<number>(12);
  const [occupancy, setOccupancy] = useState<number>(25);
  const [zoneCount, setZoneCount] = useState<number | undefined>(undefined);
  const [heavyHeatLoad, setHeavyHeatLoad] = useState<boolean>(false);

  const areaInputId = useId();
  const heightInputId = useId();
  const occInputId = useId();
  const zoneInputId = useId();

  const areaSqFt = unit === "sqm" ? Math.round(area * 10.7639) : area;
  const currentFacility = FACILITY_TYPES.find((f) => f.id === facilityId) || FACILITY_TYPES[1];
  const currentSystem = SYSTEMS.find((s) => s.id === systemType) || SYSTEMS[0];

  // Corrected ASHRAE thermal stratification height factor:
  // Standard ceiling height is 10 ft. Below 10 ft, cooling load decreases slightly (~3%/ft).
  // Above 10 ft, hot air stratifies in upper volumes, so load increases by ~4% per foot rather than doubling.
  const effectiveHeightFactor =
    ceilingHeight <= 10
      ? Math.max(0.9, 1 - (10 - ceilingHeight) * 0.03)
      : 1 + (ceilingHeight - 10) * 0.04;

  const baseTons = (areaSqFt / currentFacility.sqftPerTon) * effectiveHeightFactor;
  // Standard sensible + latent heat per occupant is ~450 BTU/hr (0.038 Tons)
  const peopleLoadTons = occupancy * 0.038;
  const heatMultiplier = heavyHeatLoad ? 1.15 : 1.0;
  const rawTotalTons = (baseTons + peopleLoadTons) * heatMultiplier;
  // Clean rounding to 1 decimal place, minimum 1.0 Ton
  const totalTons = Math.max(1, Math.round(rawTotalTons * 10) / 10);

  const estimatedCfm = Math.round(totalTons * 400);

  const layout = useMemo(() => {
    return generateHVACLayout({
      systemType,
      facilityId,
      areaSqFt,
      totalTons,
      ceilingHeight,
      zoneCount,
      occupancy,
    });
  }, [systemType, facilityId, areaSqFt, totalTons, ceilingHeight, zoneCount, occupancy]);

  let metrics: Metric[];
  let systemNoteTitle: string;
  let systemNoteSub: string;

  if (systemType === "chiller") {
    metrics = [
      {
        label: "Indoor Air Units",
        value: `${layout.indoorUnits.length}`,
        unit: "Units",
        sub: "Cooling coils & fan units in rooms",
        icon: Wind,
      },
      {
        label: "Outdoor Plant Units",
        value: `${layout.outdoorUnits.length}`,
        unit: "Units",
        sub: "Chiller plant & cooling towers outside",
        icon: Gauge,
      },
      {
        label: "Cold Water Circulation",
        value: Math.round(totalTons * 2.4).toLocaleString(),
        unit: "GPM",
        sub: "Gallons of chilled water pumped / min",
        icon: Droplets,
      },
      {
        label: "Estimated Electricity",
        value: (totalTons * 0.72).toFixed(1),
        unit: "kW",
        sub: "Approximate power consumed when running",
        icon: Zap,
      },
    ];
    systemNoteTitle = "How This Chilled Water System Works";
    systemNoteSub = "A central cooling plant chills water and circulates it through insulated pipes to cooling coils inside every room. Ideal for large buildings.";
  } else {
    // Split AC Architecture (Multi-Split Inverter)
    metrics = [
      {
        label: "Indoor AC Units",
        value: `${layout.indoorUnits.length}`,
        unit: "Units",
        sub: "Wall or ceiling units inside rooms",
        icon: Wind,
      },
      {
        label: "Outdoor AC Units",
        value: `${layout.outdoorUnits.length}`,
        unit: "Units",
        sub: "Quiet condensing units placed outside",
        icon: Gauge,
      },
      {
        label: "Cool Air Flow",
        value: estimatedCfm.toLocaleString(),
        unit: "CFM",
        sub: "Cubic feet of cool air circulated / min",
        icon: Droplets,
      },
      {
        label: "Estimated Electricity",
        value: (totalTons * 1.1).toFixed(1),
        unit: "kW",
        sub: "Approximate power consumed when running",
        icon: Zap,
      },
    ];
    systemNoteTitle = "How This Split AC System Works";
    systemNoteSub = "Quiet indoor cooling units inside each room connect via copper pipes to outdoor units placed outside. Each room can be cooled independently.";
  }

  const handleApplyToForm = () => {
    const keyParams = metrics.map((m) => `${m.label}: ${m.value} ${m.unit}`).join(", ");
    const summary = `Preliminary HVAC cooling estimate from website calculator:
- Selected system: ${currentSystem.name} (${currentSystem.hint})
- Facility type: ${currentFacility.name}
- Floor area: ${area.toLocaleString()} ${unit === "sqft" ? "sq ft" : "sq m"} (${areaSqFt.toLocaleString()} sq ft)
- Ceiling height: ${ceilingHeight} ft
- Occupancy: ${occupancy} people
- Cooling zones: ${layout.zoneCount} ${layout.isZoneCountEstimated ? "(auto-estimated)" : "(user-specified)"}
- Additional heat / solar load: ${heavyHeatLoad ? "Yes (+15%)" : "No"}
- Estimated total cooling capacity: ${totalTons} TR (${Math.round(totalTons * 12000).toLocaleString()} BTU/h)
- Illustrative equipment layout: ${layout.indoorUnits.length} indoor units across ${layout.zoneCount} zones + ${layout.outdoorUnits.length} outdoor units
- Key parameters: ${keyParams}`;

    onApplyEstimate?.(summary);

    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleReset = () => {
    setSystemType("split");
    setFacilityId("industrial");
    setUnit("sqft");
    setArea(3500);
    setCeilingHeight(12);
    setOccupancy(25);
    setZoneCount(undefined);
    setHeavyHeatLoad(false);
  };

  const stepBadge =
    "w-5 h-5 rounded-full bg-soft-lavender border border-deep-purple/15 text-deep-purple inline-flex items-center justify-center text-[11px] font-mono font-bold shrink-0";
  const stepLabel = "text-sm font-bold text-deep-purple flex items-center gap-2";
  const panel = "p-4 bg-white border border-deep-purple/15 rounded-2xl shadow-card";

  return (
    <section
      id="estimator"
      className="section-pad relative overflow-hidden bg-warm-cream text-deep-purple border-t border-deep-purple/10"
    >
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(33, 13, 53, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.25) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
        aria-hidden="true"
      />
      <div
        className="absolute top-1/4 left-0 w-[520px] h-[380px] bg-soft-lavender/30 blur-[140px] pointer-events-none rounded-full"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-deep-purple/10">
          <div>
            <div className="theme-badge mb-4">
              <Calculator className="w-3.5 h-3.5" />
              <span>Interactive Cooling Power Calculator</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-sans font-extrabold leading-tight text-deep-purple">
              Configure Your{" "}
              <span className="text-vibrant-purple">
                3D HVAC System
              </span>
            </h2>
            <p className="mt-3 text-deep-purple/75 max-w-2xl text-sm sm:text-base leading-relaxed font-sans">
              Select your building size, ceiling height, and room count below. Our calculator instantly estimates how much cooling capacity you need and renders the 3D layout in real time.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="self-start md:self-auto theme-btn-outline py-2 px-4 text-xs uppercase tracking-wider cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Inputs</span>
          </button>
        </div>

        {/* TOP ROW: Two Equal Columns (Left = Inputs, Right = 3D HVAC Layout Preview) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* TOP LEFT BOX: Interactive Parameters (Steps 1 through 6) */}
          <div className="space-y-6">
            {/* Step 1: AC System Architecture */}
            <div>
              <div className="mb-2.5">
                <span className={stepLabel}>
                  <span className={stepBadge}>1</span>
                  Choose AC System Type
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="HVAC system type">
                {SYSTEMS.map((s) => {
                  const selected = s.id === systemType;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSystemType(s.id)}
                      className={`text-left p-3.5 rounded-2xl transition-all duration-150 cursor-pointer shadow-card ${
                        selected
                          ? "bg-soft-lavender/40 border-2 border-vibrant-purple"
                          : "bg-white border border-deep-purple/15 hover:border-vibrant-purple"
                      }`}
                    >
                      <div className={`text-base font-sans font-extrabold ${selected ? "text-vibrant-purple" : "text-deep-purple"}`}>
                        {s.name}
                      </div>
                      <div className="text-xs text-deep-purple/75 mt-1 leading-snug font-sans">
                        {s.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Building / Facility Type */}
            <div>
              <div className="mb-2.5">
                <span className={stepLabel}>
                  <span className={stepBadge}>2</span>
                  Building or Space Type
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {FACILITY_TYPES.map((facility) => {
                  const Icon = facility.icon;
                  const selected = facility.id === facilityId;
                  return (
                    <button
                      key={facility.id}
                      type="button"
                      onClick={() => setFacilityId(facility.id)}
                      className={`text-left p-3.5 rounded-2xl transition-all duration-150 flex flex-col justify-between min-h-[92px] cursor-pointer shadow-card ${
                        selected
                          ? "bg-soft-lavender/40 border-2 border-vibrant-purple"
                          : "bg-white border border-deep-purple/15 hover:border-vibrant-purple"
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${selected ? "text-vibrant-purple" : "text-deep-purple/60"}`} />
                      <div className={`mt-3 text-xs font-bold leading-tight ${selected ? "text-deep-purple" : "text-deep-purple/80"}`}>
                        {facility.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Total Floor Area */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label htmlFor={areaInputId} className={stepLabel}>
                  <span className={stepBadge}>3</span>
                  Total Floor Area
                </label>
                <div className="inline-flex p-0.5 bg-warm-cream border border-deep-purple/15 text-xs rounded-full">
                  {(["sqft", "sqm"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => {
                        if (unit === u) return;
                        setArea(u === "sqft" ? Math.round(area * 10.7639) : Math.round(area / 10.7639));
                        setUnit(u);
                      }}
                      className={`px-3 py-1 rounded-full transition-colors cursor-pointer font-bold ${
                        unit === u ? "bg-deep-purple text-warm-cream" : "text-deep-purple/70 hover:text-deep-purple"
                      }`}
                    >
                      {u === "sqft" ? "Sq. Ft" : "Sq. M"}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`${panel} space-y-4`}>
                <div className="flex items-center justify-between gap-4">
                  <div className="relative">
                    <input
                      id={areaInputId}
                      type="number"
                      min={unit === "sqft" ? 200 : 20}
                      max={unit === "sqft" ? 100000 : 10000}
                      step={unit === "sqft" ? 100 : 10}
                      value={area}
                      onChange={(e) => setArea(Number(e.target.value) || 0)}
                      className="w-44 bg-warm-cream border border-deep-purple/20 rounded-xl px-3 py-1.5 font-mono text-lg font-bold text-deep-purple focus:outline-none focus:border-vibrant-purple focus:ring-1 focus:ring-vibrant-purple"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-deep-purple/50">
                      {unit === "sqft" ? "sq ft" : "m²"}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-deep-purple/70 font-semibold text-right">
                    {unit === "sqft"
                      ? `≈ ${Math.round(area / 10.7639).toLocaleString()} m² (${layout.building.widthFt} ft × ${layout.building.depthFt} ft)`
                      : `≈ ${Math.round(area * 10.7639).toLocaleString()} sq ft (${layout.building.widthFt} ft × ${layout.building.depthFt} ft)`}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Floor area"
                  min={unit === "sqft" ? 500 : 50}
                  max={unit === "sqft" ? 30000 : 3000}
                  step={unit === "sqft" ? 250 : 25}
                  value={Math.min(unit === "sqft" ? 30000 : 3000, Math.max(unit === "sqft" ? 500 : 50, area))}
                  onChange={(e) => setArea(Number(e.target.value))}
                  className="hvac-slider cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-deep-purple/60 font-semibold">
                  <span>1,000 sq ft</span>
                  <span>10,000 sq ft</span>
                  <span>30,000+ sq ft</span>
                </div>
              </div>
            </div>

            {/* Steps 4, 5, 6: Ceiling Height, People & Room Count */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Step 4: Ceiling Height */}
              <div>
                <label htmlFor={heightInputId} className={`${stepLabel} mb-2`}>
                  <span className={stepBadge}>4</span>
                  Ceiling Height
                </label>
                <div className={panel}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-base font-bold text-deep-purple">{ceilingHeight} ft</span>
                    <span className="text-[11px] text-deep-purple/70 font-mono">{(ceilingHeight * 0.3048).toFixed(1)} m</span>
                  </div>
                  <input
                    id={heightInputId}
                    type="range"
                    min={8}
                    max={25}
                    step={1}
                    value={ceilingHeight}
                    onChange={(e) => setCeilingHeight(Number(e.target.value))}
                    className="hvac-slider cursor-pointer"
                  />
                  <div className="text-[10px] text-deep-purple/60 mt-1 font-sans">
                    {ceilingHeight <= 10 ? "Standard room" : "High ceiling"}
                  </div>
                </div>
              </div>

              {/* Step 5: People / Occupants */}
              <div>
                <label htmlFor={occInputId} className={`${stepLabel} mb-2`}>
                  <span className={stepBadge}>5</span>
                  People in Space
                </label>
                <div className={panel}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-base font-bold text-deep-purple">{occupancy}</span>
                    <span className="text-[11px] text-deep-purple/70">people</span>
                  </div>
                  <input
                    id={occInputId}
                    type="range"
                    min={1}
                    max={150}
                    step={1}
                    value={occupancy}
                    onChange={(e) => setOccupancy(Number(e.target.value))}
                    className="hvac-slider cursor-pointer"
                  />
                  <div className="text-[10px] text-deep-purple/60 mt-1 font-sans flex items-center gap-1">
                    <Users className="w-3 h-3 text-deep-purple/50" />
                    <span>Body heat load</span>
                  </div>
                </div>
              </div>

              {/* Step 6: Rooms / Zones */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor={zoneInputId} className={stepLabel}>
                    <span className={stepBadge}>6</span>
                    Rooms to Cool
                  </label>
                  {zoneCount !== undefined && (
                    <button
                      type="button"
                      onClick={() => setZoneCount(undefined)}
                      className="text-[10px] font-mono text-vibrant-purple font-bold hover:underline cursor-pointer"
                    >
                      Auto
                    </button>
                  )}
                </div>
                <div className={panel}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-base font-bold text-deep-purple">
                      {layout.zoneCount}
                    </span>
                    <span className="text-[10px] font-mono text-deep-purple/70">
                      {layout.isZoneCountEstimated ? "auto-est." : "custom"}
                    </span>
                  </div>
                  <input
                    id={zoneInputId}
                    type="range"
                    min={1}
                    max={12}
                    step={1}
                    value={layout.zoneCount}
                    onChange={(e) => setZoneCount(Number(e.target.value))}
                    className="hvac-slider cursor-pointer"
                  />
                  <div className="text-[10px] text-deep-purple/60 mt-1 font-sans flex items-center gap-1">
                    <Grid3X3 className="w-3 h-3 text-deep-purple/50" />
                    <span>Separate zones</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Extra Heat Load Checkbox */}
            <label
              htmlFor="heavyHeatCheck"
              className="p-4 bg-white border border-deep-purple/15 rounded-2xl flex items-start gap-3 cursor-pointer hover:border-vibrant-purple transition-colors shadow-card"
            >
              <input
                id="heavyHeatCheck"
                type="checkbox"
                checked={heavyHeatLoad}
                onChange={(e) => setHeavyHeatLoad(e.target.checked)}
                className="mt-1 w-4 h-4 accent-vibrant-purple cursor-pointer shrink-0"
              />
              <span className="text-xs text-deep-purple/80 select-none">
                <span className="font-bold text-deep-purple text-sm block mb-0.5">
                  Extra Heat Sources (+15% cooling needed)
                </span>
                Check this if you have heat-producing machinery, server rooms, commercial kitchens, or big sunny windows.
              </span>
            </label>

            {/* Helpful Guidance Card for Non-Technical Users */}
            <div className="p-4 rounded-2xl bg-soft-lavender/30 border border-deep-purple/10 flex items-start gap-3 text-xs text-deep-purple/80">
              <Sparkles className="w-4 h-4 text-vibrant-purple shrink-0 mt-0.5" />
              <div>
                <strong className="text-deep-purple font-bold block mb-0.5">Live Interactive 3D Model:</strong>
                Rotate, zoom, and inspect your building cutaway in the 3D viewer on the right. Your estimated AC tonnage and equipment counts update automatically with every slider move!
              </div>
            </div>
          </div>

          {/* TOP RIGHT BOX: 3D HVAC Layout Preview Canvas */}
          <div className="w-full">
            <CoolingCadCanvas
              systemType={systemType}
              facilityId={facilityId}
              areaSqFt={areaSqFt}
              totalTons={totalTons}
              ceilingHeight={ceilingHeight}
              zoneCount={zoneCount}
              occupancy={occupancy}
              onSystemChange={setSystemType}
              onFacilityChange={setFacilityId}
              onZoneCountChange={setZoneCount}
              onOccupancyChange={setOccupancy}
            />
          </div>
        </div>

        {/* BOTTOM WIDE FULL-WIDTH BOX: Estimated Total Cooling Capacity & Equipment Results */}
        <div className="w-full p-6 sm:p-8 lg:p-10 bg-deep-purple text-warm-cream rounded-[2.5rem] shadow-card space-y-6">
          {/* Header & Main Tonnage Figure */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/15 pb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-soft-lavender text-deep-purple text-xs font-bold uppercase tracking-wider mb-2.5">
                <Calculator className="w-3.5 h-3.5" />
                Estimated Total Cooling Capacity
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-5xl sm:text-6xl font-sans font-extrabold text-warm-cream tracking-tight">
                  {totalTons}
                </span>
                <span className="text-2xl sm:text-3xl font-bold text-soft-lavender">
                  Tons (TR)
                </span>
                <span className="text-sm font-mono text-warm-cream/70 ml-2">
                  ≈ {Math.round(totalTons * 12000).toLocaleString()} BTU/hr
                </span>
              </div>
              <div className="text-xs sm:text-sm text-warm-cream/75 mt-2 font-sans max-w-2xl">
                💡 <strong>What is an AC Ton?</strong> 1 Ton (TR) cools roughly 300 to 500 sq ft depending on your building insulation and heat sources.
              </div>
            </div>

            <div className="lg:text-right shrink-0 p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-[11px] font-mono uppercase text-warm-cream/60">
                Recommended Configuration
              </div>
              <div className="text-base sm:text-lg font-mono font-bold text-soft-lavender mt-1">
                {layout.indoorUnits.length} Indoor Units across {layout.zoneCount} Rooms
              </div>
              <div className="text-xs font-mono text-warm-cream/70 mt-0.5">
                {systemType === "chiller" ? "Central Chiller Plant + Cooling Tower" : `${layout.outdoorUnits.length} Outdoor Condensing Units`}
              </div>
            </div>
          </div>

          {/* 4 Metric Cards (Responsive Grid: 2 on mobile, 4 on desktop) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.label} className="p-4 bg-white/10 border border-white/15 rounded-2xl">
                  <div className="flex items-center gap-2 text-xs text-warm-cream/75 mb-1.5 font-semibold">
                    <Icon className="w-4 h-4 text-soft-lavender shrink-0" />
                    <span className="truncate">{m.label}</span>
                  </div>
                  <div className="text-xl sm:text-2xl font-bold font-mono text-warm-cream">
                    {m.value}{" "}
                    <span className="text-xs font-normal text-warm-cream/75">{m.unit}</span>
                  </div>
                  <div className="text-[11px] text-warm-cream/70 mt-1 leading-snug">{m.sub}</div>
                </div>
              );
            })}
          </div>

          {/* System Explanation Note (Plain English) */}
          <div className="p-4 sm:p-5 bg-white/10 border border-white/15 rounded-2xl flex items-start gap-3">
            <Zap className="w-5 h-5 text-soft-lavender shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-warm-cream">{systemNoteTitle}</div>
              <div className="text-xs text-warm-cream/80 mt-1 leading-relaxed">{systemNoteSub}</div>
            </div>
          </div>

          {/* Action Row: Primary Consultation CTA + Disclaimer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="flex items-start gap-2 text-[11px] text-warm-cream/65 leading-relaxed max-w-xl">
              <Info className="w-4 h-4 text-soft-lavender shrink-0 mt-0.5" />
              <p>
                <strong className="text-warm-cream">Quick Planning Estimate:</strong> This gives you a fast initial estimate. Our engineering team will verify exact building heat loads, equipment selection, and ductwork during a free site survey.
              </p>
            </div>

            <button
              type="button"
              onClick={handleApplyToForm}
              className="theme-btn-primary w-full sm:w-auto px-8 h-12 font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer bg-vibrant-purple text-warm-cream hover:bg-soft-lavender hover:text-deep-purple transition-all shadow-pill shrink-0"
            >
              <span>Get Free Detailed Quote &amp; Layout Plan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
