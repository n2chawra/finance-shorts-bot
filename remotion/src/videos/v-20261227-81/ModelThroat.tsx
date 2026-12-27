// The throat crossing's approval sheet (v-20261227-81): whole from four sides, then the epiglottis over the voice box
// and the split where the windpipe and the food pipe part.
import React from "react";
import { useCurrentFrame } from "remotion";
import { OrganTurntable } from "../../three/BodyStage";
import { ThroatCut } from "../../three/Throat";

const ModelThroat: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <OrganTurntable size={[1.32, 1.16, 0.3]} at={[0.06, 0.05, -0.1]} tone="teal"
      close={[
        { look: [0.06, -0.02, -0.03], from: [0.3, 0.1, 0.62] },
        { look: [0.01, -0.27, -0.03], from: [0.32, -0.2, 0.85] },
      ]}>
      <ThroatCut f={f * 7} swallow={0.35} lit={0.3} />
    </OrganTurntable>
  );
};
export default ModelThroat;
