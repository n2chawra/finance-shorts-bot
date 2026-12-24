// Crane: "ऊपर {fact4} मीटर की केबल क्रेन, एक-एक टुकड़ा लाती है,"
// Same build day, the arms out to node 16. Wide on the whole cable crane between its two pylons on the rims; "ऊपर":
// the camera rises to the trolley at the near (Bakkal) pylon's head, a steel segment under it, and rides out beside it
// along the track ropes over the gorge; "मीटर": a sign drops onto the trolley's frame with the crane's length (from
// params.fig); "क्रेन": still riding, the river far below. "टुकड़ा": close at the west arm's tip, the segment is let down
// onto it and the workers on the tip platform bolt it, sparks at the joint.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { archPt, BoltSparks, CamNow, camPath, ChenabWorld, craneDropTo, craneTrolleyAt, k01, KC, motion, Tag } from "./props";
import { faceCam, Gorge, ropeFor, type View } from "./shots";

type Params = { fig?: { len?: string } };

const BUILT = 16;
/** where the segment comes down: on top of the west arm's last node, its centre over x = SET */
const SET = -62;
const SEAT_Y = archPt(SET, 0, 0, 1)[1] + 3.6;
const START = -420;
const WIDE: View = { pos: [-500, 720, 2000], look: [0, 430, 0], fov: 46 };

const CLOSE: View = { pos: [-28, 359, 62], look: [SET, 343, 0], fov: 42 };

const Crane: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const oopar = m.at("ऊपर", 9);
  const meter = Math.max(m.at("मीटर", 45), oopar + 10);
  const kren = Math.max(m.at("क्रेन", 65), meter + 6);
  const tukda = Math.max(m.at("टुकड़ा", 81), kren + 10);
  // the trolley leaves the near pylon with the segment on "ऊपर", runs out over the gorge and arrives over the tip just
  // before "टुकड़ा"
  const x = START + (SET - START) * k01(f, oopar - 4, Math.max(10, tukda - 4 - (oopar - 4)));
  const tr = craneTrolleyAt(x, 1);
  const lowered = craneDropTo(SET, SEAT_Y);
  const drop = 40 + (lowered - 40) * k01(f, tukda - 2, 18);
  const sway = 0.02 * Math.sin(f * 0.09) * (1 - k01(f, tukda + 8, 10));
  // wide on the whole crane; from "ऊपर" the camera rises to the trolley at the near pylon's head and rides out beside it
  // over the gorge, locked to it (no lag); for "टुकड़ा" it comes down to the tip as the segment arrives over it
  const a = camPath(f, [KC(0, WIDE.pos, WIDE.look, WIDE.fov)], 22, 0.02, p.beat.frames);
  const fo = KC(0, [x + 72, tr[1] - 8, 96], [x - 8, tr[1] - 36, 0], 46);
  const cl = KC(0, CLOSE.pos, CLOSE.look, CLOSE.fov);
  const w1 = k01(f, oopar - 2, 22), w2 = k01(f, tukda - 4, 18);
  const mix3 = (p0: V3, p1: V3, p2: V3): V3 => [0, 1, 2].map((i) => (p0[i]! + (p1[i]! - p0[i]!) * w1) * (1 - w2) + p2[i]! * w2) as V3;
  const pose = {
    pos: mix3(a.pos, fo.pos, cl.pos),
    look: mix3(a.look, fo.look, cl.look),
    fov: (a.fov + ((fo.fov ?? 46) - a.fov) * w1) * (1 - w2) + (cl.fov ?? 42) * w2,
  };
  // the crane's length on a sign hung on the trolley's frame, riding out with it
  const tagAt: V3 = [x + 6, tr[1] - 12, 9];
  const near = pose.pos[2] < 4;
  return (
    <ChenabWorld f={f} look={pose.look} shadowBox={near ? 4 : 22}>
      <CamNow pose={pose} />
      <Gorge f={f} bridge={{ grow: BUILT / 20, close: 0, stays: 1, deck: 0, jack: 0 }} crane={{ x, drop, load: 1, sway, rope: ropeFor(pose.pos, tr) }}>
        <Tag at={tagAt} w={13} ry={faceCam(tagAt, pose.pos)} text={`${fig.len ?? ""} मीटर`} bg="#1e4fa3" f={f} hit={Math.max(oopar + 10, meter - 14)} out={kren + 14} />
        {[-1, 1].map((r) => <BoltSparks key={r} at={[SET + 3.5, SEAT_Y - 2.4, r * 2.2]} f={f} hit={tukda + 16} len={36} s={1.2} />)}
      </Gorge>
    </ChenabWorld>
  );
};
export default Crane;
