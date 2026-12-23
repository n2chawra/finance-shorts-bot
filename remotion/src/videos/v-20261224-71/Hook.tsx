// Hook: "एक भी खंभा नहीं, फिर भी स्टेडियम की छत हवा में।"
// Frame 0: low under the roof's inner edge against the sky, the edge hanging over the packed stand, the stadium's name
// on its fascia and a big ? in the air where a pillar would stand (no cables lit: the answer stays hidden). "खंभा": the
// pillar the eye expects stands there, a pale ghost; "नहीं": it dissolves round the ?; "स्टेडियम": the camera rises to
// the whole packed bowl, a six climbing off the bat and a wave running round; "हवा": back down, the inner edge lights
// all round, hanging in the air.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, GhostPillar, HERO, k01, KB, MoteraWorld, motion, ms, MOT, RingGlow, SixBall, Tag } from "./props";
import { add, Bowl, EDGE, NO_PILLAR, OPEN, QAt, wideKey } from "./shots";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const khamba = m.at("खंभा", 22);
  const stadium = m.at("स्टेडियम", 56);
  const hawa = Math.max(m.at("हवा", 86), m.at("छत", 78) + 6);
  const nahi = Math.max(m.at("नहीं", 44), khamba + 8);
  const Q = ms(NO_PILLAR);
  // frame 0 (and the loop's last frame): low under the hero edge against the sky, the edge hanging over the crowd and
  // a big ? where a pillar would stand; the camera eases in, rises to the whole bowl on "स्टेडियम" and comes back down
  // to the edge on "हवा": two size changes
  const pose = camPath(f, [
    KB(0, OPEN.pos, OPEN.look, OPEN.fov),
    wideKey(stadium, 20),
    KB(hawa, [10, 12, 42], add(EDGE, [0, -3, 0]), 48, 24),
  ], 22, 0.02, p.beat.frames);
  const high = pose.pos[1] > 30;
  const gone = k01(f, nahi - 4, 10);
  const sign = ms([-6, 38.6, MOT.B + MOT.inner - 1.5]);
  return (
    <MoteraWorld f={f} look={pose.look} shadowBox={high ? 36 : 16}>
      <CamNow pose={pose} />
      <Bowl crowd={high || f >= stadium ? { wave: HERO - 1.6 + (f - stadium) * 0.035, waveK: k01(f, stadium, 12) } : { around: HERO, span: 0.9 }} />
      <group scale={0.2}>
        <GhostPillar at={[NO_PILLAR[0], 0, NO_PILLAR[2]]} h={MOT.innerBot} r={2.6} k={k01(f, khamba - 3, 6)} gone={gone} f={f} />
        {/* "हवा": the roof's whole inner edge lights, hanging free over the crowd all round */}
        <RingGlow d={MOT.inner} y={MOT.innerBot - 0.6} k={0.9 * k01(f, hawa - 4, 10)} r={0.9} color="#7fe0ff" f={f} hit={hawa + 4} />
        <SixBall f={f} from={[0, 1.5, -6]} to={[-8, 36, 104]} hit={stadium + 2} len={42} apex={80} r={1.3} />
      </group>
      {/* the stadium's name on the inner edge's fascia */}
      <Tag at={sign} w={1.7} ry={Math.atan2(pose.pos[0] - sign[0], pose.pos[2] - sign[2])} text="नरेंद्र मोदी स्टेडियम" bg="#1e4fa3" f={f} hit={-10} out={stadium - 2} />
      <QAt at={Q} cam={pose.pos} k={1} s={3.8 - 1.4 * k01(f, stadium - 4, 14)} t={f} hit={nahi + 4} />
    </MoteraWorld>
  );
};
export default Hook;
