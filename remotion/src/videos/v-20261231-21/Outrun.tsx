// Outrun: "and the dirt it bites will leave faster than this giant can ever move."
// Still on the wheel. "dirt": a clod of soil spills over a full bucket's lip as it rises. "bites": the bucket below
// crunches into the wall. "leave": the camera turns low along the boom from beside the wheel, the "?" lit on its casing
// where the belt is hidden. "faster": a streak of light runs along the casing toward the machine's body. "giant": wide on
// the whole machine in the pit, its crawler tracks still. "move": the tracks inch, barely turning.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, TECH, type CamAnchor, type V3 } from "../../three/index";
import { Bagger, bucketPos, SoilBurst } from "../../three/Bagger";
import { anc, Ask, BITE_AT, boomBeltAt, bucketAt, camKeys, CASING_ASK, k01, MineStage, OMEGA, sinceBucket, W } from "./props";
import { HOOK_A, HOOK_C } from "./Hook";
import { RING_W0 } from "./Ring";

const OUT_W0 = RING_W0 + 1.6;
const A: Record<string, CamAnchor> = {
  bucket: anc([83, 15.5, 4.6], HOOK_C, [-0.3, 0.1, 1], 7),
  boom: anc([50, 18, 0], HOOK_C, [0.55, 0.05, 0.84], 4.5),
  machine: HOOK_A.machine!,
};

const Outrun: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dirt = m.at("dirt", 4);
  const bites = m.at("bites", 14);
  const leave = m.at("leave", 30);
  const faster = m.at("faster", 44);
  const giant = m.at("giant", 70);
  const move = m.at("move", 90);
  const wheel = OUT_W0 + f * OMEGA;
  const full = bucketAt(0.55, OUT_W0 + dirt * OMEGA);
  const lip = bucketPos(full, OUT_W0 + dirt * OMEGA);
  const since = sinceBucket(f, OUT_W0);
  // the light streak along the casing, wheel → body
  const s = k01(f, faster, 26, (t) => t);
  // a growing line of light over the casing from the wheel toward the body: where the dirt goes, faster than the machine
  const streak: V3[] = Array.from({ length: 16 }, (_, i) => {
    const u = Math.max(0, s * (i / 15));
    const q = boomBeltAt(u);
    return W([q[0], q[1] + 3.4, q[2] + 0.6], HOOK_C);
  });
  const roll = 0.7 * k01(f, move, 30);
  const focus = f < leave ? W(lip, HOOK_C) : f < giant ? W([50, 20, 0], HOOK_C) : W([22, 15, 0], HOOK_C);
  return (
    <MineStage f={f} c={HOOK_C} shadow={f < giant ? 7 : 10}
      world={<>
        <Camera3D keys={camKeys(p, A)} seed="v3121-outrun" drift={0.004} />
        <Focus at={focus} range={f < leave ? 1.5 : 6} />
        <Ask at={CASING_ASK(HOOK_C)} px={f >= leave ? 140 : 110} />
        {f >= faster && f < giant + 10 && s > 0.03 && <GlowLine points={streak} color={TECH.amber} width={26} opacity={1} />}
      </>}>
      <Bagger hit={[bites]} f={f} wheel={wheel} t={f} stream={1} travel={f * 0.17} roll={roll} tracksLit={0.6 * k01(f, move, 8)} lit={f >= dirt && f < leave ? full : -1} litK={0.7} />
      {f >= dirt && <SoilBurst at={[lip[0] + 1.0, lip[1] + 1.2, lip[2]]} t={f - dirt} n={10} size={0.6} dir={[0.4, 0.2, 0.2]} seed={12} spread={0.4} />}
      {f >= bites && <SoilBurst at={BITE_AT} t={f - bites} n={30} size={0.6} dir={[-0.7, 1.6, 0.3]} seed={13} />}
      <SoilBurst at={BITE_AT} t={since} n={14} size={0.45} dir={[-0.6, 1.2, 0.3]} seed={14} />
    </MineStage>
  );
};
export default Outrun;
