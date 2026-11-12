"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { HVACLayoutResult } from "@/lib/cooling/coolingTypes";
import { SceneControlState } from "./SceneControls";
import { BuildingModel } from "./BuildingModel";
import { RoomZone } from "./RoomZone";
import { VRFSystem } from "./VRFSystem";
import { VRVSystem } from "./VRVSystem";
import { ChillerSystem } from "./ChillerSystem";
import { WebGLFallback } from "./SceneLoader";

interface CoolingSceneProps {
  layout: HVACLayoutResult;
  occupancy: number;
  controls: SceneControlState;
  zoomSignal: number;
  resetSignal: number;
}

export function CoolingScene({
  layout,
  occupancy,
  controls,
  zoomSignal,
  resetSignal,
}: CoolingSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const orbitRef = useRef<OrbitControlsImpl | null>(null);
  const [webglSupported] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      return Boolean(gl);
    } catch {
      return false;
    }
  });
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  // Subscribe to reduced-motion preference changes
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Pause animation when 3D viewport is scrolled out of view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Handle toolbar Zoom In / Zoom Out signals
  useEffect(() => {
    if (zoomSignal === 0 || !orbitRef.current) return;
    const ctrl = orbitRef.current;
    const cam = ctrl.object;
    const target = ctrl.target;
    const offset = cam.position.clone().sub(target);
    const scale = zoomSignal > 0 ? 0.84 : 1.18;
    const nextLen = Math.max(10, Math.min(46, offset.length() * scale));
    offset.setLength(nextLen);
    cam.position.copy(target).add(offset);
    ctrl.update();
  }, [zoomSignal]);

  // Handle Reset Camera signal
  useEffect(() => {
    if (resetSignal === 0 || !orbitRef.current) return;
    const ctrl = orbitRef.current;
    const dist = Math.max(16, layout.building.width3D * 1.18);
    ctrl.object.position.set(dist * 0.85, dist * 0.72, dist * 0.95);
    ctrl.target.set(-0.6, layout.building.height3D * 0.35, 0);
    ctrl.update();
  }, [resetSignal, layout.building.width3D, layout.building.height3D]);

  if (!webglSupported) {
    return <WebGLFallback layout={layout} />;
  }

  const animate = isVisible && !prefersReducedMotion;
  const camDist = Math.max(16, layout.building.width3D * 1.18);
  const occupantsPerZone = Math.max(
    1,
    Math.round(occupancy / Math.max(1, layout.zones.length)),
  );

  return (
    <div ref={containerRef} className="w-full h-full relative select-none">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        frameloop={animate ? "always" : "demand"}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#0b101e"]} />
        <fog attach="fog" args={["#0b101e", 34, 72]} />

        {/* Default Isometric-like Perspective Angle */}
        <PerspectiveCamera
          makeDefault
          position={[camDist * 0.85, camDist * 0.72, camDist * 0.95]}
          fov={36}
          near={0.5}
          far={120}
        />

        <OrbitControls
          ref={orbitRef}
          target={[-0.6, layout.building.height3D * 0.35, 0]}
          enableDamping
          dampingFactor={0.08}
          minDistance={9}
          maxDistance={46}
          minPolarAngle={0.25}
          maxPolarAngle={Math.PI / 2 - 0.06}
        />

        {/* Engineering Studio Lighting */}
        <ambientLight intensity={0.68} />
        <hemisphereLight args={["#e2e8f0", "#0f172a", 0.55]} />
        <directionalLight
          position={[16, 24, 14]}
          intensity={1.35}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-18}
        />
        <directionalLight position={[-14, 12, -10]} intensity={0.45} color="#38bdf8" />

        {/* Subtle Architectural Ground Grid */}
        <gridHelper
          args={[54, 27, "#D0ADFF", "#2D1347"]}
          position={[0, -0.27, 0]}
        />

        {/* Procedural Commercial Building Cutaway */}
        <BuildingModel
          layout={layout}
          showWalls={controls.showWalls}
          showCeiling={controls.showCeiling}
          showLabels={controls.showLabels}
        />

        {/* Room Zones, Floor Materials, Props & Occupants */}
        {layout.zones.map((zone) => (
          <RoomZone
            key={zone.id}
            zone={zone}
            facilityId={layout.facilityId}
            systemType={layout.systemType}
            showLabels={controls.showLabels}
            occupantsInZone={occupantsPerZone}
          />
        ))}

        {/* System-Specific 3D HVAC Equipment, Piping & Airflow */}
        {(layout.systemType === "split" || layout.systemType === "vrf") && (
          <VRFSystem
            layout={layout}
            showLabels={controls.showLabels}
            showConnections={controls.showConnections}
            showAirflow={controls.showAirflow}
            animate={animate}
          />
        )}

        {layout.systemType === "vrv" && (
          <VRVSystem
            layout={layout}
            showLabels={controls.showLabels}
            showConnections={controls.showConnections}
            showAirflow={controls.showAirflow}
            animate={animate}
          />
        )}

        {layout.systemType === "chiller" && (
          <ChillerSystem
            layout={layout}
            showLabels={controls.showLabels}
            showConnections={controls.showConnections}
            showAirflow={controls.showAirflow}
            animate={animate}
          />
        )}

        <ContactShadows
          position={[0, -0.26, 0]}
          opacity={0.45}
          scale={38}
          blur={2.2}
          far={8}
        />
      </Canvas>
    </div>
  );
}
