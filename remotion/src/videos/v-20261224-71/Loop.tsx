// Loop: "और सामने, {fact1} दर्शकों के लिए, बस खुला मैदान।"
// From the seat: "सामने": the camera turns to look out over the stands to the pitch, nothing between it and the field;
// "दर्शकों": the big LED screen on the far stand lights and wipes on the seat count (from params.fig); "खुला": the camera
// rises out over the open field; "मैदान": up to the whole packed bowl from high above, the roof edge hanging free all
// round, and in the last frames it comes down under the hero edge, the ? and the stadium's name back in the air:
// back into the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, HERO, KB, k01, LedScreen, MOT, MoteraWorld, motion, ms, RingGlow, Tag } from "./props";
import { Bowl, EDGE, NO_PILLAR, OPEN, QAt } from "./shots";

type Params = { fig?: { seats?: string } };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const fig = (p.beat.params as Params).fig ?? {};
  const samne = m.at("सामने", 10);
  const darsh = m.at("दर्शकों", 44);
  const khula = m.at("खुला", 80);
  const maidan = Math.max(m.at("मैदान", 92), khula + 8);
  // the seat count is a placeholder in the line, so it is spoken between "सामने" and "दर्शकों": light it as it starts
  const num = Math.min(darsh - 2, samne + 8);
  // the fly back to the first frame gets at least 22 frames, so it never reads as a jump
  const last = Math.min(end - 22, Math.max(khula + 14, maidan - 4));
  const pose = camPath(f, [
    KB(0, [26, 30, 70], EDGE, 46),
    KB(samne - 6, [2, 30, 72], [0, 22, -60], 50, 22),
    KB(num - 4, [0, 33, 44], [0, 32, -100], 44, 26),
    KB(khula, [0, 150, -20], [0, 10, 20], 52, 18),
    KB(last, OPEN.pos, OPEN.look, OPEN.fov, Math.max(10, end - last)),
  ], 22, 0.02, end);
  const back = k01(f, last + 4, Math.max(8, end - last - 4));
  const sign = ms([-6, 38.6, MOT.B + MOT.inner - 1.5]);
  return (
    <MoteraWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 20 ? 40 : 20}>
      <CamNow pose={pose} />
      <Bowl crowd={{ wave: HERO + Math.PI + f * 0.035, waveK: k01(f, darsh, 12) * (1 - k01(f, last, 12)) }} />
      <group scale={0.2}>
        {/* "खुला मैदान": the roof's inner edge lights all round, nothing standing under it anywhere */}
        <RingGlow d={MOT.inner} y={MOT.innerBot - 0.6} k={0.9 * k01(f, khula - 2, 12) * (1 - k01(f, last, 10))} r={1.0} color="#7fe0ff" f={f} hit={khula + 4} />
        <LedScreen at={[0, 35, -104]} w={34} h={9} text={fig.seats ?? ""} sub="दर्शक" k={k01(f, num, 18)} f={f} hit={num + 16} />
      </group>
      {/* back into the first frame: the name on the edge's fascia and the ? where a pillar would stand */}
      <Tag at={sign} w={1.7} ry={Math.atan2(pose.pos[0] - sign[0], pose.pos[2] - sign[2])} text="नरेंद्र मोदी स्टेडियम" bg="#1e4fa3" f={f} hit={last + 6} />
      <QAt at={ms(NO_PILLAR)} cam={pose.pos} k={back} s={3.8} t={f + 600} />
    </MoteraWorld>
  );
};
export default Loop;
