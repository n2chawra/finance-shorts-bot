// Last: "पर इन्हें जोड़ने वाला आख़िरी टुकड़ा, बीच की जगह में समाता ही नहीं।"
// From the cut's wide view the camera comes round to the crown, the two tips facing each other, the crown piece on the
// crane above. "जोड़ने": the camera turns along the gap between the tips. "टुकड़ा": in to medium, the crown piece is let
// down a little on the crane's ropes over the gap. "जगह": side-on and close at the gap, a see-through ghost of the piece
// drops out of it toward the gap. "समाता": the ghost hits both tips' edges and stops with red clash marks, bouncing once:
// too wide. The gap stays open.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, ChenabWorld, ClashMark, GhostPiece, k01, KC, motion } from "./props";
import { closeFor, EDGES, Gorge, JAM, ropeFor, type View } from "./shots";

/** the cut's last view */
const FROM: View = { pos: [330, 660, 260], look: [-160, 220, 0], fov: 46 };
/** both tips and the crown piece hanging over them */
const ALONG: View = { pos: [70, 420, 300], look: [0, 362, 0], fov: 44 };
const MED: View = { pos: [34, 386, 150], look: [0, 364, 0], fov: 44 };
/** side-on to the gap, both tips whole, a little above */
const SIDE: View = { pos: [10, 354, 56], look: [0, 345, 3], fov: 40 };

const Last: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const jodne = m.at("जोड़ने", 14);
  const tukda = Math.max(m.at("टुकड़ा", 42), jodne + 10);
  const jagah = Math.max(m.at("जगह", 64), tukda + 10);
  const samata = Math.max(m.at("समाता", 78), jagah + 8);
  const pose = camPath(f, [
    KC(0, FROM.pos, FROM.look, FROM.fov),
    KC(1, ALONG.pos, ALONG.look, ALONG.fov, Math.max(20, jodne + 10)),
    KC(tukda - 4, MED.pos, MED.look, MED.fov, 20),
    KC(jagah - 4, SIDE.pos, SIDE.look, SIDE.fov, Math.max(14, samata - jagah)),
  ], 22, 0.0, p.beat.frames);
  // the real piece waits on the crane, let down a little on "टुकड़ा"
  const hang = 32 - 4 * k01(f, tukda - 2, 16);
  // the ghost falls from where the piece hangs, faster and faster, and stops on the edges with one bounce
  const g = Math.min(1, Math.max(0, (f - jagah) / Math.max(6, samata - jagah)));
  const hit = f - samata;
  const dy = f < samata ? hang - (hang - JAM) * g * g : JAM + (hit < 12 ? 1.8 * Math.abs(Math.sin(hit * 0.5)) * Math.exp(-hit / 5) : 0);
  const near = pose.pos[2] < 4;
  return (
    <ChenabWorld f={f} look={pose.look} shadowBox={near ? 3 : 16}>
      <CamNow pose={pose} />
      <Gorge f={f} bridge={{ grow: 1, close: closeFor(hang), stays: 1, deck: 0, jack: 0 }} crane={{ x: 0, rope: ropeFor(pose.pos) }}>
        <GhostPiece dy={dy} k={k01(f, jagah - 3, 6)} f={f} color="#5fd0ff" alpha={0.55} />
        <ClashMark pts={EDGES} f={f} hit={samata} s={2.6} />
      </Gorge>
    </ChenabWorld>
  );
};
export default Last;
