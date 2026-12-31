// Follow: "Follow one bucket: it scoops {fact4} cubic feet of soil up the front of the wheel,"
// Riding with one bucket, close. "follow": one bucket lights amber among the others at the bottom of the turn.
// "bucket": the camera locks onto it as it reaches the face. "scoops": it tears into the face and fills, earth pouring
// over its lip. "soil": a load plate on the bucket's back shows how much (params.fig.load). "front": the bucket climbs up
// the front of the wheel with its load, the camera rising with it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH, type CamAnchor } from "../../three/index";
import { Bagger, bucketAngle, bucketPos, SoilBurst } from "../../three/Bagger";
import { anc, camKeys, CASING_ASK, Ask, k01, MineStage, OMEGA, W } from "./props";
import { HOOK_C } from "./Hook";

type Fig = { load?: string };
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const deg = (d: number) => (d * Math.PI) / 180;

const Follow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const follow = m.at("follow", 2);
  const bucket = m.at("bucket", 14);
  const scoops = m.at("scoops", 28);
  const cubic = m.at("cubic", 44);
  const soil = m.at("soil", 52);
  const front = m.at("front", 72);
  // bucket 0 reaches the face (-40°) on "bucket"; it fills from "scoops" to just after "soil"
  const w0 = deg(-40) - bucket * OMEGA;
  const wheel = w0 + f * OMEGA;
  const thS = bucketAngle(0, w0 + scoops * OMEGA), thE = bucketAngle(0, w0 + (soil + 8) * OMEGA);
  const fillAt = (th: number) => {
    let a = th % (Math.PI * 2);
    if (a > Math.PI) a -= Math.PI * 2;
    if (a < -Math.PI) a += Math.PI * 2;
    if (a < thS || a > deg(140)) return 0;
    if (a < thE) return smooth(thS, thE, a);
    return a < deg(98) ? 1 : 1 - smooth(deg(98), deg(140), a);
  };
  const at0 = bucketPos(0, w0 + bucket * OMEGA);
  const atClimb = bucketPos(0, w0 + (front + 26) * OMEGA);
  const A: Record<string, CamAnchor> = {
    // from the boom's side, far enough that the wheel's lower quarter, the bucket and the wall it bites all read
    bucket: anc(at0, HOOK_C, [-0.3, 0.12, 1], 7.5),
    climb: anc(atClimb, HOOK_C, [-0.3, 0.14, 1], 7.5),
  };
  const now = bucketPos(0, wheel);
  return (
    <MineStage f={f} c={HOOK_C} shadow={5}
      world={<>
        <Camera3D keys={camKeys(p, A)} seed="v3121-follow" drift={0.004} />
        <Focus at={W(now, HOOK_C)} range={1.2} />
        {fig.load && <FigLabel3D fig={fig.load} caption="cubic feet of soil" at={W([now[0] - 2.5, now[1] + 2.6, now[2] + 2.2], HOOK_C)} start={cubic} count={18} px={104} color={TECH.amber} />}
        <Ask at={CASING_ASK(HOOK_C)} px={100} />
      </>}>
      <Bagger hit={[scoops, soil]} f={f} wheel={wheel} t={f} stream={1} travel={f * 0.17} fillAt={fillAt} lit={0} litK={k01(f, follow, 8)} />
      {f >= scoops && <SoilBurst at={[now[0] + 1.2, now[1] + 0.8, now[2]]} t={f - scoops} n={30} size={0.55} dir={[-0.4, 1.2, 0.3]} seed={21} />}
      {f >= soil && <SoilBurst at={[now[0] + 0.8, now[1] + 1.4, now[2]]} t={f - soil} n={14} size={0.45} dir={[0.4, 0.4, 0.2]} seed={22} spread={0.5} />}
    </MineStage>
  );
};
export default Follow;
