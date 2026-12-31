// Tip: "until at the top it tips over, dropping the soil onto a belt,"
// The top of the wheel, cut away. "top": the casing beside the wheel turns see-through, the belt beneath it showing (the
// "?" goes). "tips": the followed bucket rolls over at the top of its turn. "over": it hangs upside down, its soil
// sliding to the lip. "dropping": the soil pours out in a stream. "soil": the stream lands on the moving belt. "belt":
// the belt carries the heap away along the boom.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, TECH, type CamAnchor, type V3 } from "../../three/index";
import { Bagger, baggerPoint, bucketAngle, bucketPos, SoilStream } from "../../three/Bagger";
import { anc, Ask, BELT_V, boomBeltAt, camKeys, CASING_ASK, k01, lerpV, MineStage, OMEGA, W } from "./props";
import { HOOK_C } from "./Hook";

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const deg = (d: number) => (d * Math.PI) / 180;
const BELT0 = baggerPoint("beltStart");
const A: Record<string, CamAnchor> = {
  // from above and behind the wheel (the boom's side), so the bucket rolling over the top, the chute and the belt under
  // the casing are all in view; from the wheel's outer side the wheel itself hid them
  top: anc([73, 19, 3], HOOK_C, [-0.3, 0.85, -0.65], 8),
  chute: anc([72.5, 17, 2], HOOK_C, [-0.4, 0.85, -0.6], 7.5),
  belt: anc((() => { const q = boomBeltAt(0.14); return [q[0], q[1] + 0.5, q[2]] as V3; })(), HOOK_C, [0.15, 0.95, -0.6], 4),
};

const Tip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const top = m.at("top", 6);
  const tips = m.at("tips", 18);
  const over = m.at("over", 28);
  const dropping = m.at("dropping", 40);
  const soil = m.at("soil", 56);
  const belt = m.at("belt", 70);
  // the followed bucket (0) passes 100° on "tips", 118° on "over"; it empties from "dropping" to after "soil"
  const w0 = deg(100) - tips * OMEGA;
  const wheel = w0 + f * OMEGA;
  const thD = bucketAngle(0, w0 + dropping * OMEGA), thE = bucketAngle(0, w0 + (soil + 18) * OMEGA);
  const fillAt = (th: number) => {
    let a = th % (Math.PI * 2);
    if (a > Math.PI) a -= Math.PI * 2;
    if (a < -Math.PI) a += Math.PI * 2;
    if (a < deg(-75)) return 0;
    if (a < deg(-5)) return smooth(deg(-75), deg(-5), a);
    if (a < thD) return 1;
    return 1 - smooth(thD, thE, a);
  };
  const b = bucketPos(0, wheel);
  const mouth: V3 = [b[0] - 0.6, b[1] - 1.2, b[2] - 0.6];
  const landing: V3 = [BELT0[0] - 1.2, BELT0[1] + 0.3, 0.3];
  const pour = k01(f, dropping, Math.max(6, soil - dropping), (t) => t);
  const flowing = f >= dropping ? 1 - k01(f, soil + 30, 16) : 0;
  const casing = 1 - k01(f, top, 14);
  const front = Math.max(0, f - soil) * BELT_V;
  // a glow along the carried heap's way on "belt"
  const run = k01(f, belt, 24, (t) => t);
  const path: V3[] = Array.from({ length: 16 }, (_, i) => { const q = boomBeltAt((i / 15) * 0.45 * run); return W([q[0], q[1] + 0.5, q[2]], HOOK_C); });
  return (
    <MineStage f={f} c={HOOK_C} shadow={4}
      world={<>
        <Camera3D keys={camKeys(p, A)} seed="v3121-tip" drift={0.004} />
        <Focus at={f < dropping ? W(b, HOOK_C) : W(landing, HOOK_C)} range={1.2} />
        <Ask at={CASING_ASK(HOOK_C)} end={top + 8} px={110} />
        {run > 0.02 && <GlowLine points={path} color={TECH.amber} width={9} opacity={0.8} />}
      </>}>
      <Bagger hit={[tips]} f={f} wheel={wheel} t={f} stream={0} travel={f * BELT_V} front={front} casing={casing} fillAt={fillAt} lit={0} litK={0.6} beltLit={0.5 * k01(f, top, 12)} />
      <SoilStream from={mouth} to={lerpV(mouth, landing, Math.max(0.15, pour))} t={f} k={flowing} n={70} size={1.0} seed={4} />
    </MineStage>
  );
};
export default Tip;
