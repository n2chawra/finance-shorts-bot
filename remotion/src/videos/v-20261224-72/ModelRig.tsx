// Turntable: the truck-mounted DTH borewell rig drilling, mast up and the rotary head part way down, with its compressor
// truck parked alongside and a little ahead (so both show from every side) and the air hose between them; then
// close-ups of the rotary head on the mast (gooseneck, swivel, motors, chain) and of the hole mouth (casing, drill pipe,
// clamp table, cuttings, rear jack, air manifold).
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { BoreRig } from "../../three/daylight/borerig";

const ModelRig: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={[17.6, 11.6, 7.2]} at={[2.1, 0, -1.5]} close={[{ look: [-6.0, 5.4, 0], from: [-8.6, 6.4, 2.3] }, { look: [-6.05, 0.4, 0], from: [-7.9, 1.4, 1.9] }]}>
      <BoreRig mast={1} headY={0.45} spin={f * 0.7} heap={1} compressorAt={[5.5, 0, -3.6]} compressorOn />
    </ModelTurntable>
  );
};
export default ModelRig;
