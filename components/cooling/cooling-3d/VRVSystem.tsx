"use client";

import React from "react";
import { HVACLayoutResult } from "@/lib/cooling/coolingTypes";
import { IndoorUnit } from "./IndoorUnit";
import { OutdoorUnit } from "./OutdoorUnit";
import { RefrigerantPipes } from "./RefrigerantPipes";
import { AirflowParticles } from "./AirflowParticles";

interface VRVSystemProps {
  layout: HVACLayoutResult;
  showLabels: boolean;
  showConnections: boolean;
  showAirflow: boolean;
  animate: boolean;
}

export const VRVSystem = React.memo(function VRVSystem({
  layout,
  showLabels,
  showConnections,
  showAirflow,
  animate,
}: VRVSystemProps) {
  return (
    <group name="vrv-system">
      {/* Outdoor VRV Inverter Heat-Recovery Unit(s) */}
      {layout.outdoorUnits.map((unit) => (
        <OutdoorUnit
          key={unit.id}
          unit={unit}
          showLabels={showLabels}
          animate={animate}
        />
      ))}

      {/* Ceiling Multi-Zone Branch Selector (BS) Valve Boxes */}
      {layout.branchSelectors.map((bs) => (
        <OutdoorUnit
          key={bs.id}
          unit={bs}
          showLabels={false}
          animate={animate}
        />
      ))}

      {/* Independently Controlled Zone Cassette Units */}
      {layout.indoorUnits.map((unit) => (
        <IndoorUnit key={unit.id} unit={unit} />
      ))}

      {/* Three-Pipe Refrigerant Network */}
      {showConnections && (
        <RefrigerantPipes pipes={layout.pipes} animate={animate} />
      )}

      {/* Animated Zone Airflow */}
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
