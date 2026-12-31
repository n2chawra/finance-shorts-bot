// Next: "while the next of its {fact2} buckets already bites below. A shovel stops to lift. A wheel never does."
// The whole wheel side-on. "next": at the bottom the next bucket lights as it bites, while the emptying one at the top
// is still lit. "buckets": the count plate on the hub ticks up (params.fig.buckets) as the buckets light one by one
// round the ring. "bites": a glowing arc runs up the wheel from the biting bucket to the emptying one. "shovel": wide: an
// ordinary hydraulic excavator stands beside the wheel, tiny, and lifts one scoop. "lift": its arm freezes mid-lift, a
// pause bar filling over it. "never": the wheel spins on past it, the soil streaming onto the belt without a break.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, FigLabel3D, Focus, GlowLine, glow, paintedMetal, TECH, type CamAnchor, type V3 } from "../../three/index";
import { BAG, Bagger, Excavator, SoilBurst } from "../../three/Bagger";
import { anc, BITE_AT, bucketAt, camKeys, k01, keys, MineStage, OMEGA, pulse, sinceBucket, W } from "./props";
import { HOOK_C } from "./Hook";

const NEXT_W0 = 0.4;
const DIG: V3 = [58, 0, 19];
const A: Record<string, CamAnchor> = {
  wheel: anc([77, 12, 4.6], HOOK_C, [-0.3, 0.1, 1], 8.5),
  both: anc([66, 7, 14], HOOK_C, [-0.15, 0.14, 1], 4.6),
};

const Next: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = ((p.beat.params as { fig?: { buckets?: string } }).fig ?? {});
  const next = m.at("next", 4);
  const buckets = m.at("buckets", 12);
  const bites = m.at("bites", 16);
  const shovel = m.at("shovel", 44);
  const lift = m.at("lift", 60);
  const never = m.at("never", 92);
  const wheel = NEXT_W0 + f * OMEGA;
  const wN = NEXT_W0 + next * OMEGA;
  const biting = bucketAt(-0.6, wN), emptying = bucketAt(2.0, wN);
  const litK = k01(f, next, 6) * (1 - k01(f, shovel, 12));
  const arc = k01(f, bites, 18, (t) => t) * (1 - k01(f, shovel, 12));
  const R = BAG.wheelR + 0.8;
  const arcPts: V3[] = Array.from({ length: 40 }, (_, i) => {
    const a = -0.6 + (i / 39) * 2.6;
    return W([BAG.hub[0] + R * Math.cos(a), BAG.hub[1] + R * Math.sin(a), BAG.hub[2] + 2.4], HOOK_C);
  });
  // the digger: one scoop lifting from "shovel", frozen mid-lift from "lift"
  const u = keys(Math.min(f, lift), [[shovel - 6, 0], [lift, 0.6]]);
  const boom = 0.15 + 0.55 * u, stick = -1.95 + 0.5 * u, bucket = -0.3 - 1.2 * Math.min(1, u * 1.6);
  const pause = k01(f, lift, Math.max(10, never - lift), (t) => t);
  const since = sinceBucket(f, NEXT_W0);
  // the count round the ring on "buckets": each bucket lights as it is counted, then the ring dims for the arc
  const count = k01(f, buckets, 16, (t) => t);
  const litCount = f < bites + 14 ? Math.round(BAG.buckets * count) : 0;
  return (
    <MineStage f={f} c={HOOK_C} shadow={f < shovel ? 6 : 9}
      world={<>
        <Camera3D keys={camKeys(p, A)} seed="v3121-next" drift={0.004} />
        <Focus at={f < shovel || f >= never ? W([77, 12, 4.6], HOOK_C) : W([64, 4, 15], HOOK_C)} range={4} />
        {fig.buckets && <FigLabel3D fig={fig.buckets} caption="buckets" at={W([BAG.hub[0], BAG.hub[1], BAG.hub[2] + 4], HOOK_C)} start={buckets} end={shovel + 4} count={16} px={110} color={TECH.amber} />}
        {arc > 0.02 && <GlowLine points={arcPts} color={TECH.amber} width={10} k={arc} opacity={0.95} />}
      </>}>
      <Bagger hit={[buckets, bites, never]} f={f} wheel={wheel} t={f} stream={1} travel={f * 0.17} lit={biting} lit2={emptying} litK={litK} litCount={litCount} wheelLit={0.7 * pulse(f, never, 14)} beltLit={0.6 * k01(f, never, 10)} />
      <SoilBurst at={BITE_AT} t={since} n={16} size={0.45} dir={[-0.6, 1.2, 0.3]} seed={31} />
      {f >= next && <SoilBurst at={BITE_AT} t={f - next} n={30} size={0.6} dir={[-0.7, 1.5, 0.3]} seed={32} />}
      {/* the ordinary excavator, true to scale beside the wheel, and its little pile */}
      <Excavator hit={[shovel]} f={f} position={DIG} rotation-y={0.25} boom={boom} stick={stick} bucket={bucket} load={u > 0.2 ? 1 : 0} lit={0.5 * pulse(f, shovel, 12)} />
      <mesh position={[DIG[0] + 6.5, 0.4, DIG[2] - 1.2]} scale={[2.2, 1.2, 2.0]} material={paintedMetal("#7a5536")}><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {f >= lift - 2 && (
        <group position={[DIG[0] + 1.5, 6.8, DIG[2] + 1]}>
          <mesh material={paintedMetal("#2b2f36")} castShadow receiveShadow><BevelGeometry args={[6, 1.1, 0.3]} /></mesh>
          <mesh position={[-2.75 + 2.75 * pause, 0, 0.18]} scale={[Math.max(0.01, 5.5 * pause), 0.7, 0.1]} material={glow(TECH.amber, 1)}><boxGeometry args={[1, 1, 1]} /></mesh>
          {[-0.5, 0.5].map((x) => <mesh key={x} position={[x - 4.2, 0, 0.1]} material={glow("#ffffff", 0.9)}><boxGeometry args={[0.35, 1.0, 0.1]} /></mesh>)}
        </group>
      )}
    </MineStage>
  );
};
export default Next;
