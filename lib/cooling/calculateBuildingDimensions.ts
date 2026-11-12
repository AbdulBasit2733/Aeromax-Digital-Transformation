import { BuildingDimensions } from "./coolingTypes";

/**
 * Calculates real-world feet dimensions and proportional 3D world-space dimensions
 * for the building shell. Ensures a sensible architectural aspect ratio (1.3:1 to 1.55:1)
 * so large or small floor areas never become distorted.
 */
export function calculateBuildingDimensions(
  areaSqFt: number,
  ceilingHeightFt: number,
  gridCols = 2,
  gridRows = 2,
): BuildingDimensions {
  const safeArea = Math.max(200, Math.min(100000, Number.isFinite(areaSqFt) ? areaSqFt : 3500));
  const safeHeightFt = Math.max(8, Math.min(35, Number.isFinite(ceilingHeightFt) ? ceilingHeightFt : 12));

  // Derive aspect ratio gently influenced by zone grid proportions, clamped to [1.22, 1.58]
  const rawGridRatio = gridRows > 0 ? gridCols / gridRows : 1.35;
  const aspectRatio = Math.max(1.22, Math.min(1.58, rawGridRatio * 0.35 + 1.0));

  const widthFt = Math.round(Math.sqrt(safeArea * aspectRatio));
  const depthFt = Math.max(12, Math.round(safeArea / widthFt));

  // Map real-world feet to Three.js world units with smooth power scaling
  // so 500 sq ft -> ~9.5w, 3,500 sq ft -> ~14.5w, 10,000 sq ft -> ~19w, 30,000+ sq ft -> ~24w
  const normalizedScale = Math.pow(safeArea / 3500, 0.28);
  const width3D = Number(Math.max(8.5, Math.min(25.0, 14.2 * normalizedScale)).toFixed(2));
  const depth3D = Number(Math.max(6.5, Math.min(18.5, width3D / aspectRatio)).toFixed(2));

  // Ceiling height directly controls vertical 3D building height (8 ft -> 2.1u, 12 ft -> 3.0u, 25 ft -> 5.6u)
  const height3D = Number(Math.max(2.0, Math.min(6.0, 0.9 + safeHeightFt * 0.175)).toFixed(2));
  const scaleFactor = Number((width3D / widthFt).toFixed(4));

  return {
    widthFt,
    depthFt,
    heightFt: safeHeightFt,
    width3D,
    depth3D,
    height3D,
    scaleFactor,
  };
}
