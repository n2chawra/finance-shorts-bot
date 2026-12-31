// Crew: "so a crew of just {fact7} or {fact8} people keeps a whole hillside moving."
// The operator's cab hung under the boom near the wheel. "crew": its door swings open and the camera goes in. "people":
// inside, two operators at their joysticks before the screens, the crew board by the door showing the figures
// (params.fig.few, params.fig.most). "whole": the camera pushes out through the front window over the pit. "hillside":
// wide on the terraced hillside, the wheel eating into it far below. "moving": soil streams along the belts across the
// pit, the belts lit.
// (The camera leaves the cab on "whole" and lands wide over the pit by "hillside".)
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { BAG, Bagger, CabRoom, SoilBurst } from "../../three/Bagger";
import { anc, BITE_AT, camKeys, Flash, k01, MineStage, OMEGA, pulse, W } from "./props";

type Fig = { few?: string; most?: string };
const C: V3 = BAG.cab;
const FLOOR: V3 = [BAG.cab[0], BAG.cab[1] - 1.7, BAG.cab[2]];
/** cab-local metres → machine metres */
const L = (x: number, y: number, z: number): V3 => [FLOOR[0] + x, FLOOR[1] + y, FLOOR[2] + z];
const A: Record<string, CamAnchor> = {
  // outside: the cab hung under the boom, its door on the near side
  cabin: anc(L(0.4, 1.4, 0.4), C, [0.5, 0.18, 1], 1.5),
  // inside, from behind the two seats: both operators at their joysticks, their screens glowing, the wheel turning in
  // the face beyond the front glass
  crew: anc(L(1.6, 1.0, 0), C, [-3.5, 1.3, 0.25], 0.375),
  pit: anc([80, 12, 4.6], C, [0.25, 0.55, 1], 6),
};
/** Cuts (with a flash) in and out of the cab: a glide through its walls read as a white blur. */
const CAMS: WordCam[] = [
  { sec: 0, size: "medium", on: "cabin" },
  { at: "crew", size: "medium", on: "crew", move: "cut" },
  { at: "whole", size: "medium", on: "pit", move: "cut" },
  { at: "hillside", size: "wide", on: "pit" },
];

const Crew: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const crew = m.at("crew", 6);
  const people = m.at("people", 30);
  const whole = m.at("whole", 50);
  const hillside = m.at("hillside", 62);
  const moving = m.at("moving", 76);
  const door = k01(f, 2, Math.max(6, crew - 4));
  const inside = f >= crew && f < whole;
  // inside the cab the lens opens up (a 3 m room); the cuts in and out flash
  const cams = camKeys(p, A, 34, 28, CAMS).map((k) => (k.f >= crew && k.f < whole ? { ...k, fov: 58 } : k));
  const flash = 0.6 * Math.max(pulse(f, crew, 4), pulse(f, whole, 4));
  const crewFig = fig.few && fig.most ? `${fig.few}–${fig.most}` : fig.few ?? "";
  return (
    <MineStage f={f} c={C} shadow={f < whole ? 3 : 10} overlay={<Flash k={flash} />} ground={0.3 * f} groundLit={0.6 * k01(f, moving, 10)} fog={{ near: 30, far: 160 }}
      world={<>
        <Camera3D keys={cams} seed="v3121-crew" drift={0.002} />
        <Focus at={inside ? W(L(0.6, 1.0, 0), C) : f < crew ? W(L(0.4, 1.4, 0.4), C) : W([80, 12, 4.6], C)} range={inside ? 0.6 : 6} />
        {crewFig && <FigLabel3D fig={crewFig} caption="people on the crew" at={W(L(0.6, 2.0, 0), C)} start={crew + 24} end={whole} count={14} px={100} color={TECH.amber} />}
      </>}>
      <Bagger hit={[moving]} f={f} wheel={0.7 + f * OMEGA} t={f} stream={1} travel={0.17 * f} noCab beltLit={0.6 * k01(f, moving, 10)} />
      {f >= hillside && <SoilBurst at={BITE_AT} t={f - hillside} n={36} size={0.8} dir={[-0.7, 1.6, 0.3]} seed={71} />}
      <CabRoom position={FLOOR} door={door} t={f} hands={k01(f, people, 10)} wallColor={inside ? "#4a5058" : "#d9d6cf"} lamp={inside ? 0.7 : 2.2} />

    </MineStage>
  );
};
export default Crew;
