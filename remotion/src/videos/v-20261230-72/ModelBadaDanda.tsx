// Turntable: Puri's Bada Danda on Rath Yatra day, the crowd packed behind the bamboo railings, the pullers leaning back on
// the four ropes in the empty chariot lane, the barricade ahead and the temple's spire at the far end.
// The whole views frame the street from the barricade to the temple; the near (+z) row is cut to its shop fronts (`lowNear`)
// so the street, the crowd, the pullers and the far row read from the camera's side.
// Close-ups: the pullers' hands closed round the rope, then the barricade across the road with a watch tower and constables.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { BadaDanda } from "../../three/daylight/badadanda";

const ModelBadaDanda: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={[125, 22, 40]} at={[-31, 0, 0]} ground="#b89c74"
      close={[{ look: [-23, 0.85, -1.3], from: [-19.6, 1.7, -3.7] }, { look: [30.5, 0.6, 6], from: [21, 1.0, -3] }]}>
      <BadaDanda t={2 + f / fps} pull={0.8} crowd={0.85} lowNear />
    </ModelTurntable>
  );
};
export default ModelBadaDanda;
