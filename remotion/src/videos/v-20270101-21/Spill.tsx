// Spill: "Where does that air go? With flat wings, it just spills out the sides."
// Head-on in front of the bomber, the amber air under the wing. "go": the camera swings round to face it; "flat": the
// tips swing back up level (a replay of the slower flight); "spills" (wide): the amber dots leak out past both tips, turning red as they go;
// "sides": they scatter away into the thin air.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type WordCam } from "../../three/index";
import { A, glideKeys, headAir, IllTag, k01, Sky } from "./props";

const Spill: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const flat = m.at("flat", 24);
  const spills = m.at("spills", 40);
  const sides = m.at("sides", 56);
  const droop = 1 - k01(f, flat, 14);
  // the pull-out on "spills" lands on a closer head-on anchor, so the plane stays big while the air leaves past both tips
  const own = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const cams = { ...p, beat: { ...p.beat, params: { ...p.beat.params, camera: own.map((c) => (c.at === "spills" ? { ...c, on: "frontW" } : c)) } } } as SceneProps;
  return (
    <Freeze frame={f}>
      <Sky f={f} speed={2.0}
        plane={{ droop, shock: 0.9, burn: 0.8, tipLit: 0.4 * k01(f, flat, 10) }} hit={[flat, spills]}
        air={headAir(f, { size: 0.085, leakTint: k01(f, spills, 8), leak: 0.6 * k01(f, spills, 14) + 0.4 * k01(f, sides, 14) })}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(cams, m.at, { front: { ...A.front, d: 17 }, frontW: { ...A.front, d: 12 } }, m.end, 30)} seed="v0121-spill" />
        <Focus at={A.front.look} range={12} />
      </Sky>
    </Freeze>
  );
};
export default Spill;
