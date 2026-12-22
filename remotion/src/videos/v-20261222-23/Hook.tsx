// Hook: "The Chinook's two rotors overlap, and the blades never touch."
// Frame 0: close above the hovering Chinook, the overlap patch in the middle of the frame, a yellow front blade and a red
// rear blade already sweeping through it in turn with their tip trails, the patch flashing the colour of whichever blade
// is in it. "Chinook's": its name writes on; "rotors": the front disc's rim lights cyan, the rear red; "overlap": the
// patch flares; "never" (medium): the camera eases back to the whole helicopter, the blades still crossing.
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
  const never = m.at("never", 56);
  const touch = m.at("touch", 64);
  // a front blade is just entering the patch at frame 0 (front blades point into it at π)
  const psi = Math.PI - 0.45 + f * 0.075;
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi, blur: 0, frontLit: 0.25 + 0.6 * k01(f, rotors, 8), rearLit: 0.25 + 0.6 * k01(f, rotors + 4, 8), overlap: 0.6 + 0.4 * k01(f, overlap, 8), turns: 0.7 + 0.3 * k01(f, overlap, 8), trail: 1, markFront: 0, markRear: 1 }} hit={[name, overlap, touch]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 30)} seed="v2221-hook" />
        <Focus at={A.overlap!.look} range={9} />
        <Label3D at={at([CHK.bodyX[1] - 0.6, CHK.h + 1.0, 0])} offset={[0.6, 0.9, 0.8]} text="CHINOOK" start={name} end={never} px={64} color={TECH.white} />
      </Valley3D>
    </Freeze>
  );
};
export default Hook;
