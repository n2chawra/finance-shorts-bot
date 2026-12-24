// Crown: "और टुकड़ा उतर जाता है।"
// From the jacks' medium view, the gap held wide, the crown piece on the crane's ropes. "टुकड़ा": the camera comes down
// side-on to the gap while the piece is let down over it. "उतर": it drops in clear of both edges and seats, the jacks
// draw back so the arms close on it, and the splices are bolted, sparks at the joints on both chords.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BoltSparks, CamNow, camPath, CH, ChenabWorld, depth, GhostPiece, k01, kickAt, KC, motion, yB, zc } from "./props";
import { closeFor, Gorge, ropeFor, type View } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const FROM: View = { pos: [30, 372, 120], look: [0, 347, 0], fov: 42 };
/** side-on to the crown, a little above, as the gap beat saw it: both tips whole, the piece coming down between them */
const SIDE: View = { pos: [12, 358, 58], look: [0, 347, 3], fov: 40 };

const Crown: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tukda = m.at("टुकड़ा", 9);
  const utar = Math.max(m.at("उतर", 17), tukda + 6);
  const pose = camPath(f, [
    KC(0, FROM.pos, FROM.look, FROM.fov),
    KC(1, SIDE.pos, SIDE.look, SIDE.fov, Math.max(16, utar + 6)),
  ], 22, 0.04, p.beat.frames);
  // the seat's thud: the camera dips and settles with it
  const thud = kickAt(f, utar + 6, 9) * 0.012 - kickAt(f, utar + 15, 8) * 0.004;
  const view = { ...pose, pos: [pose.pos[0], pose.pos[1] - thud, pose.pos[2]] as V3, look: [pose.look[0], pose.look[1] - thud * 1.3, pose.look[2]] as V3 };
  // 12 m up -> 6 m over the gap on "टुकड़ा"; "उतर": down to its seat, then the splices
  const hover = 12 - 6 * k01(f, tukda - 2, Math.max(6, utar - tukda));
  // it drops the last metres quickly (gravity, the hoist let out) and seats with a jolt
  const sd = Math.min(1, Math.max(0, (f - utar + 1) / 7));
  const seat = sd * sd;
  const close = f < utar - 1 ? closeFor(hover) : closeFor(hover) + (0.7 - closeFor(hover)) * seat + 0.17 * k01(f, utar + 12, 8);
  const jack = 1 - 0.5 * k01(f, utar + 8, 10);
  // the four splices on the downstream face (the camera's side), upper and lower chord, both ends of the piece
  const joints = [-1, 1].flatMap((e) => [0, 1].map((c) => [e * CH.closer, yB(0) + depth(0) * c, zc(0) + CH.truss + 0.7] as [number, number, number]));
  return (
    <ChenabWorld f={f} look={view.look} shadowBox={2.5}>
      <CamNow pose={view} />
      <Gorge f={f} bridge={{ grow: 1, close, stays: 1, deck: 0, jack }} crane={{ x: 0, rope: ropeFor(pose.pos) }}>
        {/* seated: a gold flash over the piece as it locks between the tips */}
        <GhostPiece dy={0} k={0.85 * kickAt(f, utar + 6, 22)} f={f} color="#ffd36a" alpha={0.42} />
        {joints.map((j, i) => <BoltSparks key={i} at={j} f={f} hit={utar + 9 + i * 3} len={28} s={4} />)}
      </Gorge>
    </ChenabWorld>
  );
};
export default Crown;
