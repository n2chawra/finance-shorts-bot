// Current: "पर नीचे खंभा नहीं, तो धारा पूरी सड़क बहा क्यों नहीं ले जाती?"
// Cut to high over the river upstream of the bridge: the whole bridge across the frame, the fast brown Ganga coming at
// it. "खंभा": the camera swings down over the water upstream, looking down on the drums' noses: open river under every span,
// nothing standing in it. "धारा": in on the noses: the current slaps and sprays against one drum after another. "सड़क":
// wide again, what-if: a red ghost of the whole bridge bows downstream like a rope in the current. "बहा": the ghost
// starts to drift away with the river and fades; the real bridge is still there, straight.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, GhostBridge, k01, KP, motion, PUL, SangamWorld, WaterBurst } from "./props";
import { Sangam, storyT, type View } from "./shots";

const HIGH: View = { pos: [-30, 30, -62], look: [18, 0, 4], fov: 46 };
const LOW: View = { pos: [16.4, 7.4, -11.5], look: [20.2, -0.2, -6.4], fov: 46 };
const NOSES: View = { pos: [18.2, 5.0, -9.6], look: [20.6, -0.2, -5.8], fov: 42 };
const HIGH2: View = { pos: [-36, 34, -66], look: [16, 0, 8], fov: 46 };
/** the drums whose noses the current is seen hitting */
const HIT = [14, 15, 16, 17, 18, 19];

const Current: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const khamba = m.at("खंभा", 19);
  const dhara = Math.max(m.at("धारा", 43), khamba + 12);
  const sadak = Math.max(m.at("सड़क", 59), dhara + 8);
  const baha = Math.max(m.at("बहा", 67), sadak + 6);
  const pose = camPath(f, [
    KP(0, [HIGH.pos[0] - 4, HIGH.pos[1] + 3, HIGH.pos[2] - 4], HIGH.look, HIGH.fov),
    KP(1, HIGH.pos, HIGH.look, HIGH.fov, Math.max(16, khamba - 4)),
    KP(khamba - 8, LOW.pos, LOW.look, LOW.fov, 28),
    KP(dhara - 6, NOSES.pos, NOSES.look, NOSES.fov, 18),
    KP(sadak - 10, HIGH2.pos, HIGH2.look, HIGH2.fov, 28),
  ], 22, 0.02, p.beat.frames);
  const load = 0.7;
  // the what-if: the bridge bows downstream, then is carried off and fades
  const bow = 16 * k01(f, sadak - 2, 14);
  const drift = 34 * k01(f, baha, 34);
  const ghostK = k01(f, sadak - 4, 6) * (1 - k01(f, baha + 14, 22));
  const far = pose.pos[1] > 10;
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={far ? 50 : 8}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="river" load={load} hit={dhara} f={f}>
        {/* "धारा": the current slapping against the noses, one drum after another */}
        {HIT.map((i, j) => {
          const n = PUL.nose(i, load);
          return <WaterBurst key={i} at={[n[0], 0.02, n[2] - 0.25]} t={(f - dhara - j * 4) / p.fps} size={0.55} dir={[0, 1, -0.5]} seed={30 + i} count={220} murk={0.8} mist={0.35} />;
        })}
        <GhostBridge k={ghostK} bow={bow} drift={drift} hit={sadak} f={f} />
      </Sangam>
    </SangamWorld>
  );
};
export default Current;
