import {
  BuildingDimensions,
  CoolingSystemType,
  IndoorEquipmentItem,
  OutdoorEquipmentItem,
  PipeSegment,
  RoomZoneLayout,
  Vector3Tuple,
} from "./coolingTypes";

/**
 * Distributes indoor HVAC equipment across the calculated room zones and generates
 * outdoor plant equipment, branch selectors (for VRV), ductwork (for Chiller),
 * and piping networks (refrigerant for VRF/VRV, chilled-water supply & return for Chiller).
 *
 * Guarantee: The sum of `capacityTons` across all `indoorUnits` matches `totalTons`.
 */
export function distributeHVACEquipment(params: {
  systemType: CoolingSystemType;
  building: BuildingDimensions;
  zones: RoomZoneLayout[];
  totalTons: number;
}): {
  indoorUnits: IndoorEquipmentItem[];
  outdoorUnits: OutdoorEquipmentItem[];
  branchSelectors: OutdoorEquipmentItem[];
  ahuUnits: IndoorEquipmentItem[];
  pipes: PipeSegment[];
  ducts: PipeSegment[];
  nominalUnitCapacityTons: number;
} {
  const { systemType, building, zones, totalTons } = params;

  // Nominal max capacity per single indoor terminal before splitting into multiple units within a zone
  const nominalUnitCapacityTons = systemType === "chiller" ? 6.0 : 3.5;

  const indoorUnits: IndoorEquipmentItem[] = [];
  const ahuUnits: IndoorEquipmentItem[] = [];
  const branchSelectors: OutdoorEquipmentItem[] = [];
  const pipes: PipeSegment[] = [];
  const ducts: PipeSegment[] = [];

  const ceilingY = Number((building.height3D - 0.18).toFixed(3));
  const pipeHeaderY = Number((building.height3D - 0.06).toFixed(3));

  let globalUnitIndex = 1;
  let runningTons = 0;

  // First pass: determine how many indoor units each zone requires
  const zoneUnitCounts = zones.map((z) =>
    Math.max(1, Math.min(4, Math.ceil(z.allocatedTons / nominalUnitCapacityTons))),
  );
  const totalIndoorCount = zoneUnitCounts.reduce((acc, n) => acc + n, 0);

  zones.forEach((zone, zIndex) => {
    const unitsInZone = zoneUnitCounts[zIndex];
    zone.indoorUnitCount = unitsInZone;

    const [zx, , zz] = zone.center3D;
    const [zw, , zd] = zone.size3D;
    const spanAlongX = zw >= zd;

    for (let u = 0; u < unitsInZone; u++) {
      const isVeryLastUnit = globalUnitIndex === totalIndoorCount;
      const rawUnitTons = zone.allocatedTons / unitsInZone;
      const unitTons = isVeryLastUnit
        ? Math.max(0.1, Number((totalTons - runningTons).toFixed(2)))
        : Number(rawUnitTons.toFixed(2));
      runningTons = Number((runningTons + unitTons).toFixed(2));

      // Offset multiple units within the same zone so they never overlap
      let ux = zx;
      let uz = zz;
      if (unitsInZone > 1) {
        const offsetFraction = (u + 0.5) / unitsInZone - 0.5;
        if (spanAlongX) {
          ux = Number((zx + offsetFraction * zw * 0.68).toFixed(3));
        } else {
          uz = Number((zz + offsetFraction * zd * 0.68).toFixed(3));
        }
      }

      const unitKind =
        systemType === "chiller"
          ? zone.allocatedTons >= 8
            ? "chiller-ahu"
            : "chiller-fcu"
          : systemType === "split"
            ? "split-indoor"
            : systemType === "vrv"
              ? "vrv-cassette"
              : "vrf-cassette";

      const unitName =
        systemType === "chiller"
          ? unitKind === "chiller-ahu"
            ? `Air Handling Unit AHU-${globalUnitIndex}`
            : `Chilled-Water FCU-${globalUnitIndex}`
          : systemType === "split"
            ? `Split AC Indoor Evaporator #${globalUnitIndex}`
            : systemType === "vrv"
              ? `VRV Smart Zone Cassette #${globalUnitIndex}`
              : `VRF 4-Way Cassette #${globalUnitIndex}`;

      const dims: [number, number, number] =
        systemType === "chiller"
          ? [Math.min(1.35, zw * 0.42), 0.34, Math.min(0.95, zd * 0.36)]
          : [Math.min(0.88, zw * 0.34), 0.18, Math.min(0.88, zd * 0.34)];

      const item: IndoorEquipmentItem = {
        id: `indoor-${globalUnitIndex}`,
        name: unitName,
        kind: unitKind,
        zoneId: zone.id,
        zoneNumber: zone.zoneNumber,
        position3D: [ux, ceilingY, uz],
        dimensions3D: dims,
        capacityTons: unitTons,
        airflowCfm: Math.round(unitTons * 400),
        targetTempC: zone.targetTempC,
        airflowVectors: [
          [1, -0.8, 0],
          [-1, -0.8, 0],
          [0, -0.8, 1],
          [0, -0.8, -1],
        ],
      };

      indoorUnits.push(item);
      if (systemType === "chiller") {
        ahuUnits.push(item);
      }

      globalUnitIndex++;
    }

    // For Chiller system: create overhead galvanized air distribution ductwork in each zone
    if (systemType === "chiller") {
      const ductY = Number((ceilingY - 0.04).toFixed(3));
      const halfSpan = (spanAlongX ? zw : zd) * 0.38;
      const startPt: Vector3Tuple = spanAlongX
        ? [Number((zx - halfSpan).toFixed(3)), ductY, zz]
        : [zx, ductY, Number((zz - halfSpan).toFixed(3))];
      const endPt: Vector3Tuple = spanAlongX
        ? [Number((zx + halfSpan).toFixed(3)), ductY, zz]
        : [zx, ductY, Number((zz + halfSpan).toFixed(3))];

      ducts.push({
        id: `duct-zone-${zone.zoneNumber}`,
        kind: "supply-air-duct",
        points: [startPt, endPt],
        radius: 0.14,
        color: "#94a3b8",
        flowDirection: 1,
        label: `Zone ${zone.zoneNumber} Supply Duct`,
      });
    }
  });

  // 2. Outdoor Equipment Placement (Positioned on mechanical pad to the left of the building)
  const outdoorUnits: OutdoorEquipmentItem[] = [];
  const plantX = Number((-building.width3D / 2 - 2.35).toFixed(3));

  if (systemType === "chiller") {
    // Chiller plant: 1 modular chiller up to 45 TR, 2 modular chillers above 45 TR (illustrative grouping)
    const chillerModules = totalTons > 45 ? 2 : 1;
    const tonsPerChiller = Number((totalTons / chillerModules).toFixed(1));
    const totalGpm = Math.round(totalTons * 2.4);

    for (let i = 0; i < chillerModules; i++) {
      const zOffset = chillerModules === 1 ? -0.9 : (i - 0.5) * 2.4 - 0.6;
      outdoorUnits.push({
        id: `chiller-plant-${i + 1}`,
        name: `Water/Air-Cooled Chiller CH-${i + 1}`,
        kind: "chiller-plant",
        position3D: [plantX, 0.72, Number(zOffset.toFixed(3))],
        dimensions3D: [1.9, 1.35, 1.35],
        capacityTons: tonsPerChiller,
        flowGpm: Math.round(totalGpm / chillerModules),
        label: `Chiller Plant (${tonsPerChiller} TR)`,
        subLabel: `${Math.round(totalGpm / chillerModules)} GPM • 7°C Supply`,
      });
    }

    // Chilled-Water Circulation Pump Skid
    outdoorUnits.push({
      id: "chilled-water-pump-1",
      name: "Primary Chilled-Water Pump Skid",
      kind: "chilled-water-pump",
      position3D: [Number((plantX + 0.65).toFixed(3)), 0.35, 1.35],
      dimensions3D: [0.85, 0.62, 0.75],
      capacityTons: totalTons,
      flowGpm: totalGpm,
      label: "CHW Pump Skid",
      subLabel: `${totalGpm} GPM Circulation`,
    });

    // Cooling Tower
    outdoorUnits.push({
      id: "cooling-tower-1",
      name: "Induced-Draft Cooling Tower",
      kind: "cooling-tower",
      position3D: [Number((plantX - 0.45).toFixed(3)), 0.85, 2.35],
      dimensions3D: [1.35, 1.65, 1.35],
      capacityTons: totalTons,
      flowGpm: Math.round(totalTons * 3.0),
      label: "Cooling Tower",
      subLabel: "Heat Rejection Loop",
    });
  } else {
    // Split AC, VRF, or VRV Outdoor Condensing Unit(s)
    const moduleCount = totalTons > 36 ? 3 : totalTons > 16 ? 2 : 1;
    const tonsPerModule = Number((totalTons / moduleCount).toFixed(1));
    const hpPerModule = Math.round(tonsPerModule * (systemType === "split" ? 1.2 : systemType === "vrv" ? 1.25 : 1.3));

    for (let i = 0; i < moduleCount; i++) {
      const zOffset = (i - (moduleCount - 1) / 2) * 1.55;
      outdoorUnits.push({
        id: `${systemType}-outdoor-${i + 1}`,
        name:
          systemType === "split"
            ? `Split AC Inverter Condenser #${i + 1}`
            : systemType === "vrv"
              ? `VRV Inverter Condensing Unit #${i + 1}`
              : `VRF Modular Condensing Unit #${i + 1}`,
        kind: systemType === "split" ? "split-outdoor" : systemType === "vrv" ? "vrv-heat-recovery" : "vrf-condenser",
        position3D: [plantX, 0.68, Number(zOffset.toFixed(3))],
        dimensions3D: [1.15, 1.32, 1.15],
        capacityTons: tonsPerModule,
        capacityHp: hpPerModule,
        label: systemType === "split" ? `Split AC Condenser #${i + 1}` : `${systemType.toUpperCase()} Outdoor Unit #${i + 1}`,
        subLabel: `~${hpPerModule} HP (${tonsPerModule} TR est.)`,
      });
    }
  }

  // 3. Piping Network Construction
  const riserX = Number((-building.width3D / 2 + 0.35).toFixed(3));
  const uniqueRows = Array.from(new Set(zones.map((z) => z.row))).sort((a, b) => a - b);
  const rowZCoords = uniqueRows.map((r) => {
    const rowZone = zones.find((z) => z.row === r);
    return rowZone ? rowZone.center3D[2] : 0;
  });

  const minRowZ = rowZCoords[0] ?? 0;
  const maxRowZ = rowZCoords[rowZCoords.length - 1] ?? 0;

  if (systemType === "chiller") {
    // Chilled-Water Supply (Blue #38bdf8) & Return (Amber/Orange #f59e0b) Dual Piping
    const supplyY = pipeHeaderY;
    const returnY = Number((pipeHeaderY - 0.12).toFixed(3));

    // Main riser from Chiller & Pump Skid into building ceiling header
    pipes.push({
      id: "chw-supply-main",
      kind: "chilled-water-supply",
      points: [
        [plantX + 0.65, 0.55, 1.35],
        [plantX + 0.65, supplyY, 1.35],
        [riserX, supplyY, 1.35],
        [riserX, supplyY, minRowZ],
        [riserX, supplyY, maxRowZ],
      ],
      radius: 0.055,
      color: "#38bdf8",
      flowDirection: 1,
      label: "Chilled-Water Supply (7°C)",
    });

    pipes.push({
      id: "chw-return-main",
      kind: "chilled-water-return",
      points: [
        [plantX - 0.2, 0.95, -0.6],
        [plantX - 0.2, returnY, -0.6],
        [riserX + 0.12, returnY, -0.6],
        [riserX + 0.12, returnY, minRowZ],
        [riserX + 0.12, returnY, maxRowZ],
      ],
      radius: 0.055,
      color: "#f59e0b",
      flowDirection: -1,
      label: "Chilled-Water Return (12°C)",
    });

    // Branches to each zone row and indoor AHU/FCU
    rowZCoords.forEach((rz, idx) => {
      const unitsInRow = indoorUnits.filter((u) => {
        const z = zones.find((zn) => zn.id === u.zoneId);
        return z?.row === uniqueRows[idx];
      });
      const maxUnitX = unitsInRow.reduce((m, u) => Math.max(m, u.position3D[0]), riserX + 1);

      pipes.push({
        id: `chw-supply-branch-${idx}`,
        kind: "chilled-water-supply",
        points: [
          [riserX, supplyY, rz],
          [maxUnitX, supplyY, rz],
        ],
        radius: 0.04,
        color: "#38bdf8",
        flowDirection: 1,
      });

      pipes.push({
        id: `chw-return-branch-${idx}`,
        kind: "chilled-water-return",
        points: [
          [riserX + 0.12, returnY, rz],
          [maxUnitX, returnY, rz],
        ],
        radius: 0.04,
        color: "#f59e0b",
        flowDirection: -1,
      });
    });
  } else {
    // VRF / VRV Refrigerant Piping Network
    const refY = pipeHeaderY;
    const recY = Number((pipeHeaderY - 0.09).toFixed(3));

    pipes.push({
      id: "ref-main-liquid",
      kind: "refrigerant-liquid",
      points: [
        [plantX + 0.5, 1.15, 0],
        [plantX + 0.5, refY, 0],
        [riserX, refY, 0],
        [riserX, refY, minRowZ],
        [riserX, refY, maxRowZ],
      ],
      radius: 0.042,
      color: "#d99a36",
      flowDirection: 1,
      label: "Refrigerant Liquid Line",
    });

    pipes.push({
      id: "ref-main-gas",
      kind: "refrigerant-gas",
      points: [
        [plantX + 0.5, 1.0, 0],
        [plantX + 0.5, recY, 0],
        [riserX + 0.1, recY, 0],
        [riserX + 0.1, recY, minRowZ],
        [riserX + 0.1, recY, maxRowZ],
      ],
      radius: 0.042,
      color: "#38bdf8",
      flowDirection: -1,
      label: "Refrigerant Suction Gas Line",
    });

    rowZCoords.forEach((rz, idx) => {
      const unitsInRow = indoorUnits.filter((u) => {
        const z = zones.find((zn) => zn.id === u.zoneId);
        return z?.row === uniqueRows[idx];
      });
      const maxUnitX = unitsInRow.reduce((m, u) => Math.max(m, u.position3D[0]), riserX + 1);

      // VRV includes a multi-zone Branch Selector (BS) controller box on each row header
      if (systemType === "vrv") {
        const bsX = Number((riserX + 0.65).toFixed(3));
        branchSelectors.push({
          id: `vrv-bs-${idx + 1}`,
          name: `VRV Branch Selector Box BS-${idx + 1}`,
          kind: "branch-selector",
          position3D: [bsX, Number((ceilingY + 0.02).toFixed(3)), rz],
          dimensions3D: [0.48, 0.18, 0.42],
          capacityTons: Number(
            unitsInRow.reduce((sum, u) => sum + u.capacityTons, 0).toFixed(1),
          ),
          label: `BS-${idx + 1} Zone Controller`,
          subLabel: "Independent Zone Valve Box",
        });
      }

      pipes.push({
        id: `ref-branch-liq-${idx}`,
        kind: "refrigerant-liquid",
        points: [
          [riserX, refY, rz],
          [maxUnitX, refY, rz],
        ],
        radius: 0.032,
        color: "#d99a36",
        flowDirection: 1,
      });

      pipes.push({
        id: `ref-branch-gas-${idx}`,
        kind: "refrigerant-gas",
        points: [
          [riserX + 0.1, recY, rz],
          [maxUnitX, recY, rz],
        ],
        radius: 0.032,
        color: systemType === "vrv" ? "#34d399" : "#38bdf8",
        flowDirection: -1,
      });

      // Individual drop connections to each indoor unit in the row
      unitsInRow.forEach((u) => {
        pipes.push({
          id: `ref-drop-${u.id}`,
          kind: "refrigerant-liquid",
          points: [
            [u.position3D[0], refY, rz],
            [u.position3D[0], u.position3D[1], u.position3D[2]],
          ],
          radius: 0.024,
          color: "#38bdf8",
          flowDirection: 1,
        });
      });
    });
  }

  return {
    indoorUnits,
    outdoorUnits,
    branchSelectors,
    ahuUnits,
    pipes,
    ducts,
    nominalUnitCapacityTons,
  };
}
