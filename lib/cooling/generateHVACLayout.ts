import { calculateBuildingDimensions } from "./calculateBuildingDimensions";
import {
  calculateZoneCapacities,
  computeZoneGrid,
  estimateDefaultZoneCount,
} from "./calculateZoneCapacity";
import { distributeHVACEquipment } from "./equipmentDistribution";
import { HVACLayoutInput, HVACLayoutResult } from "./coolingTypes";

/**
 * Master pure utility function that produces the complete 3D building geometry,
 * room zone partitioning, indoor & outdoor HVAC equipment coordinates, capacity
 * allocations, and refrigerant / chilled-water piping routes.
 */
export function generateHVACLayout(input: HVACLayoutInput): HVACLayoutResult {
  const facilityId = input.facilityId || "industrial";
  const safeArea = Math.max(200, Math.min(100000, Number.isFinite(input.areaSqFt) ? input.areaSqFt : 3500));
  const safeTons = Math.max(0.5, Number.isFinite(input.totalTons) ? input.totalTons : 10);
  const safeHeight = Math.max(8, Math.min(35, Number.isFinite(input.ceilingHeight) ? input.ceilingHeight : 12));

  const isZoneCountEstimated = !input.zoneCount || input.zoneCount <= 0;
  const resolvedZoneCount = isZoneCountEstimated
    ? estimateDefaultZoneCount(safeArea, facilityId)
    : Math.max(1, Math.min(12, Math.round(input.zoneCount!)));

  const { rows: prelimRows, cols: prelimCols } = computeZoneGrid(resolvedZoneCount);
  const building = calculateBuildingDimensions(safeArea, safeHeight, prelimCols, prelimRows);

  const { zones, partitions, gridRows, gridCols } = calculateZoneCapacities({
    building,
    areaSqFt: safeArea,
    totalTons: safeTons,
    zoneCount: resolvedZoneCount,
    facilityId,
    systemType: input.systemType,
  });

  const {
    indoorUnits,
    outdoorUnits,
    branchSelectors,
    ahuUnits,
    pipes,
    ducts,
    nominalUnitCapacityTons,
  } = distributeHVACEquipment({
    systemType: input.systemType,
    building,
    zones,
    totalTons: safeTons,
  });

  const totalAllocatedTons = Number(
    indoorUnits.reduce((acc, u) => acc + u.capacityTons, 0).toFixed(2),
  );

  return {
    systemType: input.systemType,
    facilityId,
    building,
    zoneCount: resolvedZoneCount,
    isZoneCountEstimated,
    gridRows,
    gridCols,
    zones,
    partitions,
    indoorUnits,
    outdoorUnits,
    branchSelectors,
    ahuUnits,
    pipes,
    ducts,
    totalAllocatedTons,
    nominalUnitCapacityTons,
  };
}
