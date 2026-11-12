"use client";

import React from "react";
import { Box, AlertTriangle } from "lucide-react";
import { HVACLayoutResult } from "@/lib/cooling/coolingTypes";

export function SceneLoader() {
  return (
    <div className="w-full h-full min-h-[360px] bg-deep border border-plum-border rounded-lg flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="w-11 h-11 rounded-full bg-accent/15 border border-accent/40 flex items-center justify-center text-accent animate-pulse mb-3">
        <Box className="w-5 h-5" />
      </div>
      <div className="text-xs font-mono uppercase tracking-widest text-accent font-bold">
        Initializing 3D Engineering Viewport
      </div>
      <div className="text-xs text-slate-400 mt-1 max-w-xs">
        Building isometric HVAC geometry, zone partitions, and equipment layout...
      </div>
    </div>
  );
}

export function WebGLFallback({ layout }: { layout: HVACLayoutResult }) {
  return (
    <div className="w-full h-full min-h-[360px] bg-deep border border-plum-border rounded-lg p-6 flex flex-col justify-between">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-semibold text-white">
            Interactive 3D Viewport Unavailable (WebGL Disabled)
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Displaying 2D schematic summary for your {layout.systemType.toUpperCase()} layout ({layout.building.widthFt} ft × {layout.building.depthFt} ft).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 my-4">
        {layout.zones.map((z) => (
          <div
            key={z.id}
            className="p-2.5 rounded bg-navy border border-plum-border/70 text-xs"
          >
            <div className="font-mono text-[10px] text-accent font-bold">
              ZONE {z.zoneNumber} • {z.allocatedTons} TR
            </div>
            <div className="text-white font-medium truncate mt-0.5">{z.name}</div>
            <div className="text-[11px] text-slate-400 mt-1">
              {z.indoorUnitCount} indoor {z.indoorUnitCount === 1 ? "unit" : "units"} • {z.areaSqFt} sq ft
            </div>
          </div>
        ))}
      </div>

      <div className="text-[11px] font-mono text-slate-400 flex flex-wrap justify-between gap-2 pt-2 border-t border-plum-border">
        <span>Total Indoor Units: {layout.indoorUnits.length}</span>
        <span>Outdoor Equipment: {layout.outdoorUnits.length}</span>
        <span>Total Capacity: {layout.totalAllocatedTons} TR</span>
      </div>
    </div>
  );
}
