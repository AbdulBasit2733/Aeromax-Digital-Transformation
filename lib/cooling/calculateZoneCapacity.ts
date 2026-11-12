import {
  BuildingDimensions,
  CoolingSystemType,
  PartitionWall,
  RoomZoneLayout,
} from "./coolingTypes";

const ZONE_DESCRIPTORS: Record<string, string[]> = {
  office: [
    "Executive Suite",
    "Open Workspace A",
    "Conference Hall",
    "Open Workspace B",
    "Reception & Lobby",
    "Server & IT Bay",
    "Design Studio",
    "Training Room",
    "Breakout Lounge",
    "Operations Desk",
    "Finance Wing",
    "Client Briefing",
  ],
  industrial: [
    "CNC Machining Bay",
    "Assembly Line A",
    "Quality Control Lab",
    "Assembly Line B",
    "Packaging & Dispatch",
    "Tooling Workshop",
    "Automation Cell",
    "Material Staging",
    "Electrical Switchgear",
    "Fabrication Floor",
    "Testing Bay",
    "Maintenance Zone",
  ],
  cleanroom: [
    "ISO-5 Laminar Core",
    "Sterile Compounding",
    "Gowning & Airlock",
    "Analytical QC Lab",
    "Bio-Safety Suite A",
    "Bio-Safety Suite B",
    "Formulation Room",
    "Cryo Storage Bay",
    "Microbiology Wing",
    "Packaging Clean Bay",
    "Pass-Through Zone",
    "Instrumentation Bay",
  ],
  warehouse: [
    "High-Bay Rack A",
    "Cold Staging Dock",
    "High-Bay Rack B",
    "Sorting & Fulfillment",
    "Receiving Bay",
    "Bulk Pallet Zone",
    "Outbound Marshaling",
    "Inventory Cage",
    "Automated Aisle 1",
    "Automated Aisle 2",
    "Cross-Docking",
    "Logistics Office",
  ],
};

/**
 * Estimates a sensible default room/zone count when the user has not specified one.
 */
export function estimateDefaultZoneCount(areaSqFt: number, facilityId = "industrial"): number {
  const safeArea = Math.max(200, areaSqFt);
  const basePerZone =
    facilityId === "office"
      ? 950
      : facilityId === "cleanroom"
        ? 800
        : facilityId === "industrial"
          ? 1400
          : 1800;

  const raw = Math.round(safeArea / basePerZone);
  return Math.max(1, Math.min(12, raw));
}

/**
 * Determines optimal [rows, cols] grid layout for a given zone count.
 */
export function computeZoneGrid(zoneCount: number): { rows: number; cols: number } {
  const count = Math.max(1, Math.min(12, Math.round(zoneCount)));
  if (count === 1) return { rows: 1, cols: 1 };
  if (count === 2) return { rows: 1, cols: 2 };
  if (count === 3) return { rows: 1, cols: 3 };
  if (count === 4) return { rows: 2, cols: 2 };
  if (count <= 6) return { rows: 2, cols: 3 };
  if (count <= 8) return { rows: 2, cols: 4 };
  if (count === 9) return { rows: 3, cols: 3 };
  return { rows: 3, cols: 4 };
}

/**
 * Allocates the building into distinct room zones and guarantees that the sum of
 * zone cooling capacities exactly equals `totalTons`.
 */
export function calculateZoneCapacities(params: {
  building: BuildingDimensions;
  areaSqFt: number;
  totalTons: number;
  zoneCount: number;
  facilityId: string;
  systemType: CoolingSystemType;
}): {
  zones: RoomZoneLayout[];
  partitions: PartitionWall[];
  gridRows: number;
  gridCols: number;
} {
  const { building, areaSqFt, totalTons, zoneCount, facilityId, systemType } = params;
  const safeZones = Math.max(1, Math.min(12, Math.round(zoneCount)));
  const { rows, cols } = computeZoneGrid(safeZones);

  const names = ZONE_DESCRIPTORS[facilityId] || ZONE_DESCRIPTORS.industrial;
  const zones: RoomZoneLayout[] = [];

  // Calculate how many columns each row actually has when safeZones is not a rectangle (e.g., 5, 7, 10, 11)
  const rowCounts: number[] = [];
  let remaining = safeZones;
  for (let r = 0; r < rows; r++) {
    const rowsLeft = rows - r;
    const colsInThisRow = Math.ceil(remaining / rowsLeft);
    rowCounts.push(colsInThisRow);
    remaining -= colsInThisRow;
  }

  // Weight each zone slightly by perimeter solar exposure vs core so capacity distribution is realistic,
  // or keep uniform when fewer zones, then normalize so sum === totalTons to 0.1 ton precision.
  const rawWeights: number[] = [];
  for (let i = 0; i < safeZones; i++) {
    rawWeights.push(1);
  }
  const weightSum = rawWeights.reduce((acc, v) => acc + v, 0);

  let allocatedTonsRunning = 0;
  const cellDepth3D = building.depth3D / rows;
  const wallMargin = 0.12;
  const partitions: PartitionWall[] = [];

  // Interior horizontal partition walls between rows
  for (let r = 1; r < rows; r++) {
    const zPos = -building.depth3D / 2 + r * cellDepth3D;
    partitions.push({
      id: `part-row-${r}`,
      position3D: [0, building.height3D * 0.42, zPos],
      size3D: [building.width3D - wallMargin * 2, building.height3D * 0.84, 0.08],
      axis: "x",
    });
  }

  let zoneIdx = 0;
  for (let r = 0; r < rows; r++) {
    const colsInRow = rowCounts[r];
    const cellWidth3D = building.width3D / colsInRow;
    const zCenter = -building.depth3D / 2 + (r + 0.5) * cellDepth3D;

    // Interior vertical partition walls between columns in this row
    for (let c = 1; c < colsInRow; c++) {
      const xPos = -building.width3D / 2 + c * cellWidth3D;
      partitions.push({
        id: `part-col-${r}-${c}`,
        position3D: [xPos, building.height3D * 0.42, zCenter],
        size3D: [0.08, building.height3D * 0.84, cellDepth3D - wallMargin],
        axis: "z",
      });
    }

    for (let c = 0; c < colsInRow; c++) {
      const isLast = zoneIdx === safeZones - 1;
      const share = rawWeights[zoneIdx] / weightSum;
      const zoneTons = isLast
        ? Math.max(0.1, Number((totalTons - allocatedTonsRunning).toFixed(2)))
        : Number((totalTons * share).toFixed(2));

      allocatedTonsRunning = Number((allocatedTonsRunning + zoneTons).toFixed(2));

      const xCenter = -building.width3D / 2 + (c + 0.5) * cellWidth3D;
      const zoneArea = Math.round(areaSqFt * share);

      // VRV highlights independent zone temperature setpoints
      const baseTemp = facilityId === "cleanroom" ? 20.0 : facilityId === "warehouse" ? 24.0 : 22.0;
      const tempOffset = systemType === "vrv" ? ((zoneIdx % 4) - 1.5) * 0.5 : 0;
      const targetTempC = Number((baseTemp + tempOffset).toFixed(1));

      const zoneMode: RoomZoneLayout["zoneMode"] =
        facilityId === "cleanroom"
          ? "precision"
          : zoneIdx % 3 === 2 && systemType === "vrv"
            ? "eco-cooling"
            : "cooling";

      zones.push({
        id: `zone-${zoneIdx + 1}`,
        zoneNumber: zoneIdx + 1,
        name: names[zoneIdx % names.length],
        row: r,
        col: c,
        center3D: [Number(xCenter.toFixed(3)), 0, Number(zCenter.toFixed(3))],
        size3D: [
          Number((cellWidth3D - 0.18).toFixed(3)),
          building.height3D,
          Number((cellDepth3D - 0.18).toFixed(3)),
        ],
        areaSqFt: zoneArea,
        allocatedTons: zoneTons,
        allocatedBtuh: Math.round(zoneTons * 12000),
        allocatedCfm: Math.round(zoneTons * 400),
        targetTempC,
        zoneMode,
        indoorUnitCount: 1,
      });

      zoneIdx++;
    }
  }

  return {
    zones,
    partitions,
    gridRows: rows,
    gridCols: cols,
  };
}
