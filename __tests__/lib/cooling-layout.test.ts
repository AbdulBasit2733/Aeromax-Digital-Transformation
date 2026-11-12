import { describe, it, expect } from "vitest";
import { generateHVACLayout } from "@/lib/cooling/generateHVACLayout";

describe("generateHVACLayout — Dynamic 3D HVAC Engineering Layout Engine", () => {
  it("Scenario 1: Small office (1,000 sq ft) does not hardcode 4 indoor units", () => {
    const layout = generateHVACLayout({
      systemType: "vrf",
      facilityId: "office",
      areaSqFt: 1000,
      totalTons: 3.1,
      ceilingHeight: 10,
    });

    expect(layout.zoneCount).toBe(1);
    expect(layout.indoorUnits.length).toBe(1);
    expect(layout.totalAllocatedTons).toBeCloseTo(3.1, 1);
    expect(layout.building.widthFt * layout.building.depthFt).toBeGreaterThan(800);
  });

  it("Scenario 2: Medium office (3,500 sq ft) allocates zones & matches total capacity", () => {
    const layout = generateHVACLayout({
      systemType: "vrf",
      facilityId: "office",
      areaSqFt: 3500,
      totalTons: 10.4,
      ceilingHeight: 12,
    });

    expect(layout.zoneCount).toBe(4);
    expect(layout.indoorUnits.length).toBe(4);
    const zoneSum = layout.zones.reduce((s, z) => s + z.allocatedTons, 0);
    expect(zoneSum).toBeCloseTo(10.4, 1);
    expect(layout.totalAllocatedTons).toBeCloseTo(10.4, 1);
  });

  it("Scenario 3: Large commercial space (10,000 sq ft) maintains sensible aspect ratio and scales indoor units", () => {
    const layout = generateHVACLayout({
      systemType: "vrf",
      facilityId: "office",
      areaSqFt: 10000,
      totalTons: 28.5,
      ceilingHeight: 12,
    });

    expect(layout.zoneCount).toBeGreaterThanOrEqual(8);
    expect(layout.indoorUnits.length).toBeGreaterThanOrEqual(8);
    const aspectRatio = layout.building.width3D / layout.building.depth3D;
    expect(aspectRatio).toBeGreaterThanOrEqual(1.15);
    expect(aspectRatio).toBeLessThanOrEqual(1.65);
    expect(layout.totalAllocatedTons).toBeCloseTo(28.5, 1);
  });

  it("Scenario 4: Factory with high heat load subdivides zones when load per zone exceeds nominal unit capacity", () => {
    const layout = generateHVACLayout({
      systemType: "vrf",
      facilityId: "industrial",
      areaSqFt: 4500,
      totalTons: 24.2,
      ceilingHeight: 16,
    });

    expect(layout.zoneCount).toBe(3);
    // 24.2 TR across 3 zones (~8.07 TR/zone) exceeds 3.5 TR/unit, so each zone receives 3 units -> 9 units total
    expect(layout.indoorUnits.length).toBe(9);
    expect(layout.totalAllocatedTons).toBeCloseTo(24.2, 1);
  });

  it("Scenario 5: Warehouse with high ceiling increases vertical 3D building height", () => {
    const lowCeiling = generateHVACLayout({
      systemType: "vrf",
      facilityId: "warehouse",
      areaSqFt: 6000,
      totalTons: 12.0,
      ceilingHeight: 10,
    });
    const highCeiling = generateHVACLayout({
      systemType: "vrf",
      facilityId: "warehouse",
      areaSqFt: 6000,
      totalTons: 18.0,
      ceilingHeight: 24,
    });

    expect(highCeiling.building.height3D).toBeGreaterThan(lowCeiling.building.height3D);
    expect(highCeiling.building.heightFt).toBe(24);
  });

  it("Scenario 6, 7, 8: VRF, VRV, and Chiller systems generate distinct equipment and piping types", () => {
    const vrf = generateHVACLayout({
      systemType: "vrf",
      areaSqFt: 3500,
      totalTons: 15.0,
      ceilingHeight: 12,
    });
    const vrv = generateHVACLayout({
      systemType: "vrv",
      areaSqFt: 3500,
      totalTons: 15.0,
      ceilingHeight: 12,
    });
    const chiller = generateHVACLayout({
      systemType: "chiller",
      areaSqFt: 3500,
      totalTons: 15.0,
      ceilingHeight: 12,
    });

    expect(vrf.indoorUnits[0].kind).toBe("vrf-cassette");
    expect(vrf.branchSelectors.length).toBe(0);
    expect(vrf.ducts.length).toBe(0);

    expect(vrv.indoorUnits[0].kind).toBe("vrv-cassette");
    expect(vrv.branchSelectors.length).toBeGreaterThan(0);

    expect(["chiller-fcu", "chiller-ahu"]).toContain(chiller.indoorUnits[0].kind);
    expect(chiller.ducts.length).toBe(chiller.zoneCount);
    expect(chiller.outdoorUnits.some((u) => u.kind === "chiller-plant")).toBe(true);
    expect(chiller.outdoorUnits.some((u) => u.kind === "chilled-water-pump")).toBe(true);
    expect(chiller.outdoorUnits.some((u) => u.kind === "cooling-tower")).toBe(true);
    expect(chiller.pipes.some((p) => p.kind === "chilled-water-supply")).toBe(true);
    expect(chiller.pipes.some((p) => p.kind === "chilled-water-return")).toBe(true);
  });

  it("Scenario 9: Changing room/zone count while keeping the same floor area redistributes indoor units without overlap", () => {
    const twoZones = generateHVACLayout({
      systemType: "vrf",
      facilityId: "office",
      areaSqFt: 3500,
      totalTons: 7.0,
      ceilingHeight: 12,
      zoneCount: 2,
    });
    const sixZones = generateHVACLayout({
      systemType: "vrf",
      facilityId: "office",
      areaSqFt: 3500,
      totalTons: 7.0,
      ceilingHeight: 12,
      zoneCount: 6,
    });

    expect(twoZones.zoneCount).toBe(2);
    expect(twoZones.indoorUnits.length).toBe(2);
    expect(sixZones.zoneCount).toBe(6);
    expect(sixZones.indoorUnits.length).toBe(6);

    // Ensure no two indoor units share the same 3D coordinate
    const coords = new Set(
      sixZones.indoorUnits.map((u) => `${u.position3D[0]},${u.position3D[2]}`),
    );
    expect(coords.size).toBe(sixZones.indoorUnits.length);
  });

  it("Scenario 10: Increasing cooling capacity updates zone allocations and adds indoor units dynamically", () => {
    const moderateLoad = generateHVACLayout({
      systemType: "vrf",
      facilityId: "industrial",
      areaSqFt: 3500,
      totalTons: 9.0,
      ceilingHeight: 12,
      zoneCount: 3,
    });
    const highLoad = generateHVACLayout({
      systemType: "vrf",
      facilityId: "industrial",
      areaSqFt: 3500,
      totalTons: 21.0,
      ceilingHeight: 12,
      zoneCount: 3,
    });

    expect(moderateLoad.indoorUnits.length).toBe(3);
    expect(highLoad.indoorUnits.length).toBe(6);
    expect(highLoad.totalAllocatedTons).toBeCloseTo(21.0, 1);
  });

  it("Scenario 11: Split AC generates split-indoor evaporators and split-outdoor condensing units", () => {
    const splitLayout = generateHVACLayout({
      systemType: "split",
      facilityId: "office",
      areaSqFt: 3000,
      totalTons: 8.5,
      ceilingHeight: 11,
      zoneCount: 3,
    });

    expect(splitLayout.systemType).toBe("split");
    expect(splitLayout.indoorUnits.length).toBeGreaterThanOrEqual(3);
    expect(splitLayout.indoorUnits[0].kind).toBe("split-indoor");
    expect(splitLayout.outdoorUnits.length).toBeGreaterThanOrEqual(1);
    expect(splitLayout.outdoorUnits[0].kind).toBe("split-outdoor");
    expect(splitLayout.pipes.some((p) => p.kind === "refrigerant-liquid")).toBe(true);
    expect(splitLayout.pipes.some((p) => p.kind === "refrigerant-gas")).toBe(true);
  });
});
