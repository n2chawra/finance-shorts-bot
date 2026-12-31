// Swing: "So how does it reach new dirt? Its boom swings sideways across the face, shaving a curved slice."
// The machine on its bench, then high above it. "reach": the crawler tracks sit still on the bench, lit. "dirt": the
// uncut wall beside the wheel is outlined, the dirt it has to reach. "boom": from above, the whole upper body starts to
// turn on its slewing ring, the ring lit. "swings": the long boom sweeps sideways across the face like a windscreen
// wiper. "sideways": the wheel's path draws on the bench as an arc. "face": the turning wheel runs along the wall of
// earth, soil kicking out. "shaving": close on the wheel peeling a layer off the face. "slice": wide from above, the
// fresh curved bite cut into the terrace where the wheel swept.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, TECH, type CamAnchor, type V3 } from "../../three/index";
import { BAG, Bagger, baggerPoint, SoilBurst } from "../../three/Bagger";
import { anc, camKeys, k01, keys, MineStage, OMEGA, pulse, sinceBucket, W } from "./props";

const C: V3 = [40, 0, 0];
const S0 = -0.1, S1 = 0.42;
const wheelAtSlew = (s: number): V3 => {
  const h = baggerPoint("wheelFront", { slew: s });
  return [h[0], 6, h[2]];
};

const Swing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const reach = m.at("reach", 6);
  const dirt = m.at("dirt", 16);
  const boom = m.at("boom", 34);
  const swings = m.at("swings", 44);
  const sideways = m.at("sideways", 54);
  const face = m.at("face", 76);
  const shaving = m.at("shaving", 88);
  const slice = m.at("slice", 112);
  const slew = keys(f, [[boom, S0], [slice + 6, S1]]);
  const wheel = 0.9 + f * OMEGA;
  const sShave = keys(shaving, [[boom, S0], [slice + 6, S1]]);
  const A: Record<string, CamAnchor> = {
    // the whole machine on its crawlers on the bench, low: it stands still while the boom will swing
    tracks: anc([20, 8, 0], C, [0.55, 0.3, 1], 7),
    top: anc([42, 10, 0], C, [-0.3, 1, 0.08], 11.5),
    wheel: anc(wheelAtSlew(sShave), C, [0.1, 0.6, 1], 8),
    // over the whole sweep, so the wheel at its end and the curved cut it left are both in frame
    arc: anc([78, 6, -12], C, [-0.35, 1, 0.12], 6),
  };
  const th = -slew + 0.05, th0 = -S0 + 0.13;
  const bite = { a0: Math.min(th, -0.03) - 0.04, a1: Math.max(th0, 0.13), depth: 2.6 };
  // the uncut wall ahead, outlined on "dirt"; the wheel's path on the bench on "sideways"; the cut's edge on "slice"
  const ring = (r: number, a0: number, a1: number, y: number, n = 40): V3[] => Array.from({ length: n }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    return W([r * Math.cos(a), y, r * Math.sin(a)], C);
  });
  const ahead = ring(86.5, -(S1 - 0.05), -S0 + 0.05, 12);
  const path = ring(80, -S0, -slew, 0.4);
  const cut = ring(86 + 2.6, bite.a0, bite.a1, 1.2);
  const since = sinceBucket(f, 0.9);
  const wf = baggerPoint("wheelFront", { slew });
  const biteAt: V3 = [wf[0] - 1.5, 4, wf[2]];
  const ringPts = ring(11.6, 0, Math.PI * 2, 10.8, 64).map((q) => [q[0], q[1], q[2]] as V3);
  const focus = f < boom ? W([17, 3, 2], C) : f >= shaving && f < slice ? W(biteAt, C) : W([45, 8, 0], C);
  return (
    <MineStage f={f} c={C} shadow={12} bite={bite} fog={{ near: 40, far: 220 }}
      world={<>
        <Camera3D keys={camKeys(p, A, 34, 30)} seed="v3121-swing" drift={0.004} />
        <Focus at={focus} range={f < boom ? 2 : 12} />
        {f >= dirt && <GlowLine points={ahead} color={TECH.amber} width={8} dashed dash={0.35} gap={0.2} flow={f * 0.01} k={k01(f, dirt, 14, (t) => t)} opacity={0.9 * (1 - k01(f, slice, 10))} />}
        {f >= boom && <GlowLine points={ringPts} color={TECH.cyan} width={8} opacity={0.9 * (1 - k01(f, face, 16))} k={k01(f, boom, 12, (t) => t)} />}
        {f >= sideways && <GlowLine points={path} color={TECH.amber} width={10} opacity={0.85} />}
        {f >= slice && <GlowLine points={cut} color="#ffd27a" width={22} k={k01(f, slice, 16, (t) => t)} />}
      </>}>
      <Bagger hit={[face, shaving]} f={f} slew={slew} wheel={wheel} t={f} stream={1} travel={f * 0.17} tracksLit={0.7 * k01(f, reach, 8) * (1 - k01(f, boom, 10))} wheelLit={0.5 * pulse(f, face, 12)} />
      {f >= boom && <SoilBurst at={biteAt} t={since} n={20} size={0.6} dir={[-0.6, 1.2, 0.3]} seed={41} />}
      {f >= face && <SoilBurst at={biteAt} t={f - face} n={34} size={0.7} dir={[-0.8, 1.4, -0.6]} seed={42} />}
      {f >= shaving && <SoilBurst at={biteAt} t={f - shaving} n={40} size={0.75} dir={[-0.5, 1.6, -0.8]} seed={43} />}
    </MineStage>
  );
};
export default Swing;
