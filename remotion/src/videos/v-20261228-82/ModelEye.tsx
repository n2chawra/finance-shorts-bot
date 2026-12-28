// The eye's approval sheet (v-20261228-82): the eyeball cut through the middle, whole from four sides, then the floaters in
// the gel with their shadows on the retina, and the front (cornea, iris, lens on its zonules).
import React from "react";
import { useCurrentFrame } from "remotion";
import { OrganTurntable } from "../../three/BodyStage";
import { EyeCut } from "../../three/Eye";

const ModelEye: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <OrganTurntable size={[1.75, 1.35, 0.6]} at={[-0.18, 0, -0.22]} tone="amber"
      close={[
        { look: [-0.3, 0.02, -0.3], from: [-0.02, 0.12, 0.5] },
        { look: [0.47, 0.17, -0.04], from: [0.78, 0.3, 0.46] },
      ]}>
      <EyeCut f={f * 7} strands={0.7} drift={0.2} light={0.8} shadow={0.8} detach={0.6} />
    </OrganTurntable>
  );
};
export default ModelEye;
