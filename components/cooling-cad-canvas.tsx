"use client";

import React, { Suspense, useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  Move3d,
  Wind,
  Server,
  Layers,
  Gauge,
  Cpu,
  Info,
  Sparkles,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  CoolingSystemType,
  HVACLayoutResult,
} from "@/lib/cooling/coolingTypes";
import { generateHVACLayout } from "@/lib/cooling/generateHVACLayout";
import {
  SceneControls,
  SceneControlState,
} from "@/components/cooling/cooling-3d/SceneControls";
import { SceneLoader } from "@/components/cooling/cooling-3d/SceneLoader";

export type { CoolingSystemType };

const CoolingSceneDynamic = dynamic(
  () =>
    import("@/components/cooling/cooling-3d/CoolingScene").then(
      (mod) => mod.CoolingScene,
    ),
  {
    ssr: false,
    loading: () => <SceneLoader />,
  },
);

export interface CoolingCadCanvasProps {
  systemType: CoolingSystemType;
  facilityId?: string;
  areaSqFt: number;
  totalTons: number;
  ceilingHeight: number;
  zoneCount?: number;
  occupancy?: number;
  onSystemChange?: (sys: CoolingSystemType) => void;
  onFacilityChange?: (facilityId: string) => void;
  onZoneCountChange?: (zones: number | undefined) => void;
  onOccupancyChange?: (occ: number) => void;
  onAreaChange?: (areaSqFt: number) => void;
}

const DEFAULT_CONTROLS: SceneControlState = {
  showWalls: true,
  showCeiling: true,
  showLabels: true,
  showAirflow: true,
  showConnections: true,
};

const SYSTEM_TITLES: Record<
  CoolingSystemType,
  { badge: string; loopType: string; indoorType: string }
> = {
  split: {
    badge: "Inverter Split AC System",
    loopType: "Dual Copper Refrigerant Line Sets (Liquid & Gas)",
    indoorType: "High-Wall & Cassette Split Indoor Units",
  },
  chiller: {
    badge: "Central Chilled-Water Plant",
    loopType: "Hydronic Supply (7°C) & Return (12°C)",
    indoorType: "Chilled-Water AHUs / Ducted FCUs",
  },
  vrf: {
    badge: "Inverter Split AC System",
    loopType: "Dual Copper Refrigerant Line Sets (Liquid & Gas)",
    indoorType: "High-Wall & Cassette Split Indoor Units",
  },
  vrv: {
    badge: "Inverter Split AC System",
    loopType: "Dual Copper Refrigerant Line Sets (Liquid & Gas)",
    indoorType: "High-Wall & Cassette Split Indoor Units",
  },
};

export function CoolingCadCanvas({
  systemType,
  facilityId = "industrial",
  areaSqFt,
  totalTons,
  ceilingHeight,
  zoneCount,
  occupancy = 25,
  onSystemChange,
  onFacilityChange,
  onZoneCountChange,
}: CoolingCadCanvasProps) {
  const [controls, setControls] = useState<SceneControlState>(DEFAULT_CONTROLS);
  const [zoomSignal, setZoomSignal] = useState<number>(0);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);

  const layout = useMemo<HVACLayoutResult>(() => {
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

  const handleToggleControl = useCallback((key: keyof SceneControlState) => {
    setControls((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoomSignal((n) => (n >= 0 ? n + 1 : 1));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomSignal((n) => (n <= 0 ? n - 1 : -1));
  }, []);

  const handleResetCamera = useCallback(() => {
    setResetSignal((n) => n + 1);
  }, []);

  const handleResetAll = useCallback(() => {
    setControls(DEFAULT_CONTROLS);
    setResetSignal((n) => n + 1);
  }, []);

  const sysMeta = SYSTEM_TITLES[systemType];
  const primaryOutdoorCount =
    layout.outdoorUnits.filter(
      (u) =>
        u.kind === "split-outdoor" ||
        u.kind === "chiller-plant" ||
        u.kind === "vrf-condenser",
    ).length || layout.outdoorUnits.length;

  return (
    <div className="rounded-3xl bg-deep-purple border border-white/10 overflow-hidden shadow-card">
      {/* TOP: 3D Visualization Header & System Status */}
      <div className="px-4 py-3 bg-deep-purple border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-soft-lavender animate-pulse" />
          <div>
            <div className="text-xs font-bold text-warm-cream flex items-center gap-2">
              <span>3D HVAC Layout Preview</span>
              <span className="px-2 py-0.5 rounded bg-soft-lavender/20 border border-soft-lavender/40 text-soft-lavender font-mono text-[10px]">
                {sysMeta.badge}
              </span>
            </div>
            <div className="text-[11px] text-warm-cream/65">
              {layout.building.widthFt} ft × {layout.building.depthFt} ft / {ceilingHeight} ft ceiling /{" "}
              {layout.zoneCount} {layout.zoneCount === 1 ? "room" : "rooms"}{" "}
              {layout.isZoneCountEstimated ? "(auto-estimated)" : "(custom)"}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-[10px] font-sans text-warm-cream/65">Est. Load</div>
          <div className="text-sm font-mono font-bold text-soft-lavender">
            {totalTons} TR ({Math.round(totalTons * 12000).toLocaleString()} BTU/hr)
          </div>
        </div>
      </div>

      {/* Interactive Engineering Control Toolbar */}
      <SceneControls
        controls={controls}
        onToggle={handleToggleControl}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetCamera={handleResetCamera}
        onResetAll={handleResetAll}
        onOpenFullScreen={() => setIsFullScreen(true)}
      />

      {/* CENTER: Interactive Three.js / React Three Fiber 3D Scene */}
      <div className="relative h-[360px] sm:h-[420px] w-full bg-deep">
        <Suspense fallback={<SceneLoader />}>
          <CoolingSceneDynamic
            layout={layout}
            occupancy={occupancy}
            controls={controls}
            zoomSignal={zoomSignal}
            resetSignal={resetSignal}
          />
        </Suspense>

        {/* Subtle Orbit & Hover Instruction Pill */}
        <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-deep-purple/90 border border-white/10 text-[10px] font-sans text-warm-cream/80 pointer-events-none">
          <Move3d className="w-3 h-3 text-soft-lavender" />
          <span>Drag to orbit, scroll to zoom, hover units</span>
        </div>

        {/* Colour Legend Pill */}
        <div className="hidden sm:inline-flex absolute bottom-2.5 right-2.5 items-center gap-3 px-2.5 py-1 rounded-full bg-deep-purple/90 border border-white/10 text-[10px] font-mono text-warm-cream/80 pointer-events-none">
          {systemType === "chiller" ? (
            <>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                CHW Supply (7°C)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                CHW Return (12°C)
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-soft-lavender" />
                Liquid Line
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                Gas / Airflow
              </span>
            </>
          )}
        </div>
      </div>

      {/* BOTTOM: Structured Equipment & Zone Allocation Summary */}
      <div className="p-3.5 bg-deep-purple border-t border-white/10 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-1 text-[11px] font-sans font-medium text-warm-cream/70">
              <Wind className="w-3 h-3 text-sky-400" />
              <span>Indoor Units</span>
            </div>
            <div className="text-base font-bold font-mono text-warm-cream mt-0.5">
              {layout.indoorUnits.length}{" "}
              <span className="text-[11px] font-normal text-warm-cream/60">
                {systemType === "chiller" ? "AHU/FCU" : "cassettes"}
              </span>
            </div>
            <div className="text-[10px] text-warm-cream/60 truncate">
              ~{layout.indoorUnits[0]?.capacityTons ?? totalTons} TR / unit
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-1 text-[11px] font-sans font-medium text-warm-cream/70">
              <Server className="w-3 h-3 text-soft-lavender" />
              <span>Outdoor Plant</span>
            </div>
            <div className="text-base font-bold font-mono text-warm-cream mt-0.5">
              {primaryOutdoorCount}{" "}
              <span className="text-[11px] font-normal text-warm-cream/60">
                {systemType === "chiller" ? "chiller + tower" : "condenser"}
              </span>
            </div>
            <div className="text-[10px] text-warm-cream/60 truncate">Illustrative grouping</div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-1 text-[11px] font-sans font-medium text-warm-cream/70">
              <Layers className="w-3 h-3 text-emerald-400" />
              <span>Cooling Zones</span>
            </div>
            <div className="text-base font-bold font-mono text-warm-cream mt-0.5">
              {layout.zoneCount}{" "}
              <span className="text-[11px] font-normal text-warm-cream/60">
                {layout.zoneCount === 1 ? "zone" : "zones"}
              </span>
            </div>
            <div className="text-[10px] text-warm-cream/60 truncate">
              {layout.gridRows}×{layout.gridCols} spatial grid
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-1 text-[11px] font-sans font-medium text-warm-cream/70">
              <Cpu className="w-3 h-3 text-soft-lavender" />
              <span>Distribution</span>
            </div>
            <div className="text-xs font-bold text-warm-cream mt-1 truncate">{sysMeta.loopType}</div>
            <div className="text-[10px] text-warm-cream/60 truncate">
              Sum: {layout.totalAllocatedTons} TR
            </div>
          </div>
        </div>

        {/* Zone-by-Zone Capacity Allocation Strip */}
        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center justify-between text-[11px] font-sans font-medium text-warm-cream/70 mb-1.5">
            <span>Estimated Zone Capacity Allocation ({layout.zones.length} Zones)</span>
            <span className="text-soft-lavender font-mono">Total = {layout.totalAllocatedTons} TR</span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
            {layout.zones.map((z) => (
              <div
                key={z.id}
                className="px-2 py-1 rounded-lg bg-deep-purple/80 border border-white/15 text-[10px] font-mono text-warm-cream flex items-center gap-1.5"
              >
                <span className="text-soft-lavender font-bold">Z{z.zoneNumber}:</span>
                <span>{z.allocatedTons} TR</span>
                <span className="text-warm-cream/60">({z.indoorUnitCount}u)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Screen Interactive 3D Engineering Modal */}
      <Dialog open={isFullScreen} onOpenChange={setIsFullScreen}>
        <DialogContent
          hideCloseButton
          className="max-w-[96vw] sm:max-w-[94vw] w-[calc(100%-1rem)] sm:w-[94vw] xl:w-[1440px] h-[92dvh] sm:h-[90dvh] p-0 bg-deep-purple border border-white/15 text-warm-cream overflow-hidden flex flex-col rounded-2xl sm:rounded-3xl"
        >
          <div className="flex items-start sm:items-center justify-between gap-2.5 sm:gap-3 px-3.5 sm:px-5 py-3 bg-deep-purple border-b border-white/10 shrink-0">
            <div className="min-w-0 flex-1 space-y-1">
              <DialogTitle className="text-sm sm:text-lg font-sans font-bold text-warm-cream flex items-center gap-2 leading-snug">
                <Sparkles className="w-4 h-4 text-soft-lavender shrink-0" />
                <span className="truncate">3D HVAC Layout Preview</span>
              </DialogTitle>
              <DialogDescription className="text-[11px] sm:text-xs text-warm-cream/70 truncate">
                {layout.building.widthFt} ft × {layout.building.depthFt} ft ({areaSqFt.toLocaleString()} sq ft) • {totalTons} TR • {layout.zoneCount} {layout.zoneCount === 1 ? "zone" : "zones"}
              </DialogDescription>
            </div>

            {/* Quick System Switcher & Prominent Close Button */}
            <div className="flex items-center gap-2 shrink-0">
              {onSystemChange && (
                <div className="hidden sm:inline-flex p-0.5 rounded-full bg-white/5 border border-white/10">
                  {(["split", "chiller"] as CoolingSystemType[]).map((sys) => (
                    <button
                      key={sys}
                      type="button"
                      onClick={() => onSystemChange(sys)}
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                        systemType === sys
                          ? "bg-soft-lavender text-deep-purple"
                          : "text-warm-cream/75 hover:text-warm-cream"
                      }`}
                    >
                      {sys === "split" ? "Split AC" : "Chiller"}
                    </button>
                  ))}
                </div>
              )}

              {onFacilityChange && (
                <div className="hidden lg:inline-flex p-0.5 rounded-full bg-white/5 border border-white/10">
                  {[
                    { id: "office", label: "Office" },
                    { id: "industrial", label: "Factory" },
                    { id: "cleanroom", label: "Clean Room" },
                    { id: "warehouse", label: "Warehouse" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onFacilityChange(f.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                        facilityId === f.id
                          ? "bg-white/20 text-warm-cream font-bold"
                          : "text-warm-cream/65 hover:text-warm-cream"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}

              <DialogClose asChild>
                <button
                  type="button"
                  aria-label="Close 3D preview"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 border border-white/25 text-warm-cream text-xs font-semibold cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4 text-warm-cream shrink-0" />
                  <span>Close</span>
                </button>
              </DialogClose>
            </div>
          </div>

          {onSystemChange && (
            <div className="flex sm:hidden items-center justify-between gap-2 px-3.5 py-2 bg-deep-purple/95 border-b border-white/10 shrink-0">
              <span className="text-[11px] font-medium text-warm-cream/75">System:</span>
              <div className="inline-flex p-0.5 rounded-full bg-white/5 border border-white/10">
                {(["split", "chiller"] as CoolingSystemType[]).map((sys) => (
                  <button
                    key={sys}
                    type="button"
                    onClick={() => onSystemChange(sys)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                      systemType === sys
                        ? "bg-soft-lavender text-deep-purple"
                        : "text-warm-cream/75 hover:text-warm-cream"
                    }`}
                  >
                    {sys === "split" ? "Split AC" : "Chiller"}
                  </button>
                ))}
              </div>
            </div>
          )}

          <SceneControls
            controls={controls}
            onToggle={handleToggleControl}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onResetCamera={handleResetCamera}
            onResetAll={handleResetAll}
            isFullScreen
          />

          <div className="relative flex-1 min-h-0 bg-dark-navy">
            <Suspense fallback={<SceneLoader />}>
              <CoolingSceneDynamic
                layout={layout}
                occupancy={occupancy}
                controls={controls}
                zoomSignal={zoomSignal}
                resetSignal={resetSignal}
              />
            </Suspense>

            {/* Side Overlay Summary Card in Full Screen */}
            <div className="hidden md:block absolute top-4 left-4 w-72 rounded-2xl bg-deep-purple/95 border border-white/15 p-4 space-y-2.5 pointer-events-none">
              <div className="text-xs font-sans font-bold text-soft-lavender flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5" />
                <span>Estimated Equipment Schedule</span>
              </div>
              <div className="text-xs text-warm-cream space-y-1 font-mono">
                <div className="flex justify-between">
                  <span className="text-warm-cream/60">System:</span>
                  <span className="font-bold text-warm-cream">{systemType.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-warm-cream/60">Est. Total Load:</span>
                  <span className="font-bold text-soft-lavender">{totalTons} TR</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-warm-cream/60">Cooling Zones:</span>
                  <span>{layout.zoneCount} zones</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-warm-cream/60">Indoor Terminals:</span>
                  <span className="text-sky-400 font-bold">{layout.indoorUnits.length} units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-warm-cream/60">Outdoor Plant:</span>
                  <span>{layout.outdoorUnits.length} assemblies</span>
                </div>
              </div>
              <div className="pt-2 border-t border-white/10 text-[10px] text-warm-cream/65 flex items-start gap-1.5 leading-snug">
                <Info className="w-3.5 h-3.5 text-soft-lavender shrink-0 mt-0.5" />
                <span>
                  Illustrative layout based on preliminary load estimate. Hover any indoor or outdoor unit to inspect zone capacity.
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Interactive Zone Slider inside Full Screen */}
          {onZoneCountChange && (
            <div className="px-5 py-3 bg-deep-purple border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <span className="text-warm-cream/80 font-semibold">Room / Cooling Zones:</span>
                <input
                  type="range"
                  aria-label="Number of cooling zones"
                  min={1}
                  max={12}
                  step={1}
                  value={layout.zoneCount}
                  onChange={(e) => onZoneCountChange(Number(e.target.value))}
                  className="w-36 accent-vibrant-purple cursor-pointer"
                />
                <span className="font-mono font-bold text-soft-lavender">
                  {layout.zoneCount} {layout.zoneCount === 1 ? "Zone" : "Zones"} ({layout.indoorUnits.length} Indoor Units)
                </span>
                <button
                  type="button"
                  onClick={() => onZoneCountChange(undefined)}
                  className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] text-warm-cream/80 hover:text-warm-cream cursor-pointer"
                >
                  Auto-Estimate Zones
                </button>
              </div>
              <div className="text-[11px] text-warm-cream/60 font-mono">
                Allocated Sum: {layout.totalAllocatedTons} TR / {totalTons} TR
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
