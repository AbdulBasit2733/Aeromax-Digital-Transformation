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
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer border ${
        active
          ? "bg-accent/20 border-accent/70 text-accent"
          : "bg-navy border-plum-border/80 text-slate-400 hover:text-white hover:border-accent/40"
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 py-2 bg-deep border-b border-plum-border text-xs">
      {/* Camera Zoom & Reset Group */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onZoomIn}
          title="Zoom In"
          aria-label="Zoom In"
          className="p-1.5 rounded bg-navy border border-plum-border/80 text-slate-300 hover:text-white hover:border-accent transition-colors cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          title="Zoom Out"
          aria-label="Zoom Out"
          className="p-1.5 rounded bg-navy border border-plum-border/80 text-slate-300 hover:text-white hover:border-accent transition-colors cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onResetCamera}
          title="Reset Isometric Camera Angle"
          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-navy border border-plum-border/80 text-slate-300 hover:text-accent hover:border-accent text-[11px] transition-colors cursor-pointer"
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
          className="px-2 py-1 rounded bg-navy border border-plum-border/80 text-[11px] text-slate-400 hover:text-white cursor-pointer"
        >
          Reset All
        </button>
        {!isFullScreen && onOpenFullScreen && (
          <button
            type="button"
            onClick={onOpenFullScreen}
            title="Inspect 3D Model in Full Screen"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-accent hover:bg-accent-hover text-navy font-bold text-[11px] transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Full Screen</span>
          </button>
        )}
      </div>
    </div>
  );
});
