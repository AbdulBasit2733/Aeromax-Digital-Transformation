"use client";

import React from "react";
import { HVACLayoutResult } from "@/lib/cooling/coolingTypes";
import { IndoorUnit } from "./IndoorUnit";
import { OutdoorUnit } from "./OutdoorUnit";
import { ChilledWaterPipes } from "./ChilledWaterPipes";
import { AirflowParticles } from "./AirflowParticles";

interface ChillerSystemProps {
  layout: HVACLayoutResult;
  showLabels: boolean;
  showConnections: boolean;
  showAirflow: boolean;
  animate: boolean;
}

export const ChillerSystem = React.memo(function ChillerSystem({
  layout,
  showLabels,
  showConnections,
  showAirflow,
  animate,
}: ChillerSystemProps) {
  return (
    <group name="chiller-system">
      {/* Chiller Plant, Circulation Pump Skid & Cooling Tower */}
      {layout.outdoorUnits.map((unit) => (
        <OutdoorUnit
          key={unit.id}
          unit={unit}
          showLabels={showLabels}
          animate={animate}
        />
      ))}

      {/* Indoor Chilled-Water AHU / Ducted FCU Units */}
      {layout.indoorUnits.map((unit) => (
        <IndoorUnit key={unit.id} unit={unit} />
      ))}

      {/* Chilled-Water Supply (Blue) & Return (Amber) Mains + Air Distribution Ducts */}
      {showConnections && (
        <ChilledWaterPipes
          pipes={layout.pipes}
          ducts={layout.ducts}
          animate={animate}
        />
      )}

      {/* Conditioned Air Distribution from AHUs & Duct Diffusers */}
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
