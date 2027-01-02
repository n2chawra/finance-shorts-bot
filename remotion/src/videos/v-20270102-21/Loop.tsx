// Loop: "Which is why, under the stern,"
// Wide under the stern, the three propellers turning, the middle one fastest; "under": the camera glides in behind the
// middle propeller; "stern": it lands where the hook's first frame starts, the "?" by its shaft beginning to glow.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { A, glideKeys, IllTag, k01, props, Sea } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const under = m.at("under", 20);
  const stern = m.at("tern", 36);
  const pr = props(f, 1);
  return (
    <Freeze frame={f}>
      <Sea f={f} hit={[under, stern]} stern={{ wing: pr.wing, mid: pr.mid, midBlur: 0.6, midLit: 0.5, midShaft: 0.4 * k01(f, stern, 10), hit: under }} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, { stern: { ...A.stern3q, d: 16 }, mid: A.mid }, m.end, 30)} seed="v0221-loop" />
        <Focus at={f < under ? A.stern3q.look : A.mid.look} range={22} />
      </Sea>
    </Freeze>
  );
};
export default Loop;
