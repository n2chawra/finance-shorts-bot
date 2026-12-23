// Loop: "बाहर, टिहरी बांध ठीक नदी के बीच।"
// "बाहर": below the dam, the river comes out of the mountain into daylight, white water where it leaves the outlets, and
// the camera rises with it; "टिहरी": up and back to the high downstream view of the whole dam across the gorge, the
// hook's opening frame; "नदी": the river below the dam swells white as the water rejoins it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Cofferdam, Gorge, Inflow, K, k01, motion, Spray, TehriDam, TehriScale, TehriWorld, TH, Water } from "./props";
import { add, Portals, tp } from "./shots";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const nadi = m.at("नदी", 45);
  const out = tp(0, 1);
  const pose = camPath(f, [
    K(0, [1010, 110, -10], [790, 4, 30], 48),
    K(12, [1000, 1040, 140], [-600, 0, 10], 48, 32),
    K(46, [1000, 1080, 90], [-600, 0, 0], 48, Math.max(20, end - 48)),
  ], 22, 0, end);
  return (
    <TehriWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 120 ? 40 : 10} sun={[6, 16, 30]} exposure={1.1}>
      <CamNow pose={pose} />
      <TehriScale>
        <Gorge />
        <TehriDam k={1} />
        <Cofferdam x={TH.cofUp} k={1} />
        <Portals />
        <Water f={f} x0={-1700} x1={TH.cofUp - 85} level={6} flow={0.06} rapids={0.7} />
        <Water f={f} x0={TH.tx1 - 5} x1={1700} level={3 + 2 * k01(f, nadi - 2, 14)} flow={0.07} rapids={0.6 + 0.3 * k01(f, nadi - 2, 12)} />
        {[0, 1, 2, 3].map((i) => { const q = tp(i, 1), sd = Math.sign(q[2]); return <Inflow key={`o${i}`} f={f} from={[q[0] + 2, 3.4, q[2]]} bend={[q[0] + 60, 3.4, sd * 30]} to={[q[0] + 160, 3.4, sd * 6]} out n={30} len={40} spread={10} size={1.1} />; })}
        {[0, 1].map((i) => <Spray key={i} f={f} at={add(tp(i, 1), [6, 2, 0])} hit={i * 5} s={0.8} len={40} />)}
        {[0, 1, 2].map((i) => <Spray key={`n${i}`} f={f} at={[TH.tx1 + 140 + i * 160, 4, 0]} hit={nadi + i * 3} s={1.4} len={30} />)}
      </TehriScale>
    </TehriWorld>
  );
};
export default Loop;
