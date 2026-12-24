// Why: "और आर्च उस टुकड़े के बिना खुद खड़ा ही नहीं होता,"
// From the last beat's close on the gap, the empty crown slot glowing red. "आर्च": the camera pulls back over the gorge
// while glowing stones lay themselves up the arch's curve from both springings toward the crown. "टुकड़े": the empty
// slot between the last two stones flashes red. "खड़ा": wide, red ghosts of both halves tip forward off their
// springings and drop toward the river: without its last piece the arch can't stand on its own.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ArchStones, CamNow, camPath, ChenabWorld, GhostArm, k01, KC, motion } from "./props";
import { closeFor, Gorge, ropeFor, type View } from "./shots";

/** the last beat's view */
const FROM: View = { pos: [10, 354, 56], look: [0, 345, 3], fov: 40 };
const WIDE: View = { pos: [0, 300, 1250], look: [0, 240, 0], fov: 46 };

const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const aarch = m.at("आर्च", 18);
  const tukde = Math.max(m.at("टुकड़े", 34), aarch + 8);
  const khud = Math.max(m.at("खुद", 55), tukde + 10);
  const khada = Math.max(m.at("खड़ा", 60), khud + 2);
  const pose = camPath(f, [
    KC(0, FROM.pos, FROM.look, FROM.fov),
    // one long pull back from the gap to the whole arch
    KC(Math.max(1, aarch - 8), WIDE.pos, WIDE.look, WIDE.fov, Math.max(30, khada - aarch + 4)),
  ], 22, 0.0, p.beat.frames);
  // both halves tip forward, faster and faster: a what-if, never the real arm
  const u = k01(f, khud, Math.max(16, p.beat.frames - khud));
  const tilt = 0.8 * u * u;
  const fall = 60 * u * u * u;
  const near = pose.pos[2] < 8;
  return (
    <ChenabWorld f={f} look={pose.look} shadowBox={near ? 6 : 20}>
      <CamNow pose={pose} />
      <Gorge f={f} bridge={{ grow: 1, close: closeFor(28), stays: 1, deck: 0, jack: 0 }} crane={{ x: 0, rope: ropeFor(pose.pos) }}>
        <ArchStones k={k01(f, aarch - 2, 22)} f={f} slot={0.7 + 0.3 * k01(f, tukde - 2, 6)} hit={tukde} glow={0.7} />
        {[-1, 1].map((h) => <GhostArm key={h} h={h} tilt={tilt} fall={fall} k={k01(f, khud - 3, 5)} f={f} thick={2.6} alpha={0.8} color="#ff4a30" />)}
      </Gorge>
    </ChenabWorld>
  );
};
export default Why;
