// Hook: "A hovering Harrier's wings do nothing at all."
// Frame 0: the whole hovering Harrier from just off its nose over the desert pad, already rocking back level as a big
// white puff spits down from its right wingtip valve, dust boiling out under the four lift columns. "Harrier's": its
// name writes on beside the nose as the camera swings a few degrees round it; "wings": both wings light pale blue;
// "nothing": the camera glides up over the right wing (still air over it, the jet held on its columns); "all": a '?'
// stamps onto the wing's top skin and stays (it stays into the next beats). (Animator 2026-12-24: whole-jet framing.)
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import type { WordCam } from "../../three/index";
import { at, camKeys, Desert3D, DESERT, IllTag, k01, pt } from "./props";

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "medium", on: "hero"}, {at: "harriers", size: "medium", on: "hero", move: "orbit"}, {at: "nothing", size: "close", on: "wingTop"}];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hov = m.at("hovering", 4);
  const name = m.at("harriers", 14);
  const wings = m.at("wings", 26);
  const nothing = m.at("nothing", 38);
  const all = m.at("all", 52);
  // a gust has just rolled it: from frame 0 the right wingtip puffs hard and the jet rocks back level, overshooting a
  // touch and settling; a second, smaller puff on "hovering" catches the overshoot
  const settle = k01(f, 0, Math.max(14, wings - 4), (t) => 1 - Math.pow(1 - t, 3));
  const over = 0.025 * Math.sin(Math.PI * k01(f, wings - 10, 24));
  const roll = -0.18 * (1 - settle) + over;
  const puff = Math.max(1 - k01(f, wings - 10, 14), 0.6 * Math.sin(Math.PI * k01(f, hov, 18)));
  return (
    <Desert3D f={f} hit={[hov, wings, all]} overlay={<IllTag />} att={{ roll }} sand={0.9}
      jet={{ puff: { wingR: puff }, valveRing: { wingR: puff }, puffSize: 3, jets: 1, wingLit: 0.9 * k01(f, wings, 10), spin: f * 0.4 }}>
      <Camera3D keys={camKeys(p, DESERT, CAM)} seed="v2421-hook" />
      <Focus at={at([1.0, 1.6, 0])} range={22} />
      <Label3D at={at([6.2, 1.9, 0])} offset={[0, 3.0, 0]} text="HARRIER" start={name} px={70} color={TECH.white} />
      <Label3D at={at([-0.9, 2.4, 2.8])} offset={[0.2, 1.1, 0.6]} text="?" start={all} px={170} color={TECH.amber} />
    </Desert3D>
  );
};
export default Hook;
