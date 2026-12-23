// Hook: "टिहरी बांध भागीरथी के ठीक बीच बना, तो नदी गई कहाँ?"
// Frame 0 flashes forward to the plug beat (first_ten): close at a diversion tunnel's inlet, the whole Bhagirathi
// roaring into the black mouth as the steel gate slams down across it. Then, already moving: high over the gorge downstream, the whole rock dam standing across the V, the river rushing
// toward it from upstream behind the crest and a dry bed in front of it ("टिहरी"); "बीच": the camera sinks down the
// valley to the dam's foot, the stepped face towering over a bare gravel bed, dust lifting off it; "नदी": a cut
// upstream, low over the river rushing down the gorge toward the dam, foam piling where it ends against a wall of
// rock; "कहाँ": a ? drops over the place where the river stops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Cofferdam, DiversionTunnels, Gorge, Inflow, K, k01, motion, Spray, TehriDam, TehriScale, TehriWorld, TH, TunnelPortal, Water } from "./props";
import { add, hookKey, P0, Portals, QFace, S, tp } from "./shots";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const beech = m.at("बीच", 62);
  const kahan = m.at("कहाँ", 108);
  const nadi = m.at("नदी", 92);
  // the hook view drifts in from frame 0, then on "बीच" sinks to the foot and holds; on "नदी" a cut upstream: the river
  // rushing down the gorge toward the dam and ending at a wall of rock
  const up = f >= nadi - 2;
  const FL = 20;
  if (f < FL) {
    // the flash: low over the river in front of the inlet, the water streaming into the mouth, the gate dropping
    const inn = tp(0, 0.01), dx = P0[0] - inn[0], dz = P0[2] - inn[2], dl = Math.hypot(dx, dz) || 1;
    const cam: [number, number, number] = [P0[0] + (dx / dl) * 46, P0[1] + 20, P0[2] * 0.45], at = add(P0, [0, 7, 0]);
    const fp = camPath(f, [K(0, cam, at, 50), K(FL - 2, add(cam, [(-dx / dl) * 10, -4, (-dz / dl) * 4]), at, 48, FL - 2)], 8, 0.2, FL);
    const shut = k01(f, 3, 13);
    return (
      <TehriWorld f={f + 600} look={fp.look} shadowBox={8} sun={[30, 24, 14]} exposure={1.0}>
        <CamNow pose={fp} />
        <TehriScale>
          <Gorge />
          <DiversionTunnels f={f + 600} only={[0]} flow={1 - shut} />
          <TunnelPortal i={0} end={0} gate={shut} f={f} />
          <Water f={f + 600} x0={-1700} x1={TH.tx0 + 10} level={6} flow={0.09} rapids={0.8} />
          <Inflow f={f + 600} from={add(P0, [(dx / dl) * 60, 6.3 - P0[1], (dz / dl) * 60 - P0[2] * 0.5])} to={add(P0, [0, 6.3 - P0[1] + 1, 0])} k={1 - shut * 0.7} n={40} len={22} spread={9} size={1.6} />
          {[0, 1, 2].map((i) => <Spray key={i} f={f} at={add(P0, [(dx / dl) * (3 + i * 2), 2, (i - 1) * 4])} hit={11 + i * 2} s={0.9} len={14} />)}
        </TehriScale>
      </TehriWorld>
    );
  }
  const pose = up
    ? camPath(f, [K(nadi - 2, [-1420, 64, 12], [-760, 46, 0], 46), K(nadi, [-1330, 56, 10], [-760, 46, 0], 46, 50)], 22, 0, 131)
    : camPath(f, [
      K(FL, [1000, 1080, 90], [-600, 0, 0], 48),
      hookKey(FL + 1, Math.max(30, beech - 10)),
      K(beech - 30, [830, 112, 4], [520, 62, 0], 50, 64),
    ], 22, 0, 131);
  return (
    <TehriWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 200 ? 40 : 16} sun={[30, 24, 14]} exposure={1.0}>
      <CamNow pose={pose} />
      <TehriScale>
        <Gorge />
        <TehriDam k={1} />
        <Cofferdam x={TH.cofUp} k={1} />
        <Portals />
        <Water f={f} x0={-1700} x1={TH.cofUp - 85} level={6} flow={0.07} rapids={0.7} />
        {up && <Inflow f={f} from={[-1500, 6.3, 0]} bend={[-1200, 6.3, 0]} to={[TH.cofUp - 92, 6.3, 0]} n={46} len={36} spread={26} size={2.4} />}
        {up && [0, 1, 2].map((i) => <Spray key={`w${i}`} f={f} at={[TH.cofUp - 94, 6, (i - 1) * 22]} hit={nadi + i * 4} s={1.6} len={36} />)}
        {/* dry dust lifting off the bare gravel where the river should be */}
        {!up && [0, 1, 2, 3].map((i) => <Spray key={i} f={f} at={[600 + i * 26, -1, (i % 2 ? 1 : -1) * 14]} hit={beech + 10 + i * 5} s={1.6} len={44} color="#b39d80" />)}
      </TehriScale>
      <QFace at={S([TH.cofUp - 60, 70 + 14 * (1 - k01(f, kahan - 2, 10)), 0])} yaw={-Math.PI / 2} k={k01(f, kahan - 2, 8)} s={4} t={f} />
    </TehriWorld>
  );
};
export default Hook;
