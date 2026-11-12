export type CoolingSystemType = "split" | "chiller" | "vrf" | "vrv";

export type FacilityTypeId = "office" | "industrial" | "cleanroom" | "warehouse";

export type Vector3Tuple = [number, number, number];

export interface BuildingDimensions {
  /** Actual footprint width in feet */
  widthFt: number;
  /** Actual footprint depth in feet */
  depthFt: number;
  /** Actual ceiling height in feet */
  heightFt: number;
  /** 3D scene width in Three.js world units */
  width3D: number;
  /** 3D scene depth in Three.js world units */
  depth3D: number;
  /** 3D scene height in Three.js world units */
  height3D: number;
  /** World units per foot ratio */
  scaleFactor: number;
}

export interface RoomZoneLayout {
  id: string;
  zoneNumber: number;
  name: string;
  row: number;
  col: number;
  center3D: Vector3Tuple;
  size3D: [number, number, number];
  areaSqFt: number;
  allocatedTons: number;
  allocatedBtuh: number;
  allocatedCfm: number;
  targetTempC: number;
  zoneMode: "cooling" | "eco-cooling" | "precision";
  indoorUnitCount: number;
}

export type IndoorEquipmentKind =
  | "split-indoor"
  | "vrf-cassette"
  | "vrv-cassette"
  | "chiller-fcu"
  | "chiller-ahu";

export interface IndoorEquipmentItem {
  id: string;
  name: string;
  kind: IndoorEquipmentKind;
  zoneId: string;
  zoneNumber: number;
  position3D: Vector3Tuple;
  dimensions3D: [number, number, number];
  capacityTons: number;
  airflowCfm: number;
  targetTempC: number;
  airflowVectors: Vector3Tuple[];
}

export type OutdoorEquipmentKind =
  | "split-outdoor"
  | "vrf-condenser"
  | "vrv-heat-recovery"
  | "chiller-plant"
  | "cooling-tower"
  | "chilled-water-pump"
  | "branch-selector";

export interface OutdoorEquipmentItem {
  id: string;
  name: string;
  kind: OutdoorEquipmentKind;
  position3D: Vector3Tuple;
  dimensions3D: [number, number, number];
  capacityTons: number;
  capacityHp?: number;
  flowGpm?: number;
  label: string;
  subLabel: string;
}

export type PipeKind =
  | "refrigerant-liquid"
  | "refrigerant-gas"
  | "refrigerant-recovery"
  | "chilled-water-supply"
  | "chilled-water-return"
  | "supply-air-duct";

export interface PipeSegment {
  id: string;
  kind: PipeKind;
  points: Vector3Tuple[];
  radius: number;
  color: string;
  flowDirection: 1 | -1;
  label?: string;
}

export interface PartitionWall {
  id: string;
  position3D: Vector3Tuple;
  size3D: [number, number, number];
  axis: "x" | "z";
}

export interface HVACLayoutInput {
  systemType: CoolingSystemType;
  facilityId?: string;
  areaSqFt: number;
  totalTons: number;
  ceilingHeight: number;
  /** Optional explicit room/zone count. When omitted or <= 0, estimated from area & facility type */
  zoneCount?: number;
  occupancy?: number;
}

export interface HVACLayoutResult {
  systemType: CoolingSystemType;
  facilityId: string;
  building: BuildingDimensions;
  zoneCount: number;
  isZoneCountEstimated: boolean;
  gridRows: number;
  gridCols: number;
  zones: RoomZoneLayout[];
  partitions: PartitionWall[];
  indoorUnits: IndoorEquipmentItem[];
  outdoorUnits: OutdoorEquipmentItem[];
  branchSelectors: OutdoorEquipmentItem[];
  ahuUnits: IndoorEquipmentItem[];
  pipes: PipeSegment[];
  ducts: PipeSegment[];
  totalAllocatedTons: number;
  nominalUnitCapacityTons: number;
}
