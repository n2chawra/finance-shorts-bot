// None: "पर {fact1} डिब्बों की वंदे भारत में, इंजन वाला डिब्बा ही नहीं।"
// Cut to the station: the white Vande Bharat along the platform, people waiting (wide); "डिब्बों": the coach
// board under the canopy lights the count; "वंदे": the camera flies along the coaches; "इंजन": it reaches the
// front: a driver's cab and the nose; "डिब्बा": it settles on the nose, nothing in front but rails.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CoachBoard, VandeBharat, VBX } from "../../three/daylight/vandebharat";
import { Cam, camAt, k01, PLAT_HEAD, World } from "./props";

type Params = { fig?: { coaches?: string } };

const None: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const coaches = (p.beat.params as Params).fig?.coaches ?? "";
  const count = m.at("डिब्बों", 20);
  const vande = m.at("वंदे", 44);
  const engine = m.at("इंजन", 70);
  const car = m.at("डिब्बा", 92);
  const bx = -34;
  const by = VBX.platformTop + 4.0;
  const bz = VBX.platformEdge - 2.4;
  const pose = camAt(f, [
    { at: 0, pos: [-10, 9.5, 24], look: [-40, 3.6, -5], fov: 42 },
    { at: count, pos: [bx, by + 0.8, 11.5], look: [bx, by - 0.2, bz], fov: 42 },
    { at: vande, pos: [-8, 4.2, 9.5], look: [8, 2.6, VBX.vbZ], fov: 42 },
    { at: engine, pos: [PLAT_HEAD + 6, 3.4, 7], look: [PLAT_HEAD - 4, 2.5, VBX.vbZ], fov: 42 },
    { at: car, pos: [PLAT_HEAD + 9, 2.8, 4.5], look: [PLAT_HEAD - 2, 2.3, VBX.vbZ], fov: 40 },
  ], 22);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <VandeBharat head={PLAT_HEAD} n={8} t={f} />
      <CoachBoard at={[bx, by, bz]} label="COACHES IN TRAIN" text={coaches} k={k01(f, count - 4, 12)} w={5} />
    </World>
  );
};
export default None;
