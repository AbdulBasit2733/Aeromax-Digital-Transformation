"use client";

import React from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  BrickWall,
  Layers,
  Tag,
  Wind,
  GitBranch,
  Maximize2,
} from "lucide-react";

export interface SceneControlState {
  showWalls: boolean;
  showCeiling: boolean;
  showLabels: boolean;
  showAirflow: boolean;
  showConnections: boolean;
}

interface SceneControlsProps {
  controls: SceneControlState;
  onToggle: (key: keyof SceneControlState) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetCamera: () => void;
  onResetAll: () => void;
  onOpenFullScreen?: () => void;
  isFullScreen?: boolean;
}

export const SceneControls = React.memo(function SceneControls({
  controls,
  onToggle,
  onZoomIn,
  onZoomOut,
  onResetCamera,
  onResetAll,
  onOpenFullScreen,
  isFullScreen = false,
}: SceneControlsProps) {
  const toggleBtn = (
    active: boolean,
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
    title: string,
  ) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer border ${
        active
          ? "bg-soft-lavender/20 border-soft-lavender/70 text-soft-lavender"
          : "bg-white/5 border-white/15 text-warm-cream/70 hover:text-warm-cream hover:border-soft-lavender/40"
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 py-2 bg-deep-purple/95 border-b border-white/10 text-xs shrink-0">
      {/* Camera Zoom & Reset Group */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onZoomIn}
          title="Zoom In"
          aria-label="Zoom In"
          className="p-2 sm:p-1.5 rounded-lg bg-white/5 border border-white/15 text-warm-cream/80 hover:text-warm-cream hover:border-soft-lavender transition-colors cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          title="Zoom Out"
          aria-label="Zoom Out"
          className="p-2 sm:p-1.5 rounded-lg bg-white/5 border border-white/15 text-warm-cream/80 hover:text-warm-cream hover:border-soft-lavender transition-colors cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onResetCamera}
          title="Reset Isometric Camera Angle"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/15 text-warm-cream/80 hover:text-soft-lavender hover:border-soft-lavender text-[11px] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden md:inline">Reset View</span>
        </button>
      </div>

      {/* Layer Visibility Toggles */}
      <div className="flex flex-wrap items-center gap-1">
        {toggleBtn(
          controls.showWalls,
          "Walls",
          <BrickWall className="w-3.5 h-3.5" />,
          () => onToggle("showWalls"),
          "Toggle Exterior Cutaway Walls",
        )}
        {toggleBtn(
          controls.showCeiling,
          "Ceiling",
          <Layers className="w-3.5 h-3.5" />,
          () => onToggle("showCeiling"),
          "Toggle Ceiling Structure Grid",
        )}
        {toggleBtn(
          controls.showConnections,
          "Pipes",
          <GitBranch className="w-3.5 h-3.5" />,
          () => onToggle("showConnections"),
          "Toggle Refrigerant / Chilled-Water Connections",
        )}
        {toggleBtn(
          controls.showAirflow,
          "Airflow",
          <Wind className="w-3.5 h-3.5" />,
          () => onToggle("showAirflow"),
          "Toggle Animated Cooling Airflow",
        )}
        {toggleBtn(
          controls.showLabels,
          "Labels",
          <Tag className="w-3.5 h-3.5" />,
          () => onToggle("showLabels"),
          "Toggle Equipment & Zone Labels",
        )}
      </div>

      {/* Full Screen / Reset All */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onResetAll}
          title="Reset Visualization Layers & Camera"
          className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/15 text-[11px] text-warm-cream/75 hover:text-warm-cream cursor-pointer transition-colors"
        >
          Reset All
        </button>
        {!isFullScreen && onOpenFullScreen && (
          <button
            type="button"
            onClick={onOpenFullScreen}
            title="Inspect 3D Model in Full Screen"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-soft-lavender hover:bg-soft-lavender/90 text-deep-purple font-bold text-[11px] transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Full Screen</span>
          </button>
        )}
      </div>
    </div>
  );
});
