"use client";

import React from "react";
import { Html } from "@react-three/drei";
import { CoolingSystemType, RoomZoneLayout } from "@/lib/cooling/coolingTypes";

interface RoomZoneProps {
  zone: RoomZoneLayout;
  facilityId: string;
  systemType: CoolingSystemType;
  showLabels: boolean;
  occupantsInZone: number;
}

export const RoomZone = React.memo(function RoomZone({
  zone,
  facilityId,
  systemType,
  showLabels,
  occupantsInZone,
}: RoomZoneProps) {
  const [cx, , cz] = zone.center3D;
  const [zw, , zd] = zone.size3D;

  const floorColor =
    facilityId === "cleanroom"
      ? "#1b314e"
      : facilityId === "office"
        ? "#212b46"
        : facilityId === "warehouse"
          ? "#252b3b"
          : "#1d253b";

  const borderColor =
    systemType === "vrv"
      ? zone.zoneMode === "eco-cooling"
        ? "#34d399"
        : "#38bdf8"
      : "#D0ADFF";

  // Cap rendered 3D people per zone for clean visual spacing
  const visiblePeople = Math.min(6, Math.max(0, occupantsInZone));

  return (
    <group position={[cx, 0.02, cz]}>
      {/* Zone Floor Pad */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[zw - 0.14, 0.03, zd - 0.14]} />
        <meshStandardMaterial color={floorColor} roughness={0.75} metalness={0.15} />
      </mesh>

      {/* Subtle Zone Perimeter Accent Strip */}
      <mesh position={[0, 0.018, 0]}>
        <boxGeometry args={[zw - 0.08, 0.008, zd - 0.08]} />
        <meshStandardMaterial
          color={borderColor}
          transparent
          opacity={0.22}
          roughness={0.4}
        />
      </mesh>

      {/* Space-Specific Interior Architectural Props */}
      {facilityId === "office" && (
        <group position={[0, 0.02, 0]}>
          {/* Workstation Desk */}
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <boxGeometry args={[Math.min(1.3, zw * 0.42), 0.05, Math.min(0.68, zd * 0.3)]} />
            <meshStandardMaterial color="#b4834b" roughness={0.55} metalness={0.1} />
          </mesh>
          <mesh position={[-Math.min(0.55, zw * 0.18), 0.17, 0]} castShadow>
            <boxGeometry args={[0.06, 0.34, Math.min(0.58, zd * 0.26)]} />
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </mesh>
          <mesh position={[Math.min(0.55, zw * 0.18), 0.17, 0]} castShadow>
            <boxGeometry args={[0.06, 0.34, Math.min(0.58, zd * 0.26)]} />
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </mesh>
          {/* Dual Glowing Monitors */}
          <mesh position={[-0.22, 0.48, -0.1]} castShadow>
            <boxGeometry args={[0.32, 0.22, 0.03]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0.22, 0.48, -0.1]} castShadow>
            <boxGeometry args={[0.32, 0.22, 0.03]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.45} />
          </mesh>
        </group>
      )}

      {facilityId === "industrial" && (
        <group position={[0, 0.02, 0]}>
          {/* CNC Manufacturing Unit */}
          <mesh position={[0, 0.42, -0.12]} castShadow receiveShadow>
            <boxGeometry args={[Math.min(1.4, zw * 0.44), 0.84, Math.min(0.85, zd * 0.34)]} />
            <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.45} />
          </mesh>
          {/* Safety Window & Status Beacon */}
          <mesh position={[0, 0.46, -0.12 + Math.min(0.43, zd * 0.17)]}>
            <boxGeometry args={[Math.min(0.75, zw * 0.24), 0.4, 0.03]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.3} metalness={0.5} />
          </mesh>
          <mesh position={[0.42, 0.92, -0.12]}>
            <cylinderGeometry args={[0.04, 0.04, 0.16, 12]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      {facilityId === "cleanroom" && (
        <group position={[0, 0.02, 0]}>
          {/* Stainless Laminar Flow Bench */}
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[Math.min(1.35, zw * 0.44), 0.88, Math.min(0.72, zd * 0.3)]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.65} />
          </mesh>
          {/* UV Sterile Hood Glow */}
          <mesh position={[0, 0.65, Math.min(0.36, zd * 0.15)]}>
            <boxGeometry args={[Math.min(1.1, zw * 0.36), 0.18, 0.03]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.55} />
          </mesh>
        </group>
      )}

      {facilityId === "warehouse" && (
        <group position={[0, 0.02, 0]}>
          {/* High-Bay Pallet Rack & Cargo Crates */}
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
            <boxGeometry args={[Math.min(1.45, zw * 0.46), 1.12, Math.min(0.72, zd * 0.3)]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[-0.28, 0.35, 0]} castShadow>
            <boxGeometry args={[0.45, 0.38, 0.56]} />
            <meshStandardMaterial color="#d97706" roughness={0.7} />
          </mesh>
          <mesh position={[0.28, 0.82, 0]} castShadow>
            <boxGeometry args={[0.45, 0.38, 0.56]} />
            <meshStandardMaterial color="#eab308" roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* Stylized 3D Occupants in Zone */}
      {Array.from({ length: visiblePeople }).map((_, idx) => {
        const angle = (idx / Math.max(1, visiblePeople)) * Math.PI * 2 + 0.5;
        const radiusX = Math.min(zw * 0.32, 0.95);
        const radiusZ = Math.min(zd * 0.32, 0.8);
        const px = Math.cos(angle) * radiusX;
        const pz = Math.sin(angle) * radiusZ;

        return (
          <group key={idx} position={[px, 0.02, pz]}>
            {/* Body */}
            <mesh position={[0, 0.28, 0]} castShadow>
              <capsuleGeometry args={[0.075, 0.28, 4, 8]} />
              <meshStandardMaterial
                color={
                  facilityId === "cleanroom"
                    ? "#f8fafc"
                    : facilityId === "office"
                      ? "#3b82f6"
                      : "#eab308"
                }
                roughness={0.5}
              />
            </mesh>
            {/* Head */}
            <mesh position={[0, 0.56, 0]} castShadow>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color="#f5cfa0" roughness={0.5} />
            </mesh>
          </group>
        );
      })}

      {/* Zone Capacity & Setpoint Tag */}
      {showLabels && (
        <Html
          position={[0, 0.14, zd * 0.34]}
          center
          distanceFactor={20}
          zIndexRange={[15, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div className="px-2 py-0.5 rounded bg-deep/90 border border-plum-border/80 text-[10px] font-mono text-slate-200 whitespace-nowrap shadow">
            <span className="text-accent font-bold">Z{zone.zoneNumber}</span>{" "}
            <span>{zone.allocatedTons} TR</span>
            {systemType === "vrv" && (
              <span className="ml-1 text-emerald-400">• {zone.targetTempC}°C</span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
});
