"use client";

import React, { useState } from "react";
import { IndoorEquipmentItem } from "@/lib/cooling/coolingTypes";
import { EquipmentTooltip } from "./EquipmentTooltip";

interface IndoorUnitProps {
  unit: IndoorEquipmentItem;
}

export const IndoorUnit = React.memo(function IndoorUnit({ unit }: IndoorUnitProps) {
  const [hovered, setHovered] = useState(false);
  const [w, h, d] = unit.dimensions3D;
  const isChillerUnit = unit.kind === "chiller-ahu" || unit.kind === "chiller-fcu";

  return (
    <group
      position={unit.position3D}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
    >
      {isChillerUnit ? (
        /* Chilled-Water AHU / Ducted Fan Coil Unit */
        <group>
          {/* Insulated Steel Cabinet */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial
              color={hovered ? "#60a5fa" : "#2563eb"}
              roughness={0.35}
              metalness={0.55}
            />
          </mesh>
          {/* Chilled-Water Coil Inspection Panel */}
          <mesh position={[0, -h * 0.52, 0]}>
            <boxGeometry args={[w * 0.86, 0.02, d * 0.82]} />
            <meshStandardMaterial color="#93c5fd" roughness={0.3} metalness={0.6} />
          </mesh>
          {/* Supply Air Plenum Collar */}
          <mesh position={[w * 0.45, 0, 0]}>
            <boxGeometry args={[0.14, h * 0.72, d * 0.68]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.7} />
          </mesh>
        </group>
      ) : (
        /* VRF / VRV 4-Way Ceiling Cassette Unit */
        <group>
          {/* Main Recessed Fascia Panel */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial
              color={hovered ? "#fef3c7" : "#f8fafc"}
              roughness={0.3}
              metalness={0.2}
            />
          </mesh>
          {/* Center Return Air Grille */}
          <mesh position={[0, -h * 0.52, 0]}>
            <boxGeometry args={[w * 0.54, 0.02, d * 0.54]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
          {/* 4-Way Discharge Louver Slots */}
          {(
            [
              [0, -h * 0.52, d * 0.38, w * 0.62, 0.025, 0.06],
              [0, -h * 0.52, -d * 0.38, w * 0.62, 0.025, 0.06],
              [w * 0.38, -h * 0.52, 0, 0.06, 0.025, d * 0.62],
              [-w * 0.38, -h * 0.52, 0, 0.06, 0.025, d * 0.62],
            ] as [number, number, number, number, number, number][]
          ).map(([lx, ly, lz, lw, lh, ld], idx) => (
            <mesh key={idx} position={[lx, ly, lz]}>
              <boxGeometry args={[lw, lh, ld]} />
              <meshStandardMaterial
                color={unit.kind === "vrv-cassette" ? "#34d399" : "#38bdf8"}
                emissive={unit.kind === "vrv-cassette" ? "#10b981" : "#0284c7"}
                emissiveIntensity={hovered ? 0.8 : 0.35}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Hover Information Card */}
      {hovered && (
        <EquipmentTooltip
          position={[0, h + 0.55, 0]}
          title={unit.name}
          subtitle={
            unit.kind === "chiller-ahu"
              ? "Chilled-Water AHU"
              : unit.kind === "chiller-fcu"
                ? "Ducted Chilled-Water FCU"
                : unit.kind === "split-indoor"
                  ? "Split AC Indoor Evaporator"
                  : unit.kind === "vrv-cassette"
                    ? "VRV Smart Zone Cassette"
                    : "VRF 4-Way Cassette"
          }
          zoneLabel={`Zone ${unit.zoneNumber}`}
          capacityLabel={`${unit.capacityTons} Tons (${Math.round(unit.capacityTons * 12000).toLocaleString()} BTU/h)`}
          detailLabel={
            unit.kind === "vrv-cassette"
              ? `${unit.airflowCfm} CFM • Setpoint ${unit.targetTempC}°C`
              : `${unit.airflowCfm} CFM Supply Air`
          }
          accentColor={isChillerUnit ? "#38bdf8" : "#D0ADFF"}
        />
      )}
    </group>
  );
});
