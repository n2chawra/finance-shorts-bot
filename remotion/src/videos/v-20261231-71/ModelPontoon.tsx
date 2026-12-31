// Turntable: one peepa (the steel pontoon of the Kumbh / Magh Mela bridges) floating in its block of brown Ganga water,
// cut open down its middle. Close-ups: inside at the watertight bulkhead with its stiffeners, the T-section ring frames
// and stringers and the red section of the plate; then outside on the upstream end: the bolted manhole lid on its
// coaming, a lifting lug, the mooring bitts and the anchor eye with its shackle, thimble and wire rope.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { Peepa, PEEPA, peepaPose } from "../../three/daylight/peepa";

const ModelPontoon: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = 1.2 + f / fps;
  const { cy } = peepaPose(t, 0, 0);
  return (
    <ModelTurntable size={PEEPA.size} at={PEEPA.centre} ground="#8b7c62"
      close={[{ look: [-0.4, cy - 0.15, -0.35], from: [1.9, cy + 0.35, 2.6] }, { look: [4.3, cy + 0.45, -0.15], from: [6.7, cy + 1.35, -2.3] }]}>
      <Peepa t={t} cut={0.8} />
    </ModelTurntable>
  );
};
export default ModelPontoon;
