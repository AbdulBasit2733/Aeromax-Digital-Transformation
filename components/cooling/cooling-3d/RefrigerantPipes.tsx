"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PipeSegment } from "@/lib/cooling/coolingTypes";

interface RefrigerantPipesProps {
  pipes: PipeSegment[];
  animate?: boolean;
}

interface TubeEntry {
  id: string;
  curve: THREE.CatmullRomCurve3;
  geometry: THREE.TubeGeometry;
  color: string;
  direction: 1 | -1;
}

export const RefrigerantPipes = React.memo(function RefrigerantPipes({
  pipes,
  animate = true,
}: RefrigerantPipesProps) {
  const pulseGroupRef = useRef<THREE.Group | null>(null);

  const tubes = useMemo<TubeEntry[]>(() => {
    return pipes
      .filter((p) => p.points.length >= 2)
      .map((pipe) => {
        const vectors = pipe.points.map((pt) => new THREE.Vector3(pt[0], pt[1], pt[2]));
        const curve = new THREE.CatmullRomCurve3(vectors, false, "catmullrom", 0.05);
        const geometry = new THREE.TubeGeometry(curve, Math.max(8, vectors.length * 6), pipe.radius, 8, false);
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
      tubes.forEach((t) => t.geometry.dispose());
    };
  }, [tubes]);

  useFrame(({ clock }) => {
    if (!animate || !pulseGroupRef.current) return;
    const t = clock.getElapsedTime() * 0.32;
    const children = pulseGroupRef.current.children;

    for (let i = 0; i < tubes.length; i++) {
      const tube = tubes[i];
      const mesh = children[i] as THREE.Mesh | undefined;
      if (!mesh) continue;
      let progress = (t + i * 0.17) % 1;
      if (tube.direction < 0) progress = 1 - progress;
      const pt = tube.curve.getPointAt(progress);
      mesh.position.copy(pt);
    }
  });

  return (
    <group name="refrigerant-piping">
      {tubes.map((t) => (
        <mesh key={t.id} geometry={t.geometry}>
          <meshStandardMaterial
            color={t.color}
            roughness={0.3}
            metalness={0.75}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}

      {/* Animated Refrigerant Flow Pulses */}
      <group ref={pulseGroupRef}>
        {tubes.map((t) => (
          <mesh key={`pulse-${t.id}`}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial color={t.color} />
          </mesh>
        ))}
      </group>
    </group>
  );
});
