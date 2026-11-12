"use client";

import React from "react";
import { Html } from "@react-three/drei";
import { Vector3Tuple } from "@/lib/cooling/coolingTypes";

interface EquipmentTooltipProps {
  position: Vector3Tuple;
  title: string;
  subtitle: string;
  zoneLabel?: string;
  capacityLabel: string;
  detailLabel?: string;
  accentColor?: string;
}

export const EquipmentTooltip = React.memo(function EquipmentTooltip({
  position,
  title,
  subtitle,
  zoneLabel,
  capacityLabel,
  detailLabel,
  accentColor = "#D0ADFF",
}: EquipmentTooltipProps) {
  return (
    <Html
      position={position}
      center
      distanceFactor={18}
      zIndexRange={[40, 0]}
      style={{ pointerEvents: "none" }}
    >
      <div
        className="w-52 rounded-lg bg-deep/95 backdrop-blur-md border px-3 py-2.5 shadow-2xl text-left select-none"
        style={{ borderColor: accentColor }}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span
            className="text-[10px] font-mono uppercase tracking-wider font-bold"
            style={{ color: accentColor }}
          >
            {subtitle}
          </span>
          {zoneLabel && (
            <span className="px-1.5 py-0.5 rounded bg-navy border border-plum-border/60 text-[10px] font-mono text-slate-200">
              {zoneLabel}
            </span>
          )}
        </div>
        <div className="text-xs font-bold text-white leading-snug">{title}</div>
        <div className="mt-1.5 pt-1.5 border-t border-plum-border flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Est. Capacity:</span>
          <span className="font-mono font-bold text-sky-400">{capacityLabel}</span>
        </div>
        {detailLabel && (
          <div className="flex items-center justify-between text-[10px] text-slate-300 mt-0.5">
            <span className="text-slate-400">Spec:</span>
            <span className="font-mono">{detailLabel}</span>
          </div>
        )}
      </div>
    </Html>
  );
});
