// Hook: "खून बाहर निकलता है, और साफ़ होकर लौटता है, कैसे?"
// Frame 0 (wide): the patient in the blue recliner, dark blood already running out along the tube into the
// machine; "बाहर": the camera glides in toward the machine following the dark line; "साफ़": the pump turns and
// bright blood comes out of the filter; "लौटता": close on the forearm, bright blood running back in beside the
// dark line leaving; "कैसे": both keep flowing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ARM_CLOSE, Cam, camAt, FIRST, k01, MACHINE_MED, Station, World } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const out = m.at("बाहर", 24);
  const clean = m.at("साफ़", 48);
  const back = m.at("लौटता", 70);
  const how = m.at("कैसे", 100);
  const pose = camAt(f, [
    FIRST,
    { at: out, ...MACHINE_MED },
    { at: back, ...ARM_CLOSE },
    { at: how, pos: [0.75, 1.2, 1.45], look: [-0.05, 0.8, 0.42], fov: 40 },
  ], 22);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={clean} at={[-0.8, 0.96, 0.43]} amt={0.04}>
        <Station f={f} art={1} ven={k01(f, clean - 4, 34)} drain={k01(f, clean, 30)} pumpSpeed={0.12} />
      </Punch>
    </World>
  );
};
export default Hook;
