// Divert: "दो छोटे बांध बने, और पूरी भागीरथी सुरंगों में घुस गई।"
// High over the gorge looking up it, the river running full: "छोटे": far up the gorge a small rock dam closes across
// the river, rising bank to bank; "बने": a second closes nearer, downstream; "भागीरथी": the camera flies up to the upper
// one: the river piles against it and rises, the bed below it draining; "सुरंगों": round the front of the tunnel
// mouths, the river swings into them and roars into the mountain, spray bursting at each portal.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Cofferdam, DiversionTunnels, Gorge, Inflow, K, k01, motion, Spray, TehriScale, TehriWorld, TH, Water } from "./props";
import { add, Portals, tp } from "./shots";

const Divert: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chhote = m.at("छोटे", 21);
  const bane = m.at("बने", 38);
  const bhag = m.at("भागीरथी", 63);
  const sur = m.at("सुरंगों", 85);
  const up = 6 + 4 * k01(f, bhag - 4, 24);
  const mid = 6 - 9 * k01(f, bhag, 40);
  const pose = camPath(f, [
    K(0, [-1180, 230, 0], [-300, 0, 0], 50),
    K(bhag - 2, [-1090, 300, 0], [-955, 0, 0], 54, 40),
  ], 22, 0, 123);
  const flow = k01(f, sur - 6, 12);
  return (
    <TehriWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 200 ? 40 : 14} sun={[6, 16, 30]} exposure={1.1}>
      <CamNow pose={pose} />
      <TehriScale>
        <Gorge />
        <Cofferdam x={TH.cofUp} k={k01(f, chhote - 4, 18)} />
        <Cofferdam x={TH.cofDown} k={k01(f, bane - 4, 18)} />
        <Water f={f} x0={-1700} x1={TH.cofUp - 85} level={up} flow={0.06 * (1 - 0.5 * flow)} rapids={0.5 + 0.3 * flow} />
        <Water f={f} x0={TH.cofUp + 85} x1={TH.cofDown - 85} level={mid} flow={0.04 * (1 - k01(f, bhag, 30))} />
        <Water f={f} x0={TH.cofDown + 85} x1={1700} level={4} flow={0.05} rapids={0.5} />
        <DiversionTunnels f={f} flow={flow} />
        <Portals />
        {[0, 1, 2, 3].map((i) => { const q = tp(i, 0), sd = Math.sign(q[2]); return <Inflow key={`f${i}`} f={f} from={[-1110, up, sd * 6]} bend={[-1020, up, sd * 22]} to={[q[0] + 3, up, q[2]]} k={flow} n={44} len={30} spread={9} size={1.8} />; })}
        {[0, 1, 2, 3].map((i) => <Spray key={i} f={f} at={add(tp(i, 0), [-6, up - 4, 0])} hit={sur - 4 + i * 3} s={0.9} len={34} />)}
        {[0, 1].map((i) => <Spray key={`b${i}`} f={f} at={add(tp(i, 0), [-10, up - 4, -4])} hit={sur + 12 + i * 4} s={0.7} len={30} />)}
      </TehriScale>
    </TehriWorld>
  );
};
export default Divert;
