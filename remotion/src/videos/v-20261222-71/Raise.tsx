// Raise: "गुजरात के पालनपुर-बोटाद रूट पर, तार {fact4} मीटर ऊपर है।"
// Looking along the open line, tall masts marching away: "गुजरात": a stacked container train appears far down the
// line, rolling in; "रूट": the camera slides along the masts toward the track; "तार": the contact wire lifts up the
// tall masts from an ordinary line's height, and a yellow staff by the track draws up from the rail to it; "मीटर":
// the staff's board flips up with the figure and the route's name; "ऊपर": the wire settles with a little bounce as the
// stacks roll in under it with room to spare.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { ContainerTrain, HeightStaff } from "../../three/daylight/freight";
import { Cam, camAt, FR, HIGH_WIRE, k01, World } from "./props";

type Params = { fig?: { wire?: string } };

const Raise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wire = (p.beat.params as Params).fig?.wire ?? "";
  const route = m.at("रूट", 49);
  const taar = m.at("तार", 66);
  const patri = taar + 10;
  const meter = m.at("मीटर", 105);
  const upar = m.at("ऊपर", 113);
  const rise = k01(f, taar, 28);
  const settle = f > taar + 28 ? Math.exp(-(f - taar - 28) / 8) * Math.sin((f - taar - 28) * 0.5) * 0.06 : 0;
  const w = FR.normalWire + (HIGH_WIRE - FR.normalWire) * rise + settle;
  // the stack's front reaches the staff only once the wire is up
  const head = -121 + f * 0.77;
  const pose = camAt(f, [
    { at: 0, pos: [9, 5.0, 7.5], look: [1, 5.6, -1.5], fov: 46 },
    { at: route, pos: [8.5, 5.3, 8], look: [0.8, 5.9, -1.2], fov: 46 },
    { at: meter - 6, pos: [9, 5.4, 10.5], look: [0.5, 5.0, 0], fov: 46 },
  ], 22);
  return (
    <World f={f + 540} look={pose.look} wire={w} thick={0.13} every={45} mastH={HIGH_WIRE + 1.6}>
      <Cam pose={pose} />
      <Punch f={f} hit={upar} at={[3, w, 1.9]} amt={0.015}>
        <HeightStaff x={3} z={1.9} h={Math.max(0.8, w * k01(f, patri, 14))} poleH={HIGH_WIRE + 0.4} label="PALANPUR-BOTAD" text={`${wire} m`} k={k01(f, patri - 6, 12)} boardSide={1} board={k01(f, meter, 8)} />
      </Punch>
      <ContainerTrain head={head} roll={head} n={6} wire={w} up={1} long power={0.4} />
    </World>
  );
};
export default Raise;
