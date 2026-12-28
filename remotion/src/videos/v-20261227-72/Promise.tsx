// Promise: "पर इतिहासकार मानते हैं, उठाने वाली चीज़ बाद में गायब कर दी गई।"
// The same site after the what-if, as it really is. It opens on the slip's wide view of the foot. "इतिहासकार": the camera
// drifts out behind the stone resting on its sledge, the unfinished tower beyond it with its top course still open.
// "उठाने": it keeps drifting, rising toward the open top. "गायब": it comes down to the bare strip of ground between the
// stone and the west face where nothing stands, and red dust blows across it in the wind: whatever lifted the stone is
// not there.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  addV, CAMP_MEN, camPath, CK, DONE, DustDrift, Puff, k01, Labourer, Plain, restHands, SiteWorld, StoneSledge, STONE_REST, TREAD_TOP, Vimana,
} from "./siteset";

const PromiseBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const ith = m.at("इतिहासकार", 11);
  const uth = Math.max(m.at("उठाने", 42), ith + 14);
  const gay = Math.max(m.at("गायब", 75), uth + 14);
  const cam = camPath(f, [
    CK(0, [-90, 8, 30], [-68, 2.6, 0], 44),
    CK(ith - 4, [-100, 44, 26], [-20, 18, 0], 46, 38),
    CK(uth, [-92, 60, 24], [-14, 30, 0], 46, 30),
    CK(gay - 2, [-90, 30, 28], [-30, 8, 0], 46, 32),
  ], 20, 0, end);
  const blow = k01(f, gay - 8, 12);
  const rest = STONE_REST;
  return (
    <SiteWorld f={f} pose={cam}>
      <Plain />
      <Vimana built={DONE} court={false} />
      <group position={addV(rest, [0, TREAD_TOP, 0])}>
        <StoneSledge d={0} coils />
      </group>
      {/* "गायब": dust blowing across the bare ground beside the west face, from the north to the south */}
      <DustDrift a={[-30, 0, -46]} b={[-44, 0, 44]} t={f + 30} k={blow} n={28} size={14} seed="pr1" />
      <DustDrift a={[-12, 0, -40]} b={[-22, 0, 40]} t={f + 90} k={blow * 0.9} n={18} size={11} seed="pr2" />
      <DustDrift a={[-55, 0, -40]} b={[-62, 0, 40]} t={f} k={0.35 + 0.4 * blow} n={10} size={6} seed="pr3" />
      {/* the gust on "गायब": dust lifting off the empty ground beside the face */}
      <Puff at={[-30, 0, 6]} f={f} hit={gay} r={10} seed="prg" len={44} />
      <Puff at={[-22, 0, -6]} f={f} hit={gay + 6} r={8} seed="prh" len={40} />
      {/* men resting by the stone and at the camp */}
      {[{ at: addV(rest, [-1.5, 0, 5.8]), yaw: 0.4, t: "#f2ede0" }, { at: addV(rest, [2.6, 0, -5.8]), yaw: -2.6, t: "#c9a43a" }].map((mn, i) => (
        <Labourer key={i} feet={mn.at} yaw={mn.yaw} hands={restHands(mn.at, mn.yaw, 0.1 * Math.sin(f * 0.05 + i))} lean={0.06 + 0.03 * Math.sin(f * 0.06 + i)} turban={mn.t} />
      ))}
      {CAMP_MEN.map((mn, i) => <Labourer key={`c${i}`} feet={mn.at} yaw={mn.yaw} walk={0} hands={restHands(mn.at, mn.yaw)} lean={0.05 + 0.02 * Math.sin(f * 0.05 + i)} turban={mn.turban} />)}
    </SiteWorld>
  );
};
export default PromiseBeat;
