"use client";

import React from "react";
import { Html } from "@react-three/drei";
import { HVACLayoutResult } from "@/lib/cooling/coolingTypes";

interface BuildingModelProps {
  layout: HVACLayoutResult;
  showWalls: boolean;
  showCeiling: boolean;
  showLabels: boolean;
}

export const BuildingModel = React.memo(function BuildingModel({
  layout,
  showWalls,
  showCeiling,
  showLabels,
}: BuildingModelProps) {
  const { building, partitions } = layout;
  const { width3D: W, depth3D: D, height3D: H } = building;
  const hw = W / 2;
  const hd = D / 2;
  const wallThickness = 0.14;

  const plantX = -hw - 2.35;
  const padDepth = Math.max(4.4, Math.min(D * 0.72, layout.outdoorUnits.length * 1.9 + 1.6));

  return (
    <group name="building-shell">
      {/* 1. Main Structural Foundation Plinth */}
      <mesh position={[0, -0.14, 0]} receiveShadow>
        <boxGeometry args={[W + 0.45, 0.28, D + 0.45]} />
        <meshStandardMaterial color="#161d31" roughness={0.85} metalness={0.15} />
      </mesh>

      {/* Lavender Perimeter Engineering Trim */}
      <mesh position={[0, 0.005, 0]} receiveShadow>
        <boxGeometry args={[W + 0.12, 0.02, D + 0.12]} />
        <meshStandardMaterial color="#D0ADFF" roughness={0.4} metalness={0.6} />
      </mesh>

      {/* 2. Exterior Mechanical Plant Concrete Pad (Left of Building) */}
      <group position={[plantX, 0, 0]}>
        <mesh position={[0, -0.08, 0]} receiveShadow>
          <boxGeometry args={[2.9, 0.2, padDepth]} />
          <meshStandardMaterial color="#27324b" roughness={0.8} metalness={0.2} />
        </mesh>
        {/* Yellow Safety Perimeter Curb on Mechanical Pad */}
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[2.78, 0.03, padDepth - 0.12]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
      </group>

      {/* 3. Back Wall (North) — Solid Architectural Cutaway Anchor */}
      <group position={[0, H / 2, -hd]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[W, H, wallThickness]} />
          <meshStandardMaterial
            color="#1e2942"
            roughness={0.65}
            metalness={0.2}
            transparent
            opacity={showWalls ? 0.92 : 0.3}
          />
        </mesh>
        {/* Architectural Ribbon Window on Back Wall */}
        {showWalls && (
          <mesh position={[0, H * 0.08, wallThickness * 0.55]}>
            <boxGeometry args={[W * 0.76, H * 0.36, 0.02]} />
            <meshStandardMaterial
              color="#38bdf8"
              roughness={0.15}
              metalness={0.8}
              transparent
              opacity={0.28}
            />
          </mesh>
        )}
      </group>

      {/* 4. Left Wall (West — Mechanical Riser Side) */}
      <group position={[-hw, H / 2, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[wallThickness, H, D]} />
          <meshStandardMaterial
            color="#1c263e"
            roughness={0.65}
            metalness={0.2}
            transparent
            opacity={showWalls ? 0.78 : 0.25}
          />
        </mesh>
      </group>

      {/* 5. Front & Right Cutaway Glass Curtain Walls (Toggled by showWalls) */}
      {showWalls && (
        <>
          {/* Front Curtain Wall (South) with Entrance Frame */}
          <group position={[0, H / 2, hd]}>
            <mesh>
              <boxGeometry args={[W, H, 0.06]} />
              <meshStandardMaterial
                color="#60a5fa"
                roughness={0.15}
                metalness={0.6}
                transparent
                opacity={0.14}
              />
            </mesh>
            {/* Top Parapet Coping */}
            <mesh position={[0, H / 2, 0]}>
              <boxGeometry args={[W + 0.1, 0.08, 0.14]} />
              <meshStandardMaterial color="#D0ADFF" roughness={0.35} metalness={0.6} />
            </mesh>
            {/* Double Glass Entrance Door Frame & Canopy */}
            <mesh position={[0, -H * 0.16, 0.05]}>
              <boxGeometry args={[1.6, H * 0.65, 0.06]} />
              <meshStandardMaterial
                color="#38bdf8"
                roughness={0.2}
                metalness={0.7}
                transparent
                opacity={0.32}
              />
            </mesh>
            <mesh position={[0, H * 0.18, 0.38]}>
              <boxGeometry args={[2.1, 0.08, 0.75]} />
              <meshStandardMaterial color="#D0ADFF" roughness={0.35} metalness={0.6} />
            </mesh>
          </group>

          {/* Right Curtain Wall (East) */}
          <group position={[hw, H / 2, 0]}>
            <mesh>
              <boxGeometry args={[0.06, H, D]} />
              <meshStandardMaterial
                color="#60a5fa"
                roughness={0.15}
                metalness={0.6}
                transparent
                opacity={0.14}
              />
            </mesh>
            <mesh position={[0, H / 2, 0]}>
              <boxGeometry args={[0.14, 0.08, D + 0.1]} />
              <meshStandardMaterial color="#D0ADFF" roughness={0.35} metalness={0.6} />
            </mesh>
          </group>
        </>
      )}

      {/* 6. Corner Structural Columns */}
      {(
        [
          [-hw, -hd],
          [hw, -hd],
          [-hw, hd],
          [hw, hd],
        ] as [number, number][]
      ).map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, H / 2, cz]} castShadow>
          <boxGeometry args={[0.22, H + 0.04, 0.22]} />
          <meshStandardMaterial
            color="#334155"
            roughness={0.5}
            metalness={0.4}
            transparent
            opacity={idx >= 2 && !showWalls ? 0.35 : 0.95}
          />
        </mesh>
      ))}

      {/* 7. Interior Room Zone Partition Walls */}
      {partitions.map((part) => (
        <group key={part.id} position={part.position3D}>
          {/* Lower solid partition */}
          <mesh
            position={[0, -part.size3D[1] * 0.2, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry
              args={[part.size3D[0], part.size3D[1] * 0.6, part.size3D[2]]}
            />
            <meshStandardMaterial
              color="#293552"
              roughness={0.65}
              metalness={0.2}
              transparent
              opacity={showWalls ? 0.88 : 0.42}
            />
          </mesh>
          {/* Upper glazed acoustic partition */}
          <mesh position={[0, part.size3D[1] * 0.28, 0]}>
            <boxGeometry
              args={[part.size3D[0], part.size3D[1] * 0.36, part.size3D[2]]}
            />
            <meshStandardMaterial
              color="#7dd3fc"
              roughness={0.2}
              metalness={0.6}
              transparent
              opacity={showWalls ? 0.22 : 0.1}
            />
          </mesh>
        </group>
      ))}

      {/* 8. Toggleable Ceiling Structural Truss & Acoustic Grid */}
      {showCeiling && (
        <group position={[0, H, 0]}>
          {/* Translucent ceiling plane */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[W - 0.1, 0.04, D - 0.1]} />
            <meshStandardMaterial
              color="#1e293b"
              roughness={0.5}
              metalness={0.3}
              transparent
              opacity={0.28}
            />
          </mesh>
          {/* Longitudinal ceiling beams */}
          {[-0.28, 0, 0.28].map((frac, idx) => (
            <mesh key={idx} position={[0, 0.03, D * frac]}>
              <boxGeometry args={[W - 0.15, 0.05, 0.07]} />
              <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.5} />
            </mesh>
          ))}
        </group>
      )}

      {/* 9. Architectural Dimension Readouts */}
      {showLabels && (
        <>
          <Html
            position={[0, 0.08, hd + 0.85]}
            center
            distanceFactor={20}
            zIndexRange={[10, 0]}
            style={{ pointerEvents: "none" }}
          >
            <div className="px-2 py-0.5 rounded bg-deep/90 border border-plum-border/80 text-[10px] font-mono text-slate-300 whitespace-nowrap">
              {building.widthFt} ft × {building.depthFt} ft ({(building.widthFt * building.depthFt).toLocaleString()} sq ft)
            </div>
          </Html>
          <Html
            position={[hw + 0.65, H / 2, hd]}
            center
            distanceFactor={20}
            zIndexRange={[10, 0]}
            style={{ pointerEvents: "none" }}
          >
            <div className="px-1.5 py-0.5 rounded bg-deep/90 border border-plum-border/80 text-[10px] font-mono text-accent whitespace-nowrap">
              ↕ {building.heightFt} ft ceiling
            </div>
          </Html>
        </>
      )}
    </group>
  );
});
