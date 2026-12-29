// Turntable: the car's petrol tank cut open (the hero close-up of the explanation): front half cut away, petrol at
// 60%, the rich vapour above it with its few air specks, and the bullet hole spurting petrol. Close-ups: into the
// cut-open inside (liquid, vapour, air, float, baffles), then on the hole and its jet.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { FuelTank, TANK } from "../../three/daylight/fueltank";

const ModelTank: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={TANK.size} at={TANK.centre}
      close={[{ look: [-0.09, 0.12, -0.04], from: [0.05, 0.24, 0.3] }, { look: [0.35, 0.05, -0.07], from: [0.56, 0.14, 0.2] }]}>
      <FuelTank cut={1} level={0.6} vapour={1} air={1} hole={1} t={f / fps} />
    </ModelTurntable>
  );
};
export default ModelTank;
