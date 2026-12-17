// Extra: "बची मलाई? उसी से मक्खन और घी बनते हैं।"
// The cream tank's other outlet, the tank and the butter churn side by side in one frame. "बची": the tank's sight glass
// still shows a deep yellow band; "मलाई": its second valve opens and yellow cream beads run down the pipe to the churn;
// "उसी": the churn starts to turn as the camera moves in on it, its drum (seen end-on, its paddles turning) turning to glass, the cream clumping into gold
// butter grains on "मक्खन"; "घी": the camera slides right to the ghee kettle, the butter block melting into golden ghee
// that runs from its tap into a tin.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Beads, Churn, GheeKettle, Rod, SmallTank, mat } from "../../three/daylight/dairy";
import type { V3 } from "../../three/daylight/stage";
import { camAt, HallWorld, k01 } from "./props";

const TK: V3 = [-0.95, 0, -0.3];
const CH: V3 = [0.75, 0, 0];
const KT: V3 = [2.75, 0, 0.6];

const Extra: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cream = m.at("मलाई", 18);
  const that = m.at("उसी", 36);
  const butter = m.at("मक्खन", 46);
  const ghee = m.at("घी", 61);
  const pose = camAt(f, [
    { at: 0, pos: [-0.1, 2.4, 9.2], look: [-0.1, 1.35, 0], fov: 44 },
    { at: that, pos: [0.82, 2.14, 6.4], look: [0.75, 1.3, 0], fov: 42 },
    { at: butter, pos: [1.1, 1.85, 3.3], look: [0.75, 1.35, 0], fov: 38 },
    { at: ghee, pos: [2.9, 2.75, 4.6], look: [2.95, 0.75, 0.6], fov: 42 },
  ], 20);
  const run = k01(f, cream, 6);
  const a: V3 = [TK[0] + 0.6, 1.95, 0], b: V3 = [CH[0], 2.15, 0];
  const pipe: V3[] = run > 0 ? Array.from({ length: 9 }, (_, i) => {
    const l = (f * 0.04 + i / 9) % 1;
    return [a[0] + (b[0] - a[0]) * l, a[1] + (b[1] - a[1]) * l + 0.01, 0.0] as V3;
  }) : [];
  return (
    <HallWorld f={f} pose={pose} focus={f < that ? [-0.1, 1.4, 0] : f < ghee ? [CH[0], 1.35, 0] : [KT[0], 0.8, KT[2]]}>
      <SmallTank at={TK} word="मलाई" level={0.6 - 0.25 * k01(f, cream, 60)} color="#f2c94c" />
      <Rod a={a} b={b} r={0.05} m={mat("cp", "#e8d8a8", 0.25, 0.7, 0.45)} />
      <Rod a={b} b={[CH[0], 2.02, 0]} r={0.05} m={mat("cp", "#e8d8a8", 0.25, 0.7, 0.45)} />
      <Beads pts={pipe} r={0.045} color="#f6c945" glow={0.8} />
      <group position={CH} rotation-y={Math.PI / 2 - 0.55}><Churn at={[0, 0, 0]} f={f} turn={f * 0.14 * k01(f, that, 10)} see={k01(f, butter - 6, 10)} fill={0.35 + 0.45 * k01(f, cream, 30)} butter={k01(f, butter, 16)} hit={butter} /></group>
      <GheeKettle at={KT} f={f} melt={k01(f, ghee, 26)} ghee={0.25 + 0.55 * k01(f, ghee, 26)} pour={k01(f, ghee + 8, 6)} />
    </HallWorld>
  );
};
export default Extra;
