// Plug: "बांध ऊँचा होते ही, सुरंगें एक-एक कर बंद कर दी गईं।"
// "बांध": high upstream, the finished dam stands across the gorge, the river still pouring into the four tunnel
// mouths below it; "ऊँचा": the camera comes down the river to the two portals in the left bank, water streaming in;
// "सुरंगें": their steel gates drop one after the other, each with a burst of spray, the water stopping; "बंद": the
// river stills in front of the shut gates and starts to rise.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Cofferdam, DiversionTunnels, Gorge, Inflow, K, k01, motion, Spray, TehriDam, TehriScale, TehriWorld, TH, TunnelPortal, Water } from "./props";
import { add, tp } from "./shots";

const Plug: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ooncha = m.at("ऊँचा", 22);
  const sur = m.at("सुरंगें", 47);
  const band = m.at("बंद", 75);
  const at = [sur - 2, sur + 14, sur + 6, sur + 20];
  const gates = [0, 1, 2, 3].map((i) => ({ i, g: k01(f, at[i]!, 7) }));
  const gateOf = (i: number) => gates.find((x) => x.i === i)!.g;
    const pose = camPath(f, [
    K(0, [-1700, 560, 0], [-300, 110, 0], 48),
    K(ooncha - 4, [-1060, 28, 46], [-978, 8, 68], 46, 26),
    K(sur + 4, [-1052, 26, 50], [-978, 8, 68], 46, 60),
  ], 22, 0, 108);
  const allShut = Math.min(...gates.map((x) => x.g));
  return (
    <TehriWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 100 ? 40 : 14} sun={[6, 16, 30]} exposure={1.1}>
      <CamNow pose={pose} />
      <TehriScale>
        <Gorge />
        <TehriDam k={1} />
        <Cofferdam x={TH.cofUp} k={1} />
        {[0, 1, 2, 3].map((i) => <TunnelPortal key={`i${i}`} i={i} end={0} gate={gateOf(i)} f={f} />)}
        {[0, 1, 2, 3].map((i) => <DiversionTunnels key={`t${i}`} f={f} only={[i]} flow={1 - gateOf(i)} plug={k01(f, band - 2 + i * 3, 26)} />)}
        <Water f={f} x0={-1700} x1={TH.tx0 + 8} level={2.5 + 1.5 * allShut} flow={0.06 * (1 - 0.7 * allShut)} rapids={0.5 * (1 - allShut)} />
        {[0, 1, 2, 3].map((i) => { const q = tp(i, 0), sd = Math.sign(q[2]); return <Inflow key={`f${i}`} f={f} from={[-1110, 2.8, sd * 6]} bend={[-1020, 2.8, sd * 22]} to={[q[0] + 3, 2.8, q[2]]} k={1 - gateOf(i)} n={40} len={30} spread={8} size={1.6} />; })}
        {gates.map(({ i }) => <Spray key={i} f={f} at={add(tp(i, 0), [-7, 1, 0])} hit={at[i]! + 5} s={0.45} len={24} />)}
      </TehriScale>
    </TehriWorld>
  );
};
export default Plug;
