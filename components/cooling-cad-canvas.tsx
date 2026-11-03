"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Move3d,
  Maximize2,
  Eye,
  Building2,
  Home,
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Users,
  Wind,
  Server,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export type CoolingSystemType = "vrf" | "vrv" | "chiller";
export type ViewMode = "both" | "inside" | "outside";

export interface EquipmentBreakdown {
  indoorCount: number;
  outdoorCount: number;
  indoorLabel: string;
  outdoorLabel: string;
  gadgetLabel: string;
}

export function getEquipmentBreakdown(
  systemType: CoolingSystemType,
  totalTons: number,
  facilityId = "industrial",
): EquipmentBreakdown {
  let gadgetLabel = "Factory Machines & Conveyor";
  if (facilityId === "office") gadgetLabel = "Desks, Computers & Meeting Table";
  else if (facilityId === "cleanroom") gadgetLabel = "Lab Hoods, Analyzers & Airlock";
  else if (facilityId === "warehouse") gadgetLabel = "Pallet Racks, Crates & Forklift";

  if (systemType === "chiller") {
    const indoorCount = Math.min(8, Math.max(1, Math.ceil(totalTons / 10)));
    const outdoorCount = Math.min(4, Math.max(1, Math.ceil(totalTons / 35)));
    return {
      indoorCount,
      outdoorCount,
      indoorLabel: indoorCount === 1 ? "Big Air Handler (AHU)" : "Big Air Handlers (AHUs)",
      outdoorLabel: outdoorCount === 1 ? "Chiller & Cooling Tower" : "Chillers & Cooling Towers",
      gadgetLabel,
    };
  }

  if (systemType === "vrv") {
    const indoorCount = Math.min(24, Math.max(2, Math.ceil(totalTons / 2.8)));
    const outdoorCount = Math.min(6, Math.max(1, Math.ceil(totalTons / 14)));
    return {
      indoorCount,
      outdoorCount,
      indoorLabel: "Smart Zone Ceiling ACs",
      outdoorLabel: outdoorCount === 1 ? "Outdoor VRV Unit" : "Outdoor VRV Units",
      gadgetLabel,
    };
  }

  const indoorCount = Math.min(24, Math.max(2, Math.ceil(totalTons / 3.0)));
  const outdoorCount = Math.min(6, Math.max(1, Math.ceil(totalTons / 12)));
  return {
    indoorCount,
    outdoorCount,
    indoorLabel: "Ceiling Cassette ACs",
    outdoorLabel: outdoorCount === 1 ? "Outdoor VRF Unit" : "Outdoor VRF Units",
    gadgetLabel,
  };
}

interface CoolingCadCanvasProps {
  systemType: CoolingSystemType;
  facilityId?: string;
  areaSqFt: number;
  totalTons: number;
  ceilingHeight: number;
  occupancy?: number;
  onSystemChange?: (sys: CoolingSystemType) => void;
  onFacilityChange?: (facilityId: string) => void;
  onOccupancyChange?: (occ: number) => void;
  onAreaChange?: (areaSqFt: number) => void;
}

type V3 = [number, number, number];

interface Quad {
  pts: V3[];
  fill: string;
  stroke: string;
  depth: number;
  alpha?: number;
}

interface Pipe {
  pts: V3[];
  color: string;
  reverse: boolean;
  width?: number;
}

interface FanSpin {
  center: V3;
  radius: number;
  axis: "y" | "x";
  color: string;
}

interface AirCone {
  top: V3;
  radius: number;
  drop: number;
}

const GOLD = "#d99a36";
const BLUE = "#38bdf8";
const EMERALD = "#34d399";

interface ViewportProps {
  systemType: CoolingSystemType;
  facilityId: string;
  areaSqFt: number;
  totalTons: number;
  ceilingHeight: number;
  occupancy: number;
  viewMode: ViewMode;
  zoom: number;
  resetSignal: number;
  isFullScreen?: boolean;
  onWheelZoom?: (delta: number) => void;
}

function SceneViewport({
  systemType,
  facilityId,
  areaSqFt,
  totalTons,
  ceilingHeight,
  occupancy,
  viewMode,
  zoom,
  resetSignal,
  isFullScreen = false,
  onWheelZoom,
}: ViewportProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    systemType,
    facilityId,
    areaSqFt,
    totalTons,
    ceilingHeight,
    occupancy,
    viewMode,
    zoom,
  });

  const camRef = useRef({
    yaw: 0.68,
    pitch: 0.56,
    curZoom: 1,
    panX: 0,
    wallAlpha: 1,
    roofAlpha: 1,
  });

  useEffect(() => {
    stateRef.current = {
      systemType,
      facilityId,
      areaSqFt,
      totalTons,
      ceilingHeight,
      occupancy,
      viewMode,
      zoom,
    };
  }, [systemType, facilityId, areaSqFt, totalTons, ceilingHeight, occupancy, viewMode, zoom]);

  useEffect(() => {
    if (resetSignal > 0) {
      camRef.current.yaw = 0.68;
      camRef.current.pitch = 0.56;
    }
  }, [resetSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let visible = true;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastMs = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (ms: number, dt: number) => {
      const {
        systemType: sys,
        facilityId: fac,
        areaSqFt: area,
        totalTons: tons,
        ceilingHeight: ceil,
        occupancy: occ,
        viewMode: mode,
        zoom: userZoom,
      } = stateRef.current;

      const breakdown = getEquipmentBreakdown(sys, tons, fac);
      const time = reduceMotion ? 0 : ms / 1000;

      // Smooth camera state transitions based on viewMode
      const targetModeZoom = mode === "inside" ? 1.28 : mode === "outside" ? 1.04 : 1.0;
      const targetPanX = mode === "inside" ? 18 : mode === "outside" ? -24 : -6;
      const targetWallAlpha = mode === "inside" ? 0.12 : mode === "outside" ? 0.92 : 0.35;
      const targetRoofAlpha = mode === "inside" ? 0.0 : mode === "outside" ? 0.95 : 0.18;

      const lerpSpeed = Math.min(1, dt * 6 || 0.15);
      camRef.current.curZoom += (targetModeZoom * userZoom - camRef.current.curZoom) * lerpSpeed;
      camRef.current.panX += (targetPanX - camRef.current.panX) * lerpSpeed;
      camRef.current.wallAlpha += (targetWallAlpha - camRef.current.wallAlpha) * lerpSpeed;
      camRef.current.roofAlpha += (targetRoofAlpha - camRef.current.roofAlpha) * lerpSpeed;

      const A = camRef.current.yaw;
      const P = camRef.current.pitch;
      const cosA = Math.cos(A);
      const sinA = Math.sin(A);
      const cosP = Math.cos(P);
      const sinP = Math.sin(P);

      const baseScale = Math.min(width, height * 1.45) / 410;
      const S = baseScale * camRef.current.curZoom;
      const cx = width / 2 + camRef.current.panX * S * 0.6;
      const cy = height * 0.63;

      const proj = (p: V3): V3 => {
        const x1 = p[0] * cosA - p[2] * sinA;
        const z1 = p[0] * sinA + p[2] * cosA;
        return [
          cx + x1 * S,
          cy - (p[1] * cosP + z1 * sinP) * S,
          z1 * cosP - p[1] * sinP,
        ];
      };

      // Background studio gradient
      ctx.clearRect(0, 0, width, height);
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.75,
      );
      bg.addColorStop(0, "#17203a");
      bg.addColorStop(0.6, "#101628");
      bg.addColorStop(1, "#090d18");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Ground architectural CAD grid
      ctx.strokeStyle = "rgba(217, 154, 54, 0.11)";
      ctx.lineWidth = 1;
      for (let g = -260; g <= 260; g += 40) {
        const a = proj([g, 0, -220]);
        const b = proj([g, 0, 220]);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();

        const c = proj([-260, 0, g * 0.85]);
        const d = proj([260, 0, g * 0.85]);
        ctx.beginPath();
        ctx.moveTo(c[0], c[1]);
        ctx.lineTo(d[0], d[1]);
        ctx.stroke();
      }

      // Building dimensions scaled comfortably
      const clampedArea = Math.min(25000, Math.max(800, area));
      const w = Math.min(220, Math.max(96, Math.sqrt(clampedArea * 1.45) * 1.35));
      const d = Math.min(165, Math.max(74, (clampedArea / (w / 1.35)) * 1.15));
      const H = Math.min(68, Math.max(28, ceil * 2.5));
      const hw = w / 2;
      const hd = d / 2;

      const quads: Quad[] = [];
      const fans: FanSpin[] = [];
      const airCones: AirCone[] = [];

      const addQuad = (pts: V3[], fill: string, stroke: string, alpha = 1, depthBias = 0) => {
        if (alpha <= 0.02) return;
        const pp = pts.map(proj);
        const depth = pp.reduce((s, p) => s + p[2], 0) / pp.length + depthBias;
        quads.push({ pts, fill, stroke, depth, alpha });
      };

      // Directional shaded 3D box (top brightest, front/right medium, back/left darker)
      const addShadedBox = (
        bx: number,
        by: number,
        bz: number,
        bw: number,
        bh: number,
        bd: number,
        colors: { top: string; sideA: string; sideB: string; stroke?: string },
        alpha = 1,
        depthBias = 0,
      ) => {
        const x0 = bx - bw / 2;
        const x1 = bx + bw / 2;
        const z0 = bz - bd / 2;
        const z1 = bz + bd / 2;
        const y0 = by;
        const y1 = by + bh;
        const stroke = colors.stroke || "rgba(15, 23, 42, 0.45)";

        addQuad([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], colors.sideB, stroke, alpha, depthBias);
        addQuad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], colors.sideA, stroke, alpha, depthBias);
        addQuad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], colors.sideB, stroke, alpha, depthBias);
        addQuad([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], colors.sideA, stroke, alpha, depthBias);
        addQuad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], colors.top, stroke, alpha, depthBias);
      };

      // 1. Floor Slab & Space-Specific Flooring
      const floorPts = [proj([-hw, 0, -hd]), proj([hw, 0, -hd]), proj([hw, 0, hd]), proj([-hw, 0, hd])];
      ctx.beginPath();
      floorPts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
      ctx.fillStyle =
        fac === "cleanroom"
          ? "#1a304c"
          : fac === "office"
            ? "#232c47"
            : fac === "warehouse"
              ? "#262b38"
              : "#1d2438";
      ctx.fill();
      ctx.strokeStyle = "rgba(217, 154, 54, 0.7)";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Interior Floor Markings (Safety lanes / tiles)
      ctx.strokeStyle =
        fac === "cleanroom"
          ? "rgba(56, 189, 248, 0.18)"
          : fac === "industrial" || fac === "warehouse"
            ? "rgba(234, 179, 8, 0.22)"
            : "rgba(255, 255, 255, 0.07)";
      ctx.lineWidth = 1;
      const tileStep = 24;
      for (let fx = -hw + tileStep; fx < hw; fx += tileStep) {
        const p1 = proj([fx, 0.1, -hd + 4]);
        const p2 = proj([fx, 0.1, hd - 4]);
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
      }

      // 2. Interior 3D Gadgets Based on Space Type (Office, Factory, Clean Room, Warehouse)
      const peopleSpots: V3[] = [];
      const innerW = w - 28;
      const innerD = d - 24;

      if (fac === "office") {
        // Office desks + glowing computer monitors + chairs + meeting table + plants
        const deskCols = Math.max(2, Math.min(4, Math.floor(innerW / 38)));
        const deskRows = Math.max(2, Math.min(3, Math.floor(innerD / 34)));
        const stepX = innerW / deskCols;
        const stepZ = innerD / deskRows;

        for (let r = 0; r < deskRows; r++) {
          for (let c = 0; c < deskCols; c++) {
            const dx = -hw + 16 + stepX * (c + 0.5);
            const dz = -hd + 14 + stepZ * (r + 0.5);

            // Desk surface & legs
            addShadedBox(dx, 4.2, dz, 15, 0.9, 8, {
              top: "#d49b57",
              sideA: "#a37035",
              sideB: "#7d5324",
            });
            addShadedBox(dx - 6, 0, dz, 1.2, 4.2, 7, {
              top: "#475569",
              sideA: "#334155",
              sideB: "#1e293b",
            });
            addShadedBox(dx + 6, 0, dz, 1.2, 4.2, 7, {
              top: "#475569",
              sideA: "#334155",
              sideB: "#1e293b",
            });

            // Glowing Dual PC Monitors on desk
            addShadedBox(dx - 3, 5.1, dz - 1.5, 4.2, 3.2, 0.6, {
              top: "#e2e8f0",
              sideA: "#38bdf8",
              sideB: "#0284c7",
            });
            addShadedBox(dx + 3, 5.1, dz - 1.5, 4.2, 3.2, 0.6, {
              top: "#e2e8f0",
              sideA: "#38bdf8",
              sideB: "#0284c7",
            });

            // Office Chair
            addShadedBox(dx, 0, dz + 5.5, 4.2, 5.2, 4.2, {
              top: "#475569",
              sideA: "#334155",
              sideB: "#1e293b",
            });

            peopleSpots.push([dx, 0, dz + 5.2]);
            peopleSpots.push([dx + 8.5, 0, dz + 2]);
          }
        }

        // Corner indoor plants
        const corners: [number, number][] = [
          [-hw + 10, -hd + 10],
          [hw - 10, -hd + 10],
          [hw - 10, hd - 10],
        ];
        corners.forEach(([px, pz]) => {
          addShadedBox(px, 0, pz, 4.5, 4, 4.5, {
            top: "#94a3b8",
            sideA: "#64748b",
            sideB: "#475569",
          });
          addShadedBox(px, 4, pz, 6.5, 6.5, 6.5, {
            top: "#34d399",
            sideA: "#10b981",
            sideB: "#059669",
          });
        });
      } else if (fac === "industrial") {
        // Factory: Heavy CNC Machines + Central Moving Conveyor Belt + Boxes
        const machCount = Math.max(2, Math.min(4, Math.floor(innerW / 42)));
        const stepX = innerW / machCount;

        for (let i = 0; i < machCount; i++) {
          const mx = -hw + 16 + stepX * (i + 0.5);
          const mz = -hd + 18;
          // CNC Machine Body
          addShadedBox(mx, 0, mz, 18, 12, 13, {
            top: "#64748b",
            sideA: "#475569",
            sideB: "#334155",
          });
          // Yellow Safety Door / Window
          addShadedBox(mx, 2.5, mz + 6.6, 10, 7, 0.8, {
            top: "#fbbf24",
            sideA: "#f59e0b",
            sideB: "#d97706",
          });
          // Glowing Status Beacon Tower
          addShadedBox(mx + 7, 12, mz + 4, 1.6, 3.8, 1.6, {
            top: "#6ee7b7",
            sideA: "#10b981",
            sideB: "#059669",
          });
          peopleSpots.push([mx, 0, mz + 12]);
          peopleSpots.push([mx - 9, 0, mz + 10]);
        }

        // Long Assembly Conveyor Line in front half
        const convZ = hd * 0.28;
        const convLen = innerW * 0.84;
        addShadedBox(0, 0, convZ, convLen, 4.5, 10, {
          top: "#334155",
          sideA: "#475569",
          sideB: "#1e293b",
        });

        // Animated product crates moving along conveyor
        const boxCount = 5;
        for (let b = 0; b < boxCount; b++) {
          const frac = ((time * 0.12 + b / boxCount) % 1) - 0.5;
          const bx = frac * (convLen - 14);
          addShadedBox(bx, 4.6, convZ, 6, 4.5, 6, {
            top: "#f4d180",
            sideA: "#d99a36",
            sideB: "#a16e1b",
          });
        }

        for (let i = 0; i < 6; i++) {
          peopleSpots.push([-convLen * 0.4 + (i * convLen * 0.8) / 5, 0, convZ + 9.5]);
        }
      } else if (fac === "cleanroom") {
        // Clean Room: Stainless Laminar Flow Hoods + UV Light + Airlock Chamber
        const cols = Math.max(2, Math.min(3, Math.floor(innerW / 44)));
        const rows = 2;
        const stepX = innerW / cols;
        const stepZ = innerD / rows;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const lx = -hw + 18 + stepX * (c + 0.5);
            const lz = -hd + 16 + stepZ * (r + 0.48);

            // Stainless Biosafety Cabinet / Laminar Hood
            addShadedBox(lx, 0, lz, 17, 5, 9, {
              top: "#e2e8f0",
              sideA: "#cbd5e1",
              sideB: "#94a3b8",
            });
            addShadedBox(lx, 5, lz - 1, 16, 7.5, 7, {
              top: "#f8fafc",
              sideA: "#e2e8f0",
              sideB: "#cbd5e1",
            });
            // Cyan UV / Sterile HEPA glow bar
            addShadedBox(lx, 9.5, lz + 2.7, 14, 1.8, 0.8, {
              top: "#7dd3fc",
              sideA: "#38bdf8",
              sideB: "#0284c7",
            });

            peopleSpots.push([lx - 3, 0, lz + 8]);
            peopleSpots.push([lx + 5, 0, lz + 8]);
          }
        }

        // Cleanroom Sealed Airlock Booth at front-right corner
        addShadedBox(hw - 12, 0, hd - 12, 16, H * 0.55, 16, {
          top: "rgba(56, 189, 248, 0.35)",
          sideA: "rgba(56, 189, 248, 0.22)",
          sideB: "rgba(14, 165, 233, 0.18)",
          stroke: "rgba(56, 189, 248, 0.7)",
        });
      } else {
        // Warehouse: Tall Multi-Tier Pallet Racks + Stacked Cargo Crates + Yellow Forklift
        const rackRows = 2;
        const rackCols = Math.max(2, Math.min(4, Math.floor(innerW / 42)));
        const stepX = innerW / rackCols;

        for (let r = 0; r < rackRows; r++) {
          const rz = r === 0 ? -hd * 0.42 : hd * 0.12;
          for (let c = 0; c < rackCols; c++) {
            const rx = -hw + 18 + stepX * (c + 0.5);
            // Blue upright rack frame & orange shelf beams
            addShadedBox(rx, 0, rz, 20, 16, 10, {
              top: "#ea580c",
              sideA: "#2563eb",
              sideB: "#1d4ed8",
            });
            // Pallet crates on lower & upper shelves
            addShadedBox(rx - 4.5, 2, rz, 7, 5.5, 8, {
              top: "#eab308",
              sideA: "#ca8a04",
              sideB: "#a16207",
            });
            addShadedBox(rx + 4.5, 9, rz, 7, 5.5, 8, {
              top: "#f59e0b",
              sideA: "#d97706",
              sideB: "#b45309",
            });

            peopleSpots.push([rx, 0, rz + 10]);
          }
        }

        // 3D Yellow Forklift in the front warehouse aisle
        const fkX = Math.sin(time * 0.5) * (innerW * 0.22);
        const fkZ = hd * 0.54;
        // Forklift Chassis
        addShadedBox(fkX, 0, fkZ, 11, 5.5, 7.5, {
          top: "#facc15",
          sideA: "#eab308",
          sideB: "#ca8a04",
        });
        // Forklift Cab Cage
        addShadedBox(fkX - 1, 5.5, fkZ, 6.5, 5.5, 6.5, {
          top: "#334155",
          sideA: "#1e293b",
          sideB: "#0f172a",
        });
        // Mast & Pallet Load
        addShadedBox(fkX + 6.2, 0, fkZ, 1.2, 12, 6, {
          top: "#475569",
          sideA: "#334155",
          sideB: "#1e293b",
        });
        addShadedBox(fkX + 9.5, 2.2, fkZ, 5.5, 4.5, 5.5, {
          top: "#f4d180",
          sideA: "#d99a36",
          sideB: "#a16e1b",
        });
      }

      // 3. Render 3D People Inside Based on Occupancy Count
      const visiblePeople = Math.min(45, Math.max(1, occ));
      const shirtPalette =
        fac === "cleanroom"
          ? [
              { top: "#f8fafc", sideA: "#e2e8f0", sideB: "#cbd5e1" },
              { top: "#e0f2fe", sideA: "#bae6fd", sideB: "#7dd3fc" },
            ]
          : fac === "industrial" || fac === "warehouse"
            ? [
                { top: "#fde047", sideA: "#eab308", sideB: "#ca8a04" },
                { top: "#fb923c", sideA: "#f97316", sideB: "#ea580c" },
              ]
            : [
                { top: "#60a5fa", sideA: "#3b82f6", sideB: "#2563eb" },
                { top: "#f4d180", sideA: "#d99a36", sideB: "#b47b22" },
                { top: "#34d399", sideA: "#10b981", sideB: "#059669" },
              ];

      for (let p = 0; p < visiblePeople; p++) {
        let px: number;
        let pz: number;
        if (p < peopleSpots.length) {
          px = peopleSpots[p][0];
          pz = peopleSpots[p][2];
        } else {
          // Distribute remaining people neatly along walkways
          const idx = p - peopleSpots.length;
          const cols = 7;
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          px = -hw + 16 + ((c + 0.5) / cols) * (w - 32);
          pz = -hd + 12 + (((r * 19 + c * 7) % 10) / 10) * (d - 24);
        }

        // Clamp inside walls
        px = Math.max(-hw + 8, Math.min(hw - 8, px));
        pz = Math.max(-hd + 8, Math.min(hd - 8, pz));

        const bob = reduceMotion ? 0 : Math.sin(time * 2.6 + p * 1.3) * 0.45;
        const outfit = shirtPalette[p % shirtPalette.length];

        // Legs
        addShadedBox(px - 0.7, 0, pz, 1.1, 3.6, 1.2, {
          top: "#334155",
          sideA: "#1e293b",
          sideB: "#0f172a",
        });
        addShadedBox(px + 0.7, 0, pz, 1.1, 3.6, 1.2, {
          top: "#334155",
          sideA: "#1e293b",
          sideB: "#0f172a",
        });
        // Torso
        addShadedBox(px, 3.6, pz, 2.9, 4.2 + bob * 0.3, 1.9, outfit);
        // Head
        addShadedBox(px, 7.9 + bob * 0.3, pz, 2.1, 2.2, 2.1, {
          top: fac === "industrial" || fac === "warehouse" ? "#facc15" : "#fcd34d",
          sideA: "#f5cfa0",
          sideB: "#d4a373",
        });
      }

      // 4. Indoor AC Units & Ductwork Based on Selected System (VRF / VRV / Chiller)
      const indoorUnits = breakdown.indoorCount;
      const cols = Math.max(1, Math.ceil(Math.sqrt(indoorUnits * (w / d))));
      const rows = Math.max(1, Math.ceil(indoorUnits / cols));
      const pitchX = (w - 30) / cols;
      const pitchZ = (d - 24) / rows;
      const unitPos: V3[] = [];
      const bsBoxes: V3[] = [];
      const unitY = H - 5.5;

      if (sys === "chiller") {
        // Model 3: Chiller Indoor Air Handling Units (AHUs) + Galvanized Supply Air Ducts
        let placed = 0;
        for (let r = 0; r < rows; r++) {
          const uz = -hd + 12 + pitchZ * (r + 0.5);
          // Overhead galvanized supply air duct running across the hall
          addShadedBox(0, H - 4.2, uz, w - 26, 2.8, 4.2, {
            top: "#93c5fd",
            sideA: "#3b82f6",
            sideB: "#1d4ed8",
          });

          // Diffuser vents along duct dropping cool air cones
          const ventCount = 4;
          for (let v = 0; v < ventCount; v++) {
            const vx = -hw + 24 + (v / (ventCount - 1)) * (w - 48);
            airCones.push({ top: [vx, H - 4.5, uz], radius: 10, drop: H * 0.62 });
          }

          for (let c = 0; c < cols && placed < indoorUnits; c++) {
            const ux = -hw + 22 + pitchX * (c + 0.5);
            unitPos.push([ux, unitY, uz]);
            // Large Suspended Blue/Steel AHU Box
            addShadedBox(ux, unitY - 1.5, uz, 16, 6.2, 11, {
              top: "#60a5fa",
              sideA: "#2563eb",
              sideB: "#1e40af",
            });
            placed++;
          }
        }
      } else {
        // Model 1 (VRF) & Model 2 (VRV): Ceiling Cassette ACs
        let placed = 0;
        for (let r = 0; r < rows; r++) {
          const uz = -hd + 12 + pitchZ * (r + 0.5);

          // VRV has a Branch Selector (BS) Box per row that distributes heat/cool
          if (sys === "vrv") {
            const bsX = -hw + 12;
            bsBoxes.push([bsX, H - 3.5, uz]);
            addShadedBox(bsX, H - 4.8, uz, 7, 3.2, 6, {
              top: "#34d399",
              sideA: "#10b981",
              sideB: "#059669",
            });
          }

          for (let c = 0; c < cols && placed < indoorUnits; c++) {
            const ux = -hw + 18 + pitchX * (c + 0.5);
            unitPos.push([ux, unitY, uz]);

            // Ceiling Cassette Housing (Crisp white/gold panel)
            addShadedBox(ux, unitY, uz, 11.5, 3.6, 11.5, {
              top: "#f8fafc",
              sideA: sys === "vrv" ? "#e2e8f0" : "#f4d180",
              sideB: sys === "vrv" ? "#94a3b8" : "#d99a36",
            });
            // Dark intake grille center
            addShadedBox(ux, unitY - 0.3, uz, 6.5, 0.5, 6.5, {
              top: "#1e293b",
              sideA: "#0f172a",
              sideB: "#0f172a",
            });

            airCones.push({ top: [ux, unitY, uz], radius: 9.5, drop: H * 0.58 });
            placed++;
          }
        }
      }

      // 5. Outdoor Cooling Plant (VRF vs VRV vs Chiller)
      const plantX = -hw - 44;
      const outdoorUnits = breakdown.outdoorCount;
      const padDepth = Math.max(46, outdoorUnits * 22 + 12);

      // Concrete Equipment Pad outside building
      addShadedBox(plantX, 0, 0, 38, 2.2, padDepth, {
        top: "#64748b",
        sideA: "#475569",
        sideB: "#334155",
      });

      let plantTop = 20;
      if (sys === "chiller") {
        plantTop = 24;
        const spacing = padDepth / (outdoorUnits + 0.3);
        for (let i = 0; i < outdoorUnits; i++) {
          const oz = (i - (outdoorUnits - 1) / 2) * spacing;
          // Industrial Chiller Skid
          addShadedBox(plantX - 5, 2.2, oz - 4, 20, 14, 12, {
            top: "#60a5fa",
            sideA: "#2563eb",
            sideB: "#1e3a8a",
          });
          // Cooling Tower with top fan
          addShadedBox(plantX + 8, 2.2, oz + 4, 13, 19, 13, {
            top: "#cbd5e1",
            sideA: "#94a3b8",
            sideB: "#64748b",
          });
          fans.push({
            center: [plantX + 8, 21.6, oz + 4],
            radius: 4.6,
            axis: "y",
            color: BLUE,
          });
          // Chilled-Water Circulation Pump
          addShadedBox(plantX + 8, 2.2, oz - 6, 7, 6, 6, {
            top: "#fbbf24",
            sideA: "#d99a36",
            sideB: "#92400e",
          });
        }
      } else if (sys === "vrv") {
        plantTop = 22;
        const spacing = Math.min(20, (padDepth - 8) / Math.max(1, outdoorUnits));
        for (let i = 0; i < outdoorUnits; i++) {
          const oz = (i - (outdoorUnits - 1) / 2) * spacing;
          // Tall VRV Heat-Recovery Tower Cabinet
          addShadedBox(plantX, 2.2, oz, 18, 19, 14, {
            top: "#e2e8f0",
            sideA: "#94a3b8",
            sideB: "#64748b",
          });
          // Gold VRV badge stripe
          addShadedBox(plantX + 9.2, 14, oz, 0.6, 3.2, 12, {
            top: "#f4d180",
            sideA: "#d99a36",
            sideB: "#b47b22",
          });
          fans.push({
            center: [plantX, 21.5, oz],
            radius: 4.8,
            axis: "y",
            color: EMERALD,
          });
        }
      } else {
        plantTop = 19;
        const spacing = Math.min(20, (padDepth - 8) / Math.max(1, outdoorUnits));
        for (let i = 0; i < outdoorUnits; i++) {
          const oz = (i - (outdoorUnits - 1) / 2) * spacing;
          // Modular VRF Twin-Fan Outdoor Unit
          addShadedBox(plantX, 2.2, oz, 17, 16, 14, {
            top: "#f4d180",
            sideA: "#d99a36",
            sideB: "#9a6b1f",
          });
          fans.push({
            center: [plantX, 18.5, oz],
            radius: 4.5,
            axis: "y",
            color: "#ffffff",
          });
        }
      }

      // 6. Building Exterior Walls & Roof (Controlled by Inside / Outside / Both Alpha)
      const wAlpha = camRef.current.wallAlpha;
      const rAlpha = camRef.current.roofAlpha;

      const wallFill = mode === "outside" ? "rgba(30, 41, 68, 0.86)" : "rgba(148, 163, 184, 0.14)";
      const wallStroke = mode === "outside" ? "rgba(217, 154, 54, 0.75)" : "rgba(255, 255, 255, 0.38)";

      // Back & Left Walls (always partially visible for spatial grounding)
      addQuad([[-hw, 0, -hd], [hw, 0, -hd], [hw, H, -hd], [-hw, H, -hd]], wallFill, wallStroke, Math.max(0.28, wAlpha));
      addQuad([[-hw, 0, -hd], [-hw, 0, hd], [-hw, H, hd], [-hw, H, -hd]], wallFill, wallStroke, Math.max(0.28, wAlpha));

      // Front & Right Walls (fade away in Inside View so nothing blocks the interior)
      addQuad([[-hw, 0, hd], [hw, 0, hd], [hw, H, hd], [-hw, H, hd]], wallFill, wallStroke, wAlpha, -15);
      addQuad([[hw, 0, -hd], [hw, 0, hd], [hw, H, hd], [hw, H, -hd]], wallFill, wallStroke, wAlpha, -15);

      // Exterior Entrance Doors & Glass Windows when Outside View is active
      if (wAlpha > 0.45) {
        // Double Glass Entrance Door on front wall
        addQuad(
          [[-14, 0, hd + 0.4], [14, 0, hd + 0.4], [14, H * 0.52, hd + 0.4], [-14, H * 0.52, hd + 0.4]],
          "rgba(56, 189, 248, 0.35)",
          GOLD,
          wAlpha,
          -18,
        );
        // Entrance Canopy
        addShadedBox(0, H * 0.52, hd + 4, 34, 2, 8, {
          top: "#f4d180",
          sideA: "#d99a36",
          sideB: "#9a6b1f",
        }, wAlpha, -19);
      }

      // Roof Slab
      addQuad(
        [[-hw, H, -hd], [hw, H, -hd], [hw, H, hd], [-hw, H, hd]],
        mode === "outside" ? "rgba(24, 32, 54, 0.94)" : "rgba(217, 154, 54, 0.08)",
        "rgba(217, 154, 54, 0.65)",
        rAlpha,
        -25,
      );

      // 7. Sort & Draw All 3D Quads (Painter's Algorithm back-to-front)
      quads.sort((a, b) => b.depth - a.depth);
      quads.forEach((q) => {
        const pp = q.pts.map(proj);
        ctx.save();
        ctx.globalAlpha = q.alpha ?? 1;
        ctx.beginPath();
        pp.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.closePath();
        ctx.fillStyle = q.fill;
        ctx.fill();
        ctx.strokeStyle = q.stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      });

      // 8. Draw Animated Downward Cool Air Cones under Indoor ACs (in Inside / Both mode)
      if (rAlpha < 0.8) {
        airCones.forEach((cone, idx) => {
          const topP = proj(cone.top);
          const botP = proj([cone.top[0], cone.top[1] - cone.drop, cone.top[2]]);
          const radPx = cone.radius * S;

          const grad = ctx.createLinearGradient(topP[0], topP[1], botP[0], botP[1]);
          grad.addColorStop(0, "rgba(56, 189, 248, 0.34)");
          grad.addColorStop(1, "rgba(56, 189, 248, 0.0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(topP[0] - radPx * 0.3, topP[1]);
          ctx.lineTo(topP[0] + radPx * 0.3, topP[1]);
          ctx.lineTo(botP[0] + radPx, botP[1]);
          ctx.lineTo(botP[0] - radPx, botP[1]);
          ctx.closePath();
          ctx.fill();

          // Animated cool air wave ring descending
          if (!reduceMotion) {
            const wave = (time * 0.65 + idx * 0.23) % 1;
            const wy = topP[1] + (botP[1] - topP[1]) * wave;
            const wr = radPx * (0.35 + wave * 0.65);
            ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - wave) * 0.5})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.ellipse(topP[0] + (botP[0] - topP[0]) * wave, wy, wr, wr * 0.32, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        });
      }

      // 9. Draw Spinning Outdoor Fan Blades
      fans.forEach((f, idx) => {
        const c = proj(f.center);
        const rPx = f.radius * S;
        ctx.strokeStyle = f.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(c[0], c[1], rPx, rPx * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();

        const rot = time * 5.5 + idx;
        for (let b = 0; b < 3; b++) {
          const ang = rot + (b * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.moveTo(c[0], c[1]);
          ctx.lineTo(c[0] + Math.cos(ang) * rPx * 0.85, c[1] + Math.sin(ang) * rPx * 0.48);
          ctx.stroke();
        }
      });

      // 10. Piping Network & Animated Refrigerant / Chilled-Water Flow Dots
      const pipes: Pipe[] = [];
      const pipeY = H - 1.2;
      const riserX = -hw + 10;
      const firstRowZ = -hd + 12 + pitchZ * 0.5;
      const lastRowZ = -hd + 12 + pitchZ * (rows - 0.5);

      const mainSpine: V3[] = [
        [plantX + 9, plantTop, 0],
        [plantX + 9, pipeY, 0],
        [riserX, pipeY, 0],
        [riserX, pipeY, firstRowZ],
      ];
      const headerLine: V3[] = [
        [riserX, pipeY, firstRowZ],
        [riserX, pipeY, lastRowZ],
      ];

      const primaryColor = sys === "chiller" ? BLUE : GOLD;
      pipes.push({ pts: mainSpine, color: primaryColor, reverse: false, width: 2.6 });
      pipes.push({ pts: headerLine, color: primaryColor, reverse: false, width: 2.4 });

      for (let r = 0; r < rows; r++) {
        const bz = -hd + 12 + pitchZ * (r + 0.5);
        pipes.push({
          pts: [
            [riserX, pipeY, bz],
            [hw - 16, pipeY, bz],
          ],
          color: primaryColor,
          reverse: false,
          width: 2.0,
        });

        // Return / Heat-recovery parallel pipe
        pipes.push({
          pts: [
            [riserX, pipeY - 2.2, bz],
            [hw - 16, pipeY - 2.2, bz],
          ],
          color: sys === "chiller" ? GOLD : sys === "vrv" ? EMERALD : BLUE,
          reverse: true,
          width: 1.8,
        });
      }

      pipes.forEach((pipe) => {
        const pp = pipe.pts.map(proj);
        ctx.strokeStyle = pipe.color;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = pipe.width || 2.2;
        ctx.beginPath();
        pp.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.stroke();
        ctx.globalAlpha = 1;

        if (reduceMotion) return;
        const lens: number[] = [0];
        for (let i = 1; i < pipe.pts.length; i++) {
          const a = pipe.pts[i - 1];
          const b = pipe.pts[i];
          lens.push(lens[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
        }
        const total = lens[lens.length - 1];
        if (total < 1) return;
        const dots = Math.max(1, Math.round(total / 26));
        ctx.fillStyle = pipe.color;
        for (let i = 0; i < dots; i++) {
          let t = (time * 0.32 + i / dots) % 1;
          if (pipe.reverse) t = 1 - t;
          const dist = t * total;
          let s = 1;
          while (s < lens.length - 1 && lens[s] < dist) s++;
          const f = (dist - lens[s - 1]) / Math.max(0.001, lens[s] - lens[s - 1]);
          const a = pp[s - 1];
          const b = pp[s];
          ctx.beginPath();
          ctx.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // 11. Floating 3D Callout Tags in Plain English
      const drawBadge = (p: V3, text: string, borderColor: string, subText?: string) => {
        const s = proj(p);
        ctx.font = isFullScreen
          ? "700 12px ui-sans-serif, system-ui, sans-serif"
          : "600 10.5px ui-sans-serif, system-ui, sans-serif";
        const tw = ctx.measureText(text).width;
        const subW = subText ? ctx.measureText(subText).width * 0.9 : 0;
        const boxW = Math.max(tw, subW) + 14;
        const boxH = subText ? 30 : 20;

        ctx.fillStyle = "rgba(15, 20, 36, 0.92)";
        ctx.fillRect(s[0] - boxW / 2, s[1] - boxH / 2, boxW, boxH);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(s[0] - boxW / 2, s[1] - boxH / 2, boxW, boxH);

        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(text, s[0], subText ? s[1] - 3 : s[1] + 4);
        if (subText) {
          ctx.font = "500 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillStyle = borderColor;
          ctx.fillText(subText, s[0], s[1] + 10);
        }
        ctx.textAlign = "left";
      };

      drawBadge(
        [plantX, plantTop + 14, 0],
        `${breakdown.outdoorCount} ${breakdown.outdoorLabel}`,
        GOLD,
        sys === "chiller" ? "7°C Chilled Water Plant" : `${tons} Tons Capacity`,
      );

      if (unitPos[0] && mode !== "outside") {
        drawBadge(
          [unitPos[0][0], H + 11, unitPos[0][2]],
          `${breakdown.indoorCount} ${breakdown.indoorLabel}`,
          BLUE,
          sys === "vrv" ? "Individual Zone Control" : "Even Ceiling Cooling",
        );
      }

      if (bsBoxes[0] && sys === "vrv" && mode !== "outside") {
        drawBadge([bsBoxes[0][0], H - 10, bsBoxes[0][2]], "VRV Zone Box", EMERALD);
      }

      if (mode !== "outside") {
        drawBadge(
          [0, 14, hd * 0.15],
          `${occ} People Inside`,
          EMERALD,
          breakdown.gadgetLabel,
        );
      }

      drawBadge(
        [0, -4, hd + 18],
        `${Math.round(Math.sqrt(area * 1.4))} ft × ${Math.round(area / Math.sqrt(area * 1.4))} ft (${area.toLocaleString()} sq ft)`,
        "rgba(255,255,255,0.45)",
      );
    };

    const loop = (ms: number) => {
      const dt = lastMs ? Math.min(0.05, (ms - lastMs) / 1000) : 0.016;
      lastMs = ms;
      if (visible) {
        if (!dragging && !reduceMotion) {
          camRef.current.yaw += dt * 0.14;
        }
        draw(ms, dt);
      }
      rafId = requestAnimationFrame(loop);
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      camRef.current.yaw += dx * 0.011;
      camRef.current.pitch = Math.max(0.25, Math.min(1.05, camRef.current.pitch + dy * 0.007));
      lastX = e.clientX;
      lastY = e.clientY;
      if (reduceMotion) draw(0, 0.016);
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (!isFullScreen || !onWheelZoom) return;
      e.preventDefault();
      onWheelZoom(e.deltaY < 0 ? 0.12 : -0.12);
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    if (isFullScreen) {
      canvas.addEventListener("wheel", onWheel, { passive: false });
    }

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now(), 0.016);
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    let intervalId = 0;
    if (reduceMotion) {
      draw(0, 0.016);
      intervalId = window.setInterval(() => draw(0, 0.05), 250);
    } else {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(intervalId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      if (isFullScreen) {
        canvas.removeEventListener("wheel", onWheel);
      }
    };
  }, [isFullScreen, onWheelZoom]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Interactive 3D model of your building, people, interior gadgets, indoor ACs, and outdoor cooling units"
      style={{ touchAction: isFullScreen ? "none" : "pan-y" }}
      className={
        isFullScreen
          ? "block w-full h-full cursor-grab active:cursor-grabbing"
          : "block w-full h-72 sm:h-80 border border-slate-700/80 rounded-lg cursor-grab active:cursor-grabbing"
      }
    />
  );
}

export function CoolingCadCanvas({
  systemType,
  facilityId = "industrial",
  areaSqFt,
  totalTons,
  ceilingHeight,
  occupancy = 25,
  onSystemChange,
  onFacilityChange,
  onOccupancyChange,
  onAreaChange,
}: CoolingCadCanvasProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("both");
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [resetSignal, setResetSignal] = useState<number>(0);

  const breakdown = getEquipmentBreakdown(systemType, totalTons, facilityId);

  const handleWheelZoom = useCallback((delta: number) => {
    setZoom((prev) => Math.max(0.65, Math.min(1.85, Number((prev + delta).toFixed(2)))));
  }, []);

  const handleResetCamera = () => {
    setZoom(1);
    setViewMode("both");
    setResetSignal((s) => s + 1);
  };

  const viewButtons: { id: ViewMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "both", label: "See Both", icon: Layers },
    { id: "inside", label: "Inside View", icon: Home },
    { id: "outside", label: "Outside View", icon: Building2 },
  ];

  return (
    <div className="space-y-3">
      {/* Inline 3D Card Viewport */}
      <div className="relative group">
        <SceneViewport
          systemType={systemType}
          facilityId={facilityId}
          areaSqFt={areaSqFt}
          totalTons={totalTons}
          ceilingHeight={ceilingHeight}
          occupancy={occupancy}
          viewMode={viewMode}
          zoom={zoom}
          resetSignal={resetSignal}
        />

        {/* Top-Left Drag Hint */}
        <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#131726]/90 border border-slate-700/80 text-[11px] font-medium text-slate-200 pointer-events-none">
          <Move3d className="w-3.5 h-3.5 text-[#d99a36]" />
          <span>Drag to rotate 3D</span>
        </div>

        {/* Top-Right Full Screen Trigger Button */}
        <button
          type="button"
          onClick={() => setIsFullScreen(true)}
          className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#d99a36] hover:bg-[#e5a947] text-[#131726] font-bold text-xs shadow-lg transition-transform active:scale-95 cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Preview 3D Model</span>
        </button>

        {/* Bottom Camera View Toggle Bar */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <div className="inline-flex p-0.5 rounded bg-[#131726]/95 border border-slate-700/80 pointer-events-auto">
            {viewButtons.map((btn) => {
              const Icon = btn.icon;
              const active = viewMode === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setViewMode(btn.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#d99a36] text-[#131726]"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded bg-[#131726]/90 border border-slate-700/80 text-[10px] font-mono text-[#d99a36]">
            {systemType.toUpperCase()} 3D Model
          </div>
        </div>
      </div>

      {/* Equipment & People Count Strip + Full-Screen Launch Button */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-2.5 bg-[#131726] border border-slate-700/80 rounded text-center">
          <div className="text-lg font-bold font-mono text-[#38bdf8]">{breakdown.indoorCount}</div>
          <div className="text-[11px] text-slate-300 font-medium leading-tight">{breakdown.indoorLabel}</div>
        </div>
        <div className="p-2.5 bg-[#131726] border border-slate-700/80 rounded text-center">
          <div className="text-lg font-bold font-mono text-[#d99a36]">{breakdown.outdoorCount}</div>
          <div className="text-[11px] text-slate-300 font-medium leading-tight">{breakdown.outdoorLabel}</div>
        </div>
        <div className="p-2.5 bg-[#131726] border border-slate-700/80 rounded text-center">
          <div className="text-lg font-bold font-mono text-emerald-400">{occupancy}</div>
          <div className="text-[11px] text-slate-300 font-medium leading-tight">People Inside</div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsFullScreen(true)}
        className="w-full py-2.5 px-4 rounded bg-[#131726] hover:bg-[#192036] border border-[#d99a36]/50 hover:border-[#d99a36] text-[#f4d180] text-xs font-bold tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <Eye className="w-4 h-4 text-[#d99a36]" />
        <span>Preview 3D Model in Full Screen (Inside & Outside View)</span>
      </button>

      {/* Full-Screen Interactive 3D Studio Modal */}
      <Dialog open={isFullScreen} onOpenChange={setIsFullScreen}>
        <DialogContent className="max-w-[96vw] sm:max-w-[94vw] w-[1400px] h-[90vh] p-0 bg-[#0b0f1c] border border-slate-700/90 text-white overflow-hidden flex flex-col rounded-xl shadow-2xl">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#131726] border-b border-slate-800 pr-12">
            <div>
              <DialogTitle className="text-base sm:text-lg font-serif text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#d99a36]" />
                <span>3D Building & AC Model Preview</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-400">
                Drag to rotate 360° • Switch between Inside View, Outside View, and 3 AC System Models
              </DialogDescription>
            </div>

            {/* Camera View Mode Switcher */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex p-1 rounded-lg bg-[#1d2339] border border-slate-700">
                {viewButtons.map((btn) => {
                  const Icon = btn.icon;
                  const active = viewMode === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => setViewMode(btn.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#d99a36] text-[#131726]"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{btn.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Zoom & Reset Controls */}
              <div className="inline-flex items-center gap-1 bg-[#1d2339] border border-slate-700 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => handleWheelZoom(0.18)}
                  title="Zoom In"
                  className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700/50 rounded cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleWheelZoom(-0.18)}
                  title="Zoom Out"
                  className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700/50 rounded cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleResetCamera}
                  title="Reset 3D Camera"
                  className="p-1.5 text-slate-300 hover:text-[#d99a36] hover:bg-slate-700/50 rounded cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Main 3D Viewport Area */}
          <div className="relative flex-1 min-h-0">
            <SceneViewport
              systemType={systemType}
              facilityId={facilityId}
              areaSqFt={areaSqFt}
              totalTons={totalTons}
              ceilingHeight={ceilingHeight}
              occupancy={occupancy}
              viewMode={viewMode}
              zoom={zoom}
              resetSignal={resetSignal}
              isFullScreen
              onWheelZoom={handleWheelZoom}
            />

            {/* Floating Live Equipment Legend (Top Left inside 3D Studio) */}
            <div className="absolute top-4 left-4 bg-[#131726]/90 backdrop-blur-md border border-slate-700/80 rounded-lg p-3.5 space-y-2.5 max-w-xs pointer-events-none">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#d99a36] font-bold">
                What is inside this 3D model
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded bg-[#1d2339]/90 border border-slate-700/60">
                  <div className="flex items-center gap-1 text-sky-400 font-bold">
                    <Wind className="w-3.5 h-3.5" />
                    <span>{breakdown.indoorCount} Indoor</span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{breakdown.indoorLabel}</div>
                </div>
                <div className="p-2 rounded bg-[#1d2339]/90 border border-slate-700/60">
                  <div className="flex items-center gap-1 text-[#d99a36] font-bold">
                    <Server className="w-3.5 h-3.5" />
                    <span>{breakdown.outdoorCount} Outdoor</span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{breakdown.outdoorLabel}</div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800 text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{occupancy} People Inside</span>
                </span>
                <span className="font-mono font-bold text-white">{totalTons} Tons</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Gadgets: <span className="text-slate-200">{breakdown.gadgetLabel}</span>
              </div>
            </div>
          </div>

          {/* Bottom Interactive Studio Controls Bar */}
          <div className="px-4 sm:px-6 py-3.5 bg-[#131726] border-t border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Switch 3 AC Models live */}
            <div className="md:col-span-4">
              <div className="text-[11px] text-slate-400 mb-1.5 font-semibold">
                1. Switch 3D AC System Model
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "vrf", label: "VRF Model" },
                    { id: "vrv", label: "VRV Model" },
                    { id: "chiller", label: "Chiller Model" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSystemChange?.(s.id)}
                    className={`py-1.5 px-2 rounded text-xs font-bold border transition-colors cursor-pointer ${
                      systemType === s.id
                        ? "bg-[#d99a36]/20 border-[#d99a36] text-[#f4d180]"
                        : "bg-[#1d2339] border-slate-700 text-slate-300 hover:text-white"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Switch 4 Building Gadget Models live */}
            <div className="md:col-span-5">
              <div className="text-[11px] text-slate-400 mb-1.5 font-semibold">
                2. Switch Room Gadgets & Space Type
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: "office", label: "Office" },
                  { id: "industrial", label: "Factory" },
                  { id: "cleanroom", label: "Clean Room" },
                  { id: "warehouse", label: "Warehouse" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onFacilityChange?.(f.id)}
                    className={`py-1.5 px-2 rounded text-xs font-semibold border transition-colors cursor-pointer truncate ${
                      facilityId === f.id
                        ? "bg-[#d99a36]/20 border-[#d99a36] text-white"
                        : "bg-[#1d2339] border-slate-700 text-slate-300 hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live People & Area Sliders in Full Screen */}
            <div className="md:col-span-3 grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>People</span>
                  <span className="font-mono font-bold text-emerald-400">{occupancy}</span>
                </div>
                <input
                  type="range"
                  aria-label="People inside building"
                  min={1}
                  max={150}
                  value={occupancy}
                  onChange={(e) => onOccupancyChange?.(Number(e.target.value))}
                  className="w-full accent-[#d99a36] cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>Area</span>
                  <span className="font-mono font-bold text-[#d99a36]">
                    {areaSqFt.toLocaleString()} ft²
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Floor area in square feet"
                  min={500}
                  max={30000}
                  step={250}
                  value={Math.min(30000, Math.max(500, areaSqFt))}
                  onChange={(e) => onAreaChange?.(Number(e.target.value))}
                  className="w-full accent-[#d99a36] cursor-pointer"
                />
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
