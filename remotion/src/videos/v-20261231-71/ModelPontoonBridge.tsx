// Turntable: the Magh Mela pontoon bridge (peepe ka pul) over the brown Ganga at Prayagraj, its deck full of pilgrims.
// Close-ups: low on the upstream side at a drum's nose, under the deck edge (the drum's seams and rust at the waterline,
// the saddles, I-beams and cross channels, the nose eye, shackle and anchor wire into the water, the foam); then on the
// deck (chequered plates under straw and sand, the kerb, bamboo posts and coir ropes, a flag pole, a lamp, the walkers' feet).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { PeepaPul, PUL } from "../../three/daylight/peepapul";

const ModelPontoonBridge: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={PUL.size} at={PUL.centre} ground="#6b5a40"
      close={[{ look: [-5.6, 0.85, -3.7], from: [-1.6, 1.35, -10.4] }, { look: [-2.4, 2.1, -1.8], from: [3.4, 3.7, -6.2] }]}>
      <PeepaPul t={4 + f / fps} load={0.7} />
    </ModelTurntable>
  );
};
export default ModelPontoonBridge;
