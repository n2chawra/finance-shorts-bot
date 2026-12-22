// Weave: "Blades from both rotors take turns through the same patch of sky, each slipping in just as the other's slips out."
// Starts on the hook's last framing. "Blades": the camera pushes in over the overlap; "turns": the rotors slow so the weave
// reads, the yellow front blade and the red rear blade trailing their tip paths; the patch flashes cyan while a front blade
// is in it and red while a rear one is, so the turn-taking shows with the sound off; "patch": it flares; "slipping" and
// "out": the rotor whose blade is leaving dims its rim as the other's lights.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CHK, Focus, Label3D, overlapOwner, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, Valley3D } from "./props";

const Weave: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const blade = m.at("blades", 2);
  const turns = m.at("turns", 14);
  const shared = m.at("patch", 30);
  const slip = m.at("slipping", 44);
  const sky = m.at("sky", 38);
  // the rotors turn at the hook's speed, then ease down on "turns" so each pass takes about a second
  const v = (t: number) => 0.075 - 0.04 * k01(t, turns, 16);
  let psi = Math.PI - 0.9;
  for (let t = 0; t < f; t++) psi += v(t);
  const o = overlapOwner(psi, 0.8);
  const swap = k01(f, slip, 10);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />} rise={-0.3 * k01(f, sky, 14)}
        heli={{ psi, blur: 0, frontLit: 0.35 + 0.55 * (0.5 + swap * (o.front - 0.5)), rearLit: 0.35 + 0.55 * (0.5 + swap * (o.rear - 0.5)), overlap: 0.6 + 0.4 * k01(f, shared, 8), turns: 1, trail: 1, markFront: 0, markRear: 1 }} hit={[blade, shared, slip]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 30)} seed="v2221-weave" />
        <Focus at={A.overlap!.look} range={9} />
        {/* the open question: what times them? a "?" over the spine, where the drive is hidden, from the line's first words */}
        <Label3D at={at([-1.6, CHK.shaftY + 1.6, 0])} offset={[-0.6, 0.6, -0.9]} text="?" start={m.at("rotors", 24)} px={140} color={TECH.amber} />
      </Valley3D>
    </Freeze>
  );
};
export default Weave;
