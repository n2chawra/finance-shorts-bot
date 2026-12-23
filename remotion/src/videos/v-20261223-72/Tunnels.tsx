// Tunnels: "दोनों किनारों में {fact2} सुरंगें खोदी गईं, हर एक {fact3} मीटर चौड़ी।"
// High over the gorge looking up it: "दोनों": both banks turn to see-through rock and four glowing bores start at the
// upstream bend, two in each bank, pushing on through the mountain round the dam site, spoil bursting from their
// heads; "सुरंगें": the count on a big sign over the river; "खोदी": the bores reach below the dam site; "हर": the camera comes down to one tunnel
// mouth on the left bank, the rock solid again, a dump truck driving up to the portal; "मीटर": the width on a sign
// over the opening.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BoreGlow, CamNow, camPath, DiversionTunnels, DumpTruck, Gorge, ground, K, k01, motion, Spray, Tag, TehriScale, TehriWorld, Water } from "./props";
import { add, P0, Portals, S, tp } from "./shots";

type Params = { fig?: { tunnels?: string; width?: string } };

const Tunnels: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const donon = m.at("दोनों", 9);
  const surang = m.at("सुरंगें", 44);
  const khodi = m.at("खोदी", 54);
  const har = m.at("हर", 68);
  const meter = m.at("मीटर", 101);
  const dig0 = donon + 10;
  const bored = 0.04 + 0.96 * k01(f, dig0, Math.max(24, har - dig0 - 2));
  const ghost = 0.85 * k01(f, donon - 2, 14) * (1 - k01(f, har + 4, 14));
  const camC: [number, number, number] = add(P0, [-84, 18, -30]);
  const pose = camPath(f, [
    K(0, [1150, 1050, 10], [-150, 0, 0], 54),
    K(har - 2, add(camC, [-30, 8, -10]), add(P0, [0, 7, 0]), 48, 1),
    K(har, camC, add(P0, [6, 6, 4]), 46, 50),
  ], 22, 0, 133);
  const dx = -78 + 52 * k01(f, har + 6, 40);
  const tx = P0[0] + dx;
  const yaw = Math.atan2(camC[0] - P0[0], camC[2] - P0[2]);
  return (
    <TehriWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 100 ? 40 : 8} sun={[6, 16, 30]} exposure={1.1}>
      <CamNow pose={pose} />
      <TehriScale>
        <Gorge ghost={ghost} ghostRight={ghost} />
        <Water f={f} x0={-1700} x1={1700} level={0} flow={0.06} rapids={0.5} />
        {f >= har && <DiversionTunnels f={f} />}
        {[0, 1, 2, 3].map((i) => <BoreGlow key={`g${i}`} i={i} u={bored * (1 - 0.04 * i)} k={k01(f, dig0 - 4, 6) * (1 - k01(f, har, 12))} />)}
        {f >= har - 10 && <Portals />}
        {[0, 1, 2, 3].map((i) => [0, 1, 2].map((j) => <Spray key={`${i}${j}`} f={f} at={tp(i, Math.min(0.99, (0.04 + 0.96 * k01(dig0 + 4 + j * 12 + i, dig0, Math.max(24, har - dig0 - 2))) * (1 - 0.04 * i)))} hit={dig0 + 4 + j * 12 + i} s={3} len={18} />))}
        {f >= har - 10 && <DumpTruck at={[tx, ground(tx, P0[2]), P0[2]]} rot={-0.15} roll={(dx + 78) / 1.6} />}
      </TehriScale>
      <Tag at={S([-120, 360, 0])} w={13} ry={Math.PI / 2} text={`${fig.tunnels ?? ""} सुरंगें`} bg="#2a6fb0" f={f} hit={surang} out={har - 6} />
      <Tag at={S(add(P0, [-4, 17, 0]))} w={1.1} ry={yaw} text={`${fig.width ?? ""} मीटर`} bg="#d2341c" f={f} hit={meter} />
    </TehriWorld>
  );
};
export default Tunnels;
