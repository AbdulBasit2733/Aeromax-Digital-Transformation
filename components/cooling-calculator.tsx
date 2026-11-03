"use client";

import React, { useState, useId } from "react";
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
  TrendingDown,
  RotateCcw,
  Droplets,
  Thermometer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CoolingCadCanvas,
  CoolingSystemType,
  getEquipmentBreakdown,
} from "@/components/cooling-cad-canvas";

interface FacilityPreset {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  sqftPerTon: number;
}

const FACILITY_TYPES: FacilityPreset[] = [
  { id: "office", name: "Office or Shop", icon: Building2, sqftPerTon: 450 },
  { id: "industrial", name: "Factory", icon: Factory, sqftPerTon: 300 },
  { id: "cleanroom", name: "Clean Room", icon: ShieldCheck, sqftPerTon: 180 },
  { id: "warehouse", name: "Warehouse", icon: Warehouse, sqftPerTon: 600 },
];

const SYSTEMS: { id: CoolingSystemType; short: string; name: string; hint: string }[] = [
  { id: "vrf", short: "VRF", name: "VRF", hint: "One outdoor unit cools many rooms" },
  { id: "vrv", short: "VRV", name: "VRV", hint: "Smart AC, each room set separately" },
  { id: "chiller", short: "Chiller", name: "Chiller", hint: "Cold water AC for big buildings" },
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
  const [systemType, setSystemType] = useState<CoolingSystemType>("vrf");
  const [facilityId, setFacilityId] = useState<string>("industrial");
  const [unit, setUnit] = useState<"sqft" | "sqm">("sqft");
  const [area, setArea] = useState<number>(3500);
  const [ceilingHeight, setCeilingHeight] = useState<number>(12);
  const [occupancy, setOccupancy] = useState<number>(25);
  const [heavyHeatLoad, setHeavyHeatLoad] = useState<boolean>(false);

  const areaInputId = useId();
  const heightInputId = useId();
  const occInputId = useId();

  const areaSqFt = unit === "sqm" ? Math.round(area * 10.7639) : area;
  const currentFacility = FACILITY_TYPES.find((f) => f.id === facilityId) || FACILITY_TYPES[1];
  const currentSystem = SYSTEMS.find((s) => s.id === systemType) || SYSTEMS[0];

  const baseTons = areaSqFt / currentFacility.sqftPerTon;
  const heightMultiplier = Math.max(0.85, ceilingHeight / 10);
  const peopleLoadTons = occupancy * 0.042;
  const heatMultiplier = heavyHeatLoad ? 1.15 : 1.0;
  const totalTons = Math.max(
    1,
    Math.round((baseTons * heightMultiplier + peopleLoadTons) * heatMultiplier * 10) / 10,
  );

  const estimatedCfm = Math.round(totalTons * 400);
  const breakdown = getEquipmentBreakdown(systemType, totalTons, facilityId);

  let metrics: Metric[];
  let efficiencyTitle: string;
  let efficiencySub: string;

  if (systemType === "chiller") {
    metrics = [
      {
        label: "Cold water flow",
        value: Math.round(totalTons * 2.4).toLocaleString(),
        unit: "GPM",
        sub: "Gallons of water per minute",
        icon: Droplets,
      },
      {
        label: "Power used",
        value: Math.round(totalTons * 0.68).toLocaleString(),
        unit: "kW",
        sub: "Electricity at full load",
        icon: Gauge,
      },
    ];
    efficiencyTitle = "Very low power use";
    efficiencySub = "Best choice for big buildings";
  } else if (systemType === "vrv") {
    metrics = [
      {
        label: "Outdoor unit size",
        value: `~${Math.round(totalTons * 1.25)}`,
        unit: "HP",
        sub: "Horsepower of the unit",
        icon: Gauge,
      },
      {
        label: "Room temperature",
        value: "±0.5",
        unit: "°C",
        sub: "Stays very close to your setting",
        icon: Thermometer,
      },
    ];
    efficiencyTitle = "Saves about 32% electricity";
    efficiencySub = "Compared to old AC";
  } else {
    metrics = [
      {
        label: "Outdoor unit size",
        value: `~${Math.round(totalTons * 1.3)}`,
        unit: "HP",
        sub: "Horsepower of the unit",
        icon: Gauge,
      },
      {
        label: "Cool air flow",
        value: estimatedCfm.toLocaleString(),
        unit: "CFM",
        sub: "Cubic feet of air per minute",
        icon: Wind,
      },
    ];
    efficiencyTitle = "Saves about 28% electricity";
    efficiencySub = "Compared to old AC";
  }

  const handleApplyToForm = () => {
    const keyParams = metrics.map((m) => `${m.label}: ${m.value} ${m.unit}`).join(", ");
    const summary = `Cooling estimate from the website 3D calculator:
- AC type: ${currentSystem.name} (${currentSystem.hint})
- Space type: ${currentFacility.name} (${breakdown.gadgetLabel})
- Floor area: ${area.toLocaleString()} ${unit === "sqft" ? "sq ft" : "sq m"} (${areaSqFt.toLocaleString()} sq ft)
- Ceiling height: ${ceilingHeight} ft
- People inside: ${occupancy}
- Lots of heat or glass: ${heavyHeatLoad ? "Yes (+15%)" : "No"}
- Cooling needed: ${totalTons} tons
- Equipment needed: ${breakdown.indoorCount} ${breakdown.indoorLabel} + ${breakdown.outdoorCount} ${breakdown.outdoorLabel}
- Details: ${keyParams}
- ${efficiencyTitle}`;

    onApplyEstimate?.(summary);

    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleReset = () => {
    setSystemType("vrf");
    setFacilityId("industrial");
    setUnit("sqft");
    setArea(3500);
    setCeilingHeight(12);
    setOccupancy(25);
    setHeavyHeatLoad(false);
  };

  const handleAreaFromStudio = (newSqFt: number) => {
    if (unit === "sqft") {
      setArea(newSqFt);
    } else {
      setArea(Math.round(newSqFt / 10.7639));
    }
  };

  const stepBadge =
    "w-5 h-5 rounded-full bg-[#d99a36]/15 border border-[#d99a36]/40 text-[#d99a36] inline-flex items-center justify-center text-[11px]";
  const stepLabel = "text-sm font-semibold text-slate-200 flex items-center gap-2";
  const panel = "p-4 bg-[#1d2339]/70 border border-slate-700/80 rounded";

  return (
    <section
      id="calculator"
      className="section-dark section-pad relative overflow-hidden bg-[#131726] text-white border-t border-slate-800"
    >
      <div
        className="absolute inset-0 opacity-[0.08] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(217, 154, 54, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(217, 154, 54, 0.25) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
        aria-hidden="true"
      />
      <div
        className="absolute top-1/4 left-0 w-[520px] h-[380px] bg-[#d99a36]/10 blur-[140px] pointer-events-none rounded-full"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1e253d] border border-slate-700/80 text-[11px] font-mono uppercase tracking-widest font-bold text-[#d99a36] mb-4">
              <Calculator className="w-3.5 h-3.5" />
              <span>3D AC Size Calculator</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-normal leading-tight">
              How big an AC{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e5a947] via-[#d99a36] to-[#f4d180]">
                do you need?
              </span>
            </h2>
            <p className="mt-3 text-slate-300 max-w-2xl text-sm sm:text-base leading-relaxed font-sans">
              Pick your AC type and room details. Preview your building in 3D with indoor ACs, outdoor units, people, and room gadgets.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="self-start md:self-auto inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-[#d99a36] transition-colors py-2 px-3 border border-slate-700 hover:border-[#d99a36] bg-[#1d2339]/60 rounded cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Start over
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Questions */}
          <div className="lg:col-span-7 space-y-8">
            {/* 1: AC type */}
            <div>
              <div className="mb-3">
                <span className={stepLabel}>
                  <span className={stepBadge}>1</span>
                  Pick your AC type (changes 3D model)
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="AC type">
                {SYSTEMS.map((s) => {
                  const selected = s.id === systemType;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSystemType(s.id)}
                      className={`text-left p-3.5 border rounded transition-all duration-150 cursor-pointer ${
                        selected
                          ? "bg-[#d99a36]/10 border-[#d99a36]"
                          : "bg-[#1d2339]/60 border-slate-700/80 hover:border-slate-500"
                      }`}
                    >
                      <div className={`text-lg font-serif ${selected ? "text-[#d99a36]" : "text-white"}`}>
                        {s.short}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 leading-snug font-sans">{s.hint}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2: Space type */}
            <div>
              <div className="mb-3">
                <span className={stepLabel}>
                  <span className={stepBadge}>2</span>
                  Where will it be used? (loads 3D room gadgets)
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
                      className={`text-left p-3.5 border rounded transition-all duration-150 flex flex-col justify-between min-h-[88px] cursor-pointer ${
                        selected
                          ? "bg-[#d99a36]/10 border-[#d99a36]"
                          : "bg-[#1d2339]/60 border-slate-700/80 hover:border-slate-500"
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${selected ? "text-[#d99a36]" : "text-slate-400"}`} />
                      <div className={`mt-3 text-sm font-semibold ${selected ? "text-white" : "text-slate-300"}`}>
                        {facility.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3: Area */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label htmlFor={areaInputId} className={stepLabel}>
                  <span className={stepBadge}>3</span>
                  How big is the space?
                </label>
                <div className="inline-flex p-0.5 bg-[#1d2339] border border-slate-700/80 text-xs rounded">
                  {(["sqft", "sqm"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => {
                        if (unit === u) return;
                        setArea(u === "sqft" ? Math.round(area * 10.7639) : Math.round(area / 10.7639));
                        setUnit(u);
                      }}
                      className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                        unit === u ? "bg-[#d99a36] text-[#131726] font-bold" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {u === "sqft" ? "Sq. Ft" : "Sq. M"}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`${panel} space-y-4`}>
                <div className="flex items-center justify-between gap-4">
                  <input
                    id={areaInputId}
                    type="number"
                    min={unit === "sqft" ? 200 : 20}
                    max={unit === "sqft" ? 100000 : 10000}
                    step={unit === "sqft" ? 100 : 10}
                    value={area}
                    onChange={(e) => setArea(Number(e.target.value) || 0)}
                    className="w-40 bg-[#131726] border border-slate-700 rounded px-3 py-1.5 font-mono text-lg font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
                  />
                  <span className="text-sm text-slate-400">
                    {unit === "sqft"
                      ? `about ${Math.round(area / 10.7639).toLocaleString()} sq m`
                      : `about ${Math.round(area * 10.7639).toLocaleString()} sq ft`}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Floor area"
                  min={unit === "sqft" ? 500 : 50}
                  max={unit === "sqft" ? 30000 : 3000}
                  step={unit === "sqft" ? 250 : 25}
                  value={area}
                  onChange={(e) => setArea(Number(e.target.value))}
                  className="w-full accent-[#d99a36] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Small</span>
                  <span>Medium</span>
                  <span>Large</span>
                </div>
              </div>
            </div>

            {/* 4 & 5 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={heightInputId} className={`${stepLabel} mb-2`}>
                  <span className={stepBadge}>4</span>
                  How tall is the ceiling?
                </label>
                <div className={panel}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-base font-bold text-white">{ceilingHeight} ft</span>
                    <span className="text-xs text-slate-400">about {(ceilingHeight * 0.3048).toFixed(1)} m</span>
                  </div>
                  <input
                    id={heightInputId}
                    type="range"
                    min={8}
                    max={25}
                    step={1}
                    value={ceilingHeight}
                    onChange={(e) => setCeilingHeight(Number(e.target.value))}
                    className="w-full accent-[#d99a36] cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label htmlFor={occInputId} className={`${stepLabel} mb-2`}>
                  <span className={stepBadge}>5</span>
                  How many people inside?
                </label>
                <div className={panel}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-base font-bold text-white">{occupancy}</span>
                    <span className="text-xs text-slate-400">shown in 3D room</span>
                  </div>
                  <input
                    id={occInputId}
                    type="range"
                    min={1}
                    max={150}
                    step={1}
                    value={occupancy}
                    onChange={(e) => setOccupancy(Number(e.target.value))}
                    className="w-full accent-[#d99a36] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <label
              htmlFor="heavyHeatCheck"
              className="p-4 bg-[#1d2339]/50 border border-slate-700/80 rounded flex items-start gap-3 cursor-pointer hover:border-[#d99a36]/60 transition-colors"
            >
              <input
                id="heavyHeatCheck"
                type="checkbox"
                checked={heavyHeatLoad}
                onChange={(e) => setHeavyHeatLoad(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#d99a36] cursor-pointer"
              />
              <span className="text-xs text-slate-300 select-none">
                <span className="font-semibold text-white text-sm block mb-0.5">
                  Lots of heat or sunny glass?
                </span>
                Tick this if you have hot machines, servers, or big windows in the sun. It adds 15%.
              </span>
            </label>
          </div>

          {/* Result & 3D Preview */}
          <div className="lg:col-span-5 bg-[#1d2339] border border-slate-700/80 rounded-xl p-5 sm:p-6 shadow-2xl space-y-5 lg:sticky lg:top-24">
            <CoolingCadCanvas
              systemType={systemType}
              facilityId={facilityId}
              areaSqFt={areaSqFt}
              totalTons={totalTons}
              ceilingHeight={ceilingHeight}
              occupancy={occupancy}
              onSystemChange={setSystemType}
              onFacilityChange={setFacilityId}
              onOccupancyChange={setOccupancy}
              onAreaChange={handleAreaFromStudio}
            />

            <div className="p-5 bg-[#131726] border border-[#d99a36]/40 rounded">
              <div className="text-xs text-[#d99a36] font-semibold mb-1">You need about</div>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-serif text-white tracking-tight">{totalTons}</span>
                <span className="text-xl font-serif text-[#d99a36]">tons of cooling</span>
              </div>
              <div className="text-[11px] text-slate-300 mt-2 pt-2 border-t border-slate-800">
                Requires <strong className="text-sky-400">{breakdown.indoorCount} {breakdown.indoorLabel}</strong> inside and{" "}
                <strong className="text-[#d99a36]">{breakdown.outdoorCount} {breakdown.outdoorLabel}</strong> outside.
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {metrics.map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.label} className="p-3.5 bg-[#131726] border border-slate-700/80 rounded">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                      <Icon className="w-3.5 h-3.5 text-[#d99a36]" />
                      <span>{m.label}</span>
                    </div>
                    <div className="text-xl font-bold font-mono text-white">
                      {m.value} <span className="text-xs font-normal text-slate-400">{m.unit}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{m.sub}</div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{efficiencyTitle}</div>
                  <div className="text-[11px] text-emerald-400/90">{efficiencySub}</div>
                </div>
              </div>
              <Zap className="w-4 h-4 text-emerald-400" />
            </div>

            <Button
              type="button"
              variant="amber"
              onClick={handleApplyToForm}
              className="w-full h-12 font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Get a Free Quote</span>
              <ArrowRight className="w-4 h-4" />
            </Button>

            <p className="text-[11px] text-slate-400 text-center">
              This is a quick estimate. We visit your site for free to confirm the exact size.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
