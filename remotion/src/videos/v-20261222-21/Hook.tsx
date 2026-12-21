// Hook: "The Chinook's two rotors overlap, and the blades never touch."
// Frame 0: looking down on the hovering Chinook, both rotors turning. "Chinook's": its name writes on; "rotors": the front
// disc lights cyan, the rear red; "overlap" (close): the shared patch lights yellow as the camera drops to it; "blades":
// a yellow front blade sweeps in as the rear one leaves; "never" (medium): the camera eases back, the blades crossing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CHK, Focus, Label3D, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, Valley3D } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const name = m.at("chinooks", 4);
  const rotors = m.at("rotors", 14);
  const overlap = m.at("overlap", 30);
  const blades = m.at("blades", 46);
  const never = m.at("never", 56);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi: f * 0.11, blur: 0.25, frontLit: k01(f, rotors, 8) * 0.8, rearLit: k01(f, rotors + 4, 8) * 0.8, overlap: k01(f, overlap, 10), markFront: f >= blades ? 0 : -1, markRear: f >= blades ? 1 : -1 }} hit={[name, overlap, never]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 24)} seed="v2221-hook" />
        <Focus at={A.top!.look} range={8} />
        <Label3D at={at([CHK.bodyX[0] + 0.4, CHK.h + 1.2, 0])} offset={[-0.8, 0.8, -0.6]} text="CHINOOK" start={name} end={overlap + 4} px={64} color={TECH.white} />
      </Valley3D>
    </Freeze>
  );
};
export default Hook;
