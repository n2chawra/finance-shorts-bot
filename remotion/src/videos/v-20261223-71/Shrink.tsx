// Shrink: "इसे हथेली जितना छोटा कर दो, तो इसकी परछाई जैसे जम जाती है।"
// Medium on the paving in front of the giant: on "हथेली" a palm-sized copy of the same yantra drops onto a stone
// pedestal and lands with a squash, the giant towering behind it; "छोटा": the camera comes over the little copy, looking
// down on its tiny curved scale and the thin shadow its ramp throws; "परछाई": that shadow edge lights up gold; "जम": a
// white thread is laid along the edge, and while a ghost clock beside it races round, the edge does not leave the thread.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, GhostHands, k01, motion, thOf, World, SamratYantra } from "./props";
import { ArcTrail, box, Facing, MINI, MiniYantra, miniPt, MS, haFor } from "./shots";

const Shrink: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hath = m.at("हथेली", 16);
  const chhota = m.at("छोटा", 35);
  const parchhai = m.at("परछाई", 73);
  const jam = m.at("जम", 90);
  // the real sun: on a palm-sized copy the shadow does not visibly move in a few seconds
  const ha = -0.8 + 0.000003 * f;
  const th = thOf(ha);
  const pose = camPath(f, [
    { at: 0, pos: [MINI[0] + 0.35, MINI[1] + 0.85, MINI[2] + 2.3], look: [MINI[0], MINI[1] + 0.2, MINI[2]], fov: 46 },
    { at: chhota - 18, pos: [MINI[0] + 0.1, MINI[1] + 0.62, MINI[2] + 1.15], look: [MINI[0] - 0.03, MINI[1] + 0.05, MINI[2] - 0.05], fov: 42, glide: 64 },
  ], 22, 0.08, 119);
  const drop = k01(f, hath - 6, 12);
  const edge = k01(f, parchhai - 2, 10);
  const thread = k01(f, jam - 2, 12);
  return (
    <World f={f} look={pose.look} ha={haFor(Math.PI / 2 - Math.abs(ha))} shadowBox={box(pose)} shadowAt={pose.look}>
      <CamNow pose={pose} />
      <SamratYantra />
      <MiniYantra drop={drop} k={k01(f, hath - 8, 4)} f={f} hit={hath + 6} />
      {/* the copy's own shadow edge, lit, and the thread laid on it: drawn in the giant's frame, scaled onto the copy */}
      <group position={MINI} scale={MS}>
        <ArcTrail th0={th - 0.08} th1={th + 0.02} k={edge * (1 - 0.3 * thread)} col="#ff9a00" s={1.0} lift={0.1} />
        <ArcTrail th0={th - 0.012} th1={th + 0.012} k={thread} col="#ffffff" s={1.35} lift={0.16} />
      </group>
      {/* time runs on beside it: a ghost clock face whose hands race round, while the copy's shadow stays on its thread */}
      <Facing at={[MINI[0] - 0.1, MINI[1] + 0.37, MINI[2] + 0.1]} from={pose.pos}>
        <GhostHands at={[0, 0, 0]} k={Math.min(1, 1.3 * k01(f, parchhai - 4, 10))} t={Math.max(0, f - parchhai) * 9} s={0.085 * (0.6 + 0.4 * k01(f, parchhai - 4, 12))} />
      </Facing>
      {/* the seconds tick by as rings of light from the copy's edge, and the edge stays on its thread */}
      {[0, 1, 2, 3, 4].map((n) => {
        const t = f - (parchhai + 4 + n * 12);
        if (t < 0 || t > 16) return null;
        const q = t / 16;
        const sp = miniPt(th);
        return (
          <Facing key={n} at={[sp[0], sp[1] + 0.004, sp[2]]} from={pose.pos}>
            <mesh rotation-x={-Math.PI / 2}><ringGeometry args={[0.012 + 0.05 * q, 0.016 + 0.05 * q, 40]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.9 * (1 - q)} depthWrite={false} toneMapped={false} /></mesh>
          </Facing>
        );
      })}
    </World>
  );
};
export default Shrink;
