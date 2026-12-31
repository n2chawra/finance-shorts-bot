// Loop: "जो भी इस पुल से गुज़रा, उसके पैरों के नीचे बस हवा थी, और गंगा।"
// Back at the far end's last row on the cut-open river, as in the hook: the near drum open, dry and hollow. A family
// (a father, a mother, two children) walks along the bridge toward the camera. "गुज़रा": they step off the link plate onto
// the end span, which dips a little under them. "पैरों": close on their feet on the chequered plates; the plates turn
// see-through and under the feet is the open, empty drum. "हवा": specks of air hang glowing in its hollow inside, right
// under their feet. "गंगा": the plates come back and the camera drops to the hook's first view, low at the water's face
// beside the drum, which is where the video starts again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, END, endPose, k01, KP, Motes, motion, SangamWorld } from "./props";
import { deckY, FLASH, Sangam, storyT, useGroup, Walk, WL, type View } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const MED: View = { pos: [61, 3.6, 4.5], look: [52.5, 1.5, -0.8], fov: 44 };
const FEET: View = { pos: [57.6, 2.5, 2.4], look: [53.9, 0.9, -0.4], fov: 44 };
/** the family's places across the lane, and how far behind the father each walks */
const FAMILY = [{ z: -1.45, back: 0 }, { z: -0.75, back: 0.25 }, { z: -1.1, back: 0.9 }, { z: -0.45, back: 1.0 }];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const guzra = m.at("गुज़रा", 49);
  const pairon = Math.max(m.at("पैरों", 65), guzra + 8);
  const hawa = Math.max(m.at("हवा", 97), pairon + 12);
  const ganga = Math.max(m.at("गंगा", 121), hawa + 10);
  const pose = camPath(f, [
    KP(0, MED.pos, MED.look, MED.fov),
    KP(pairon - 10, FEET.pos, FEET.look, FEET.fov, 24),
    KP(ganga - 6, FLASH.pos, FLASH.look, FLASH.fov, Math.max(22, p.beat.frames - ganga + 2)),
  ], 22, 0.0, p.beat.frames);
  const load = 0.72;
  // the family walks on and slows to a stop over the near drum
  const walked = 4.7 * k01(f, 0, pairon + 16);
  const lead = 49.5 + walked;
  const on = k01(f, guzra - 4, 10);
  const extra = 0.08 * on;
  const see = k01(f, pairon - 2, 12) * (1 - k01(f, ganga - 4, 12));
  const e = endPose(t, load, 0, extra);
  const axis = e.near.cy - WL;
  const group = useGroup("family", FAMILY.length, { child: [2, 3] });
  const at: V3[] = FAMILY.map((w) => { const x = Math.max(END.x0 - 1.6, lead - w.back); return [x, deckY(x, w.z, t, load, 0, extra), w.z]; });
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={6}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="section" load={load} cut={0.8} extra={extra} see={see} gap={[-1.9, -0.1]} hit={guzra} f={f}>
        <Walk list={group} at={at} t={t} stride={FAMILY.map(() => walked)} />
        <Motes box={[[END.near - 0.5, axis - 0.55, -3.4], [END.near - 0.02, axis + 0.55, 3.4]]} t={t} k={k01(f, hawa - 2, 10) * (1 - k01(f, ganga, 14))} kind="air" n={90} seed="loop" />
      </Sangam>
    </SangamWorld>
  );
};
export default Loop;
