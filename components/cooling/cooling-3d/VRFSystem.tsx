"use client";

import React from "react";
import { HVACLayoutResult } from "@/lib/cooling/coolingTypes";
import { IndoorUnit } from "./IndoorUnit";
import { OutdoorUnit } from "./OutdoorUnit";
import { RefrigerantPipes } from "./RefrigerantPipes";
import { AirflowParticles } from "./AirflowParticles";

interface VRFSystemProps {
  layout: HVACLayoutResult;
  showLabels: boolean;
  showConnections: boolean;
  showAirflow: boolean;
  animate: boolean;
}

export const VRFSystem = React.memo(function VRFSystem({
  layout,
  showLabels,
  showConnections,
  showAirflow,
  animate,
}: VRFSystemProps) {
  return (
    <group name="vrf-system">
      {/* Outdoor VRF Condensing Unit(s) */}
      {layout.outdoorUnits.map((unit) => (
        <OutdoorUnit
          key={unit.id}
          unit={unit}
          showLabels={showLabels}
          animate={animate}
        />
      ))}

      {/* Indoor 4-Way Cassette Units Distributed Across Zones */}
      {layout.indoorUnits.map((unit) => (
        <IndoorUnit key={unit.id} unit={unit} />
      ))}

      {/* Two-Pipe Refrigerant Distribution Network */}
      {showConnections && (
        <RefrigerantPipes pipes={layout.pipes} animate={animate} />
      )}

      {/* Animated Cool Airflow into Each Room Zone */}
      {showAirflow && (
        <AirflowParticles
          indoorUnits={layout.indoorUnits}
          buildingHeight3D={layout.building.height3D}
          animate={animate}
        />
      )}
    </group>
  );
});
