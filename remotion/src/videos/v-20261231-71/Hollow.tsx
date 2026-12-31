// Hollow: "क्योंकि पीपा अंदर से खोखला है, बंद, बस हवा से भरा,"
// From the why beat's medium view of the near drum on the cut-open river. "पीपा": the near half of its shell slides away
// along its middle, the red edge of the cut plate showing. "खोखला": close inside: an empty drum, ring frames, side
// stringers and the watertight bulkhead, dry, no water anywhere in it. "बंद": the camera turns to its upstream end as
// the current slaps a wave against the nose outside; the drum rocks and not a drop comes in. "हवा": specks of air hang
// and drift in the light inside both compartments.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, END, endPose, k01, KP, Motes, motion, PUL, SangamWorld, WaterBurst } from "./props";
import { Sangam, storyT, WL, type View } from "./shots";

const FROM: View = { pos: [62.5, 3.4, 7.5], look: [54.3, 0.3, -0.5], fov: 44 };
const INSIDE: View = { pos: [57.2, 1.1, 2.6], look: [54.1, 0.15, 0.3], fov: 44 };
const NOSE: View = { pos: [59.0, 1.7, 0.8], look: [54.0, 0.1, -3.3], fov: 44 };
const MED: View = { pos: [63.5, 3.0, 6.5], look: [54.2, 0.2, -0.4], fov: 44 };

const Hollow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const peepa = m.at("पीपा", 11);
  const khokhla = Math.max(m.at("खोखला", 35), peepa + 12);
  const band = Math.max(m.at("बंद", 51), khokhla + 8);
  const hawa = Math.max(m.at("हवा", 67), band + 8);
  const pose = camPath(f, [
    KP(0, FROM.pos, FROM.look, FROM.fov),
    KP(Math.max(4, khokhla - 14), INSIDE.pos, INSIDE.look, INSIDE.fov, 18),
    KP(band - 8, NOSE.pos, NOSE.look, NOSE.fov, 14),
    KP(hawa + 2, MED.pos, MED.look, MED.fov, Math.max(14, p.beat.frames - hawa - 2)),
  ], 22, 0.02, p.beat.frames);
  const load = 0.9;
  const cut = 0.8 * k01(f, peepa - 2, 16);
  const e = endPose(t, load, 0);
  const axis = e.near.cy - WL;
  const nose = PUL.pontoon.length / 2 + 0.2;
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={6}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="section" load={load} cut={cut} hit={band} f={f}>
        {/* "बंद": the current slaps up against the nose outside, again a moment later on the partner drum */}
        <WaterBurst at={[END.near, 0.02, -nose]} t={(f - band + 4) / p.fps} size={0.85} dir={[0, 1, -0.4]} seed={21} count={340} murk={0.8} mist={0.3} />
        <WaterBurst at={[END.far, 0.02, -nose]} t={(f - band - 6) / p.fps} size={0.4} dir={[0, 1, -0.4]} seed={22} count={200} murk={0.8} mist={0.2} />
        {/* "हवा": the air inside, both compartments */}
        <Motes box={[[END.near - 0.5, axis - 0.55, -3.4], [END.near - 0.02, axis + 0.55, 3.4]]} t={t} k={k01(f, hawa - 2, 12)} kind="air" n={90} seed="hollow" />
      </Sangam>
    </SangamWorld>
  );
};
export default Hollow;
