"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { IndoorEquipmentItem } from "@/lib/cooling/coolingTypes";

interface AirflowParticlesProps {
  indoorUnits: IndoorEquipmentItem[];
  buildingHeight3D: number;
  animate?: boolean;
}

interface StreamSeed {
  unitPos: THREE.Vector3;
  dirX: number;
  dirZ: number;
  phase: number;
  maxDrop: number;
  spread: number;
}

export const AirflowParticles = React.memo(function AirflowParticles({
  indoorUnits,
  buildingHeight3D,
  animate = true,
}: AirflowParticlesProps) {
  const instancedRef = useRef<THREE.InstancedMesh | null>(null);
  const ringGroupRef = useRef<THREE.Group | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Create 8 directional airflow particles per indoor unit (2 per 4-way louver)
  const seeds = useMemo<StreamSeed[]>(() => {
    const list: StreamSeed[] = [];
    const maxDrop = Math.max(1.2, buildingHeight3D * 0.68);
    const dirs: [number, number][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    indoorUnits.forEach((unit, uIdx) => {
      const basePos = new THREE.Vector3(
        unit.position3D[0],
        unit.position3D[1] - 0.12,
        unit.position3D[2],
      );
      const spreadScale = Math.min(1.4, Math.max(0.65, unit.capacityTons * 0.24));

      dirs.forEach(([dx, dz], dIdx) => {
        for (let k = 0; k < 2; k++) {
          list.push({
            unitPos: basePos,
            dirX: dx,
            dirZ: dz,
            phase: ((uIdx * 0.19 + dIdx * 0.25 + k * 0.5) % 1),
            maxDrop,
            spread: spreadScale,
          });
        }
      });
    });

    return list;
  }, [indoorUnits, buildingHeight3D]);

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.getElapsedTime();

    if (instancedRef.current) {
      for (let i = 0; i < seeds.length; i++) {
        const s = seeds[i];
        const progress = (t * 0.48 + s.phase) % 1;
        // Smooth curved trajectory outward and downward from the indoor unit
        const outward = Math.sin(progress * Math.PI * 0.65) * s.spread;
        const downward = progress * s.maxDrop;

        dummy.position.set(
          s.unitPos.x + s.dirX * outward,
          s.unitPos.y - downward,
          s.unitPos.z + s.dirZ * outward,
        );

        const scale = Math.sin(progress * Math.PI) * 1.15;
        dummy.scale.setScalar(Math.max(0.1, scale));
        dummy.updateMatrix();
        instancedRef.current.setMatrixAt(i, dummy.matrix);
      }
      instancedRef.current.instanceMatrix.needsUpdate = true;
    }

    if (ringGroupRef.current) {
      const children = ringGroupRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const ring = children[i] as THREE.Mesh;
        const unit = indoorUnits[i];
        if (!unit) continue;
        const wave = (t * 0.42 + i * 0.23) % 1;
        ring.position.set(
          unit.position3D[0],
          unit.position3D[1] - 0.2 - wave * (buildingHeight3D * 0.55),
          unit.position3D[2],
        );
        const s = 0.45 + wave * 1.1;
        ring.scale.set(s, s, 1);
      }
    }
  });

  if (indoorUnits.length === 0) return null;

  return (
    <group name="cooling-airflow">
      {/* Translucent Cool-Air Diffusion Cones under Each Indoor Unit */}
      {indoorUnits.map((u) => (
        <mesh
          key={`cone-${u.id}`}
          position={[u.position3D[0], u.position3D[1] - buildingHeight3D * 0.32, u.position3D[2]]}
        >
          <coneGeometry args={[0.95, buildingHeight3D * 0.58, 16, 1, true]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.09}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Gentle Descending Airflow Wave Rings */}
      <group ref={ringGroupRef}>
        {indoorUnits.map((u) => (
          <mesh key={`ring-${u.id}`} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.38, 0.44, 24]} />
            <meshBasicMaterial
              color="#7dd3fc"
              transparent
              opacity={0.28}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Instanced Soft Blue Airflow Particles */}
      <instancedMesh
        ref={instancedRef}
        args={[undefined, undefined, Math.max(1, seeds.length)]}
      >
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0.68} depthWrite={false} />
      </instancedMesh>
    </group>
  );
});
