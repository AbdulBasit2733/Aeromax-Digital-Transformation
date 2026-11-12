"use client";

import React, { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { OutdoorEquipmentItem } from "@/lib/cooling/coolingTypes";
import { EquipmentTooltip } from "./EquipmentTooltip";

interface OutdoorUnitProps {
  unit: OutdoorEquipmentItem;
  showLabels: boolean;
  animate?: boolean;
}

export const OutdoorUnit = React.memo(function OutdoorUnit({
  unit,
  showLabels,
  animate = true,
}: OutdoorUnitProps) {
  const [hovered, setHovered] = useState(false);
  const fanRef = useRef<THREE.Group | null>(null);
  const [w, h, d] = unit.dimensions3D;

  useFrame((_, delta) => {
    if (animate && fanRef.current) {
      fanRef.current.rotation.y += delta * 6.5;
    }
  });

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
      {unit.kind === "chiller-plant" ? (
        /* Central Chiller Plant Skid (Evaporator + Condenser Barrels + Compressor) */
        <group>
          {/* Heavy Steel Skid Base & Cabinet */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w, h * 0.55, d]} />
            <meshStandardMaterial
              color={hovered ? "#3b82f6" : "#1e40af"}
              roughness={0.4}
              metalness={0.55}
            />
          </mesh>
          {/* Evaporator Shell Barrel */}
          <mesh
            position={[0, h * 0.32, -d * 0.22]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.24, 0.24, w * 0.88, 16]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.3} metalness={0.65} />
          </mesh>
          {/* Condenser Shell Barrel */}
          <mesh
            position={[0, h * 0.32, d * 0.22]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.22, 0.22, w * 0.88, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.35} metalness={0.7} />
          </mesh>
        </group>
      ) : unit.kind === "cooling-tower" ? (
        /* Induced-Draft Cooling Tower with Spinning Top Fan */
        <group>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial
              color={hovered ? "#cbd5e1" : "#64748b"}
              roughness={0.45}
              metalness={0.45}
            />
          </mesh>
          {/* Top Fan Shroud */}
          <mesh position={[0, h * 0.52, 0]}>
            <cylinderGeometry args={[w * 0.36, w * 0.4, 0.14, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} />
          </mesh>
          <group ref={fanRef} position={[0, h * 0.58, 0]}>
            <mesh>
              <boxGeometry args={[w * 0.62, 0.02, 0.09]} />
              <meshStandardMaterial color="#38bdf8" />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[w * 0.62, 0.02, 0.09]} />
              <meshStandardMaterial color="#38bdf8" />
            </mesh>
          </group>
        </group>
      ) : unit.kind === "chilled-water-pump" ? (
        /* Chilled-Water Circulation Pump Skid */
        <group>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial
              color={hovered ? "#DECAFF" : "#D0ADFF"}
              roughness={0.35}
              metalness={0.55}
            />
          </mesh>
        </group>
      ) : unit.kind === "branch-selector" ? (
        /* VRV Multi-Zone Branch Selector (BS) Box */
        <group>
          <mesh castShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial
              color={hovered ? "#6ee7b7" : "#10b981"}
              roughness={0.35}
              metalness={0.5}
            />
          </mesh>
        </group>
      ) : (
        /* VRF / VRV Modular Top-Discharge Condensing Unit */
        <group>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial
              color={
                hovered
                  ? "#DECAFF"
                  : unit.kind === "vrv-heat-recovery"
                    ? "#cbd5e1"
                    : "#D0ADFF"
              }
              roughness={0.38}
              metalness={0.48}
            />
          </mesh>
          {/* Dark Louvered Coil Grille */}
          <mesh position={[w * 0.51, 0, 0]}>
            <boxGeometry args={[0.02, h * 0.72, d * 0.82]} />
            <meshStandardMaterial color="#0f172a" roughness={0.7} />
          </mesh>
          {/* Top Fan Ring & Rotating Blades */}
          <mesh position={[0, h * 0.51, 0]}>
            <cylinderGeometry args={[w * 0.36, w * 0.36, 0.06, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.6} />
          </mesh>
          <group ref={fanRef} position={[0, h * 0.55, 0]}>
            <mesh>
              <boxGeometry args={[w * 0.6, 0.02, 0.08]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[w * 0.6, 0.02, 0.08]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
          </group>
        </group>
      )}

      {/* Persistent Label on Primary Outdoor Equipment */}
      {showLabels &&
        (unit.kind === "chiller-plant" ||
          unit.kind === "split-outdoor" ||
          unit.kind === "vrf-condenser" ||
          unit.kind === "vrv-heat-recovery") &&
        unit.id.endsWith("-1") && (
          <Html
            position={[0, h * 0.75 + 0.45, 0]}
            center
            distanceFactor={20}
            zIndexRange={[20, 0]}
            style={{ pointerEvents: "none" }}
          >
            <div className="px-2 py-1 rounded bg-deep/90 border border-accent/70 text-[10px] font-mono text-white whitespace-nowrap shadow-lg">
              <div className="text-accent font-bold">{unit.label}</div>
              <div className="text-slate-300 text-[9px]">{unit.subLabel}</div>
            </div>
          </Html>
        )}

      {/* Hover Tooltip */}
      {hovered && (
        <EquipmentTooltip
          position={[0, h + 0.65, 0]}
          title={unit.name}
          subtitle="Outdoor Plant Equipment"
          capacityLabel={`${unit.capacityTons} Tons`}
          detailLabel={unit.subLabel}
          accentColor="#D0ADFF"
        />
      )}
    </group>
  );
});
