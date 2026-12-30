// ByHand: "हाथ से भी बेलते हैं, पर अकेले हाथ इतनी पंगतें न भर पाएँ।"  The same kitchen (match from the hook's tub).
// "हाथ": close on the hand-rolling table beside the line: three sevadars roll rotis with belans on their chaklas, one at
// a time, flour dust round them. "अकेले": the what-if: the line stops (belts and rollers still, its flames out), only the
// hands go on, and the tub under the conveyor drains to its steel bottom as a sevadar lifts the last stacks out.
// "पंगतें": wide through the doorway: row after row of thalis in the hall stand empty, people sitting with their hands
// in their laps, waiting (harm). "भर": the what-if runs back in plain sight: the flames light, the belts start, rotis fall
// into the tub again and the plates through the door get their rotis back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { LangarWorld, RL, RotiStack, Sevadar, k01 } from "./langarset";
import { A, HeapTop, Kitchen, doorRows, poseOf, shot } from "./shots";

const ByHand: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 5 + f / 30;
  const haath = m.at("हाथ", 2);
  const akele = Math.max(m.at("अकेले", 36), haath + 10);
  const pang = Math.max(m.at("पंगतें", 62), akele + 12);
  const bhar = Math.max(m.at("भर", 84), pang + 10);
  // the line's clock: it stops after "अकेले" and starts again on "भर"
  const run = (ff: number) => 1 - k01(ff, akele, 10) + k01(ff, bhar, 12);
  let lt = 9;
  for (let i = 0; i < f; i++) lt += run(i) / 30;
  const r = run(f);
  const fill = 0.8 * (1 - k01(f, akele + 4, 30)) + 0.75 * k01(f, bhar + 8, Math.max(16, m.end - bhar - 8));
  const empty = f >= pang - 8 && f < bhar + 14;
  const rows = doorRows((_, row) => ({ ...row, rotis: empty ? 0 : 1, eat: !empty }));
  // "पंगतें": a hard cut through the doorway to the hall (never a flight through the line)
  const pose = f >= pang ? poseOf(A.pangat!, 2.1) : shot(p, f, ["station", "station", "drain"]);
  const lifting = f >= akele && f < pang + 6;
  const lift = lifting ? (Math.sin((f - akele) / 30 * Math.PI * 2) + 1) / 2 : 0;
  const tubTop: [number, number, number] = [RL.tub[0], RL.dollyH + 0.1 + RL.tubH * fill * 0.7, RL.tub[2]];
  return (
    <LangarWorld f={f} pose={pose} focus={f < akele ? [-2.3, 0.92, 2.4] : null}>
      <Kitchen t={t} lt={lt} rows={rows} f={f} press={haath} line={{ cut: 0, puff: 1, flame: r, fill, rotis: f < akele || f >= bhar }}>
        <Sevadar feet={[RL.tub[0] + 0.65, 0, RL.tub[2] + 0.1]} yaw={Math.PI} lean={0.3 + 0.2 * lift} crouch={0.1 + 0.25 * lift}
          hands={[[tubTop[0] + 0.12, tubTop[1] + 0.2 * (1 - lift), tubTop[2] - 0.1], [tubTop[0] + 0.12, tubTop[1] + 0.2 * (1 - lift), tubTop[2] + 0.1]]}
          shirt="#f4f1e8" cover="#e8891c" f={f} hit={akele} />
        {/* the heap of fresh rotis in the tub, sinking as it drains and rising again */}
        {fill > 0.08 && <HeapTop y={RL.dollyH + 0.06 + 0.48 * fill} n={Math.max(8, Math.round(40 * Math.min(1, fill / 0.6)))} seed="bhh" />}
        {lifting && fill > 0.05 && lift < 0.7 && <RotiStack at={[tubTop[0] + 0.12, tubTop[1] + 0.2 * (1 - lift) + 0.01, tubTop[2]]} n={6} seed="bh" />}
      </Kitchen>
    </LangarWorld>
  );
};
export default ByHand;
