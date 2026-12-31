// Payoff: "महाकुंभ में ऐसे {fact2} पीपे, गंगा ने ख़ुद उठाए थे: पूरे {fact1} पुल।"
// Cut to high over the Sangam: pontoon bridge after pontoon bridge across the brown Ganga, each carrying its stream of
// pilgrims. "महाकुंभ": the camera rises and more bridges come into view up the river. "ऐसे": it starts down to the near
// bank, where a big PWD hoarding unrolls on its posts by the first bridge. "पीपे": the hoarding's first row counts the
// pontoons up (from params.fig) while a warm ring lights round the drums of every bridge, row after row from the bank. "गंगा": the camera tips down past
// the hoarding to the brown river under the bridge, the drums riding on it. "उठाए": it lifts away high over the
// hoarding, every bridge in view behind it on the water. "पुल": the hoarding's second row lands the bridges' count.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText } from "../../flat/kit";
import { CamNow, camPath, DrumRings, EndRow, k01, KP, motion, PeepaPul, PwdBoard, SangamWorld, SourceLine } from "./props";
import { Sangam, storyT, type View } from "./shots";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { n?: string; b?: string } };

const HIGH: View = { pos: [5, 80, 125], look: [8, 0, -40], fov: 46 };
const RISE: View = { pos: [2, 98, 152], look: [8, 0, -50], fov: 46 };
const BOARD: View = { pos: [-55, 18, 60], look: [-33, 8.0, 8], fov: 46 };
const RIVER: View = { pos: [-50, 12, 52], look: [-22, 0.5, 2], fov: 46 };
const LIFT: View = { pos: [-66, 40, 80], look: [-8, 2, -30], fov: 46 };
/** the other bridges across the river, upstream and downstream of the first */
const OTHERS = [45, -45, -90];
const BOARD_AT: V3 = [-38, 14.8, 16];
const BOARD_YAW = Math.atan2(LIFT.pos[0] - BOARD_AT[0], LIFT.pos[2] - BOARD_AT[2]);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const fig = (p.beat.params as Params).fig ?? {};
  const kumbh = m.at("महाकुंभ", 9);
  const aise = Math.max(m.at("ऐसे", 36), kumbh + 10);
  const peepe = Math.max(m.at("पीपे", 73), aise + 14);
  const ganga = Math.max(m.at("गंगा", 81), peepe + 6);
  const uthaye = Math.max(m.at("उठाए", 105), ganga + 12);
  const pul = Math.max(m.at("पुल", 137), uthaye + 10);
  const pose = camPath(f, [
    KP(0, HIGH.pos, HIGH.look, HIGH.fov),
    KP(Math.max(1, kumbh - 4), RISE.pos, RISE.look, RISE.fov, 40),
    KP(aise, BOARD.pos, BOARD.look, BOARD.fov, Math.max(26, peepe - aise + 6)),
    KP(ganga, RIVER.pos, RIVER.look, RIVER.fov, 22),
    KP(uthaye - 2, LIFT.pos, LIFT.look, LIFT.fov, 28),
  ], 22, 0.02, p.beat.frames);
  const load = 0.62;
  const rings = k01(f, peepe - 4, 34) * (1 - k01(f, pul + 4, 16));
  const n = countText(fig.n ?? "", k01(f, peepe - 2, 26));
  const b = f >= pul - 2 ? countText(fig.b ?? "", k01(f, pul - 2, 14)) : "";
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={60} fog={{ near: 260, far: 620 }} overlay={<SourceLine p={p} />}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="river" load={load} hit={peepe} f={f}>
        <DrumRings k={rings} end />
        {OTHERS.map((dz, i) => (
          <group key={dz} position-z={dz}>
            <PeepaPul t={t + i * 7} load={load} crowd={0.7} water={false} bank={false} />
            <EndRow t={t + i * 7} load={load} ramp crowd={0.6} />
            <DrumRings k={k01(f, peepe + 4 + i * 4, 34) * (1 - k01(f, pul + 4, 16))} end />
          </group>
        ))}
        <PwdBoard at={BOARD_AT} yaw={BOARD_YAW} w={16} head="लोक निर्माण विभाग · महाकुंभ" k={k01(f, aise, 16)} f={f} hits={[peepe + 24, pul + 12]}
          rows={[{ label: "पीपे", value: f >= peepe - 2 ? n : "" }, { label: "पुल", value: b }]} />
      </Sangam>
    </SangamWorld>
  );
};
export default Payoff;
