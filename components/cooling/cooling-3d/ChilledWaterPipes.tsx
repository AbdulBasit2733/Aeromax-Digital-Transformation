"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PipeSegment } from "@/lib/cooling/coolingTypes";

interface ChilledWaterPipesProps {
  pipes: PipeSegment[];
  ducts: PipeSegment[];
  animate?: boolean;
}

interface ChwTube {
  id: string;
  curve: THREE.CatmullRomCurve3;
  geometry: THREE.TubeGeometry;
  color: string;
  direction: 1 | -1;
}

export const ChilledWaterPipes = React.memo(function ChilledWaterPipes({
  pipes,
  ducts,
  animate = true,
}: ChilledWaterPipesProps) {
  const pulseGroupRef = useRef<THREE.Group | null>(null);

  const waterTubes = useMemo<ChwTube[]>(() => {
    return pipes
      .filter((p) => p.points.length >= 2)
      .map((pipe) => {
        const vectors = pipe.points.map((pt) => new THREE.Vector3(pt[0], pt[1], pt[2]));
        const curve = new THREE.CatmullRomCurve3(vectors, false, "catmullrom", 0.05);
        const geometry = new THREE.TubeGeometry(curve, Math.max(8, vectors.length * 6), pipe.radius, 10, false);
        return {
          id: pipe.id,
          curve,
          geometry,
          color: pipe.color,
          direction: pipe.flowDirection,
        };
      });
  }, [pipes]);

  useEffect(() => {
    return () => {
      waterTubes.forEach((t) => t.geometry.dispose());
    };
  }, [waterTubes]);

  useFrame(({ clock }) => {
    if (!animate || !pulseGroupRef.current) return;
    const t = clock.getElapsedTime() * 0.28;
    const children = pulseGroupRef.current.children;

    for (let i = 0; i < waterTubes.length; i++) {
      const tube = waterTubes[i];
      const mesh = children[i] as THREE.Mesh | undefined;
      if (!mesh) continue;
      let progress = (t + i * 0.21) % 1;
      if (tube.direction < 0) progress = 1 - progress;
      const pt = tube.curve.getPointAt(progress);
      mesh.position.copy(pt);
    }
  });

  return (
    <group name="chilled-water-and-ducts">
      {/* Insulated Supply (Blue 7°C) & Return (Amber 12°C) Chilled-Water Pipes */}
      {waterTubes.map((t) => (
        <mesh key={t.id} geometry={t.geometry}>
          <meshStandardMaterial
            color={t.color}
            roughness={0.35}
            metalness={0.55}
          />
        </mesh>
      ))}

      {/* Animated Chilled-Water Flow Indicators */}
      <group ref={pulseGroupRef}>
        {waterTubes.map((t) => (
          <mesh key={`chw-pulse-${t.id}`}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshBasicMaterial color={t.color} />
          </mesh>
        ))}
      </group>

      {/* Galvanized Sheet-Metal Air Distribution Ducts per Zone */}
      {ducts.map((duct) => {
        if (duct.points.length < 2) return null;
        const [start, end] = duct.points;
        const cx = (start[0] + end[0]) / 2;
        const cy = (start[1] + end[1]) / 2;
        const cz = (start[2] + end[2]) / 2;
        const lenX = Math.max(0.28, Math.abs(end[0] - start[0]));
        const lenZ = Math.max(0.28, Math.abs(end[2] - start[2]));

        return (
          <group key={duct.id} position={[cx, cy, cz]}>
            <mesh castShadow>
              <boxGeometry args={[lenX, 0.2, lenZ]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.32} metalness={0.72} />
            </mesh>
            {/* Diffuser Grille Slots under Duct */}
            {[-0.32, 0, 0.32].map((frac, idx) => (
              <mesh
                key={idx}
                position={[
                  lenX > lenZ ? lenX * frac : 0,
                  -0.11,
                  lenZ > lenX ? lenZ * frac : 0,
                ]}
              >
                <boxGeometry args={[0.24, 0.02, 0.24]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
});
