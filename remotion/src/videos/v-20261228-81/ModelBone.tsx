// The broken shin bone's approval sheet (v-20261228-81): whole from four sides, mid-repair (clot still in the gap, the
// cartilage callus bridging it and starting to turn spongy, the repair cells at work), then the break with its callus
// and the cut face of the wall (osteons), the spongy end and the marrow.
import React from "react";
import { useCurrentFrame } from "remotion";
import { OrganTurntable } from "../../three/BodyStage";
import { BoneCells, BoneCut } from "../../three/Bone";

const ModelBone: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <OrganTurntable size={[1.66, 0.5, 0.3]} at={[0, 0, -0.08]} tone="sky"
      close={[
        { look: [0.01, 0.02, 0], from: [0.07, 0.06, 0.4] },
        { look: [-0.5, 0.03, 0], from: [-0.43, 0.08, 0.36] },
      ]}>
      <BoneCut f={f * 7} gap={0.4} bleed={0.5} clot={0.6} callus={0.6} spongy={0.3} hard={0.1} lit={0} />
      <BoneCells f={f * 7} gap={0.4} callus={0.6} eat={0.6} build={0.5} />
    </OrganTurntable>
  );
};
export default ModelBone;
