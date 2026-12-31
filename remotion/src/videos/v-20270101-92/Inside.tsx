// Inside: "Shingles shed water running down, so it backs up under them, into the attic, down the wall."
// The roof cut open along its slope, close and in daylight: the shingle courses lapped one over the next, the pond
// held behind the ice ridge. "shed" one drop runs down over the tabs into the pond; "running" more follow; "backs" the
// pond's water creeps uphill under the lowest tab; "under" it soaks the deck board dark; "attic" it drips off a nail's
// tip onto the insulation, which goes dark; "wall" the camera goes down with it to a blue trickle on the back of the
// bedroom's drywall between two studs.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, motion } from "../../flat/kit";
import { WallInside } from "../../flat/home/icedam";
import { cam, Shot } from "./props";

const Inside: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sd = m.at("shed", 26), rn = m.at("running", 44), bk = m.at("backs", 73), un = m.at("under", 88), at = m.at("attic", 115), wa = m.at("wall", 135);
  const shedA = m.lerp([sd - 4, rn], [0, 1]);
  const shedB = f >= rn ? m.lerp([rn, bk - 4], [0, 1]) : 0;
  const c = cam(m, [{ f: 0, z: 2.4, cx: 600, cy: 440 }, { f: bk - 8, z: 2.6, cx: 470, cy: 420 }, { f: at - 14, z: 1.5, cx: 540, cy: 620 }, { f: wa - 12, z: 1.15, cx: 500, cy: 1000 }], 32);
  return (
    <Stage p={p} bg="#a9cdf0">
      <Shot c={c}>
        <WallInside t={f} shed={f < rn ? shedA : shedB} creep={m.lerp([bk - 2, un + 6], [0, 1])} seep={m.lerp([un - 2, at], [0, 1])}
          drip={m.lerp([at - 6, at + 10], [0, 1])} run={m.lerp([wa - 6, m.end], [0, 1])} />
        <Alive x={561} y={540} hit={at} idle={0} punch={0.3}><Glow x={561} y={540} r={50} color="#d6efff" o={m.lerp([at - 4, at + 4], [0, 0.8])} /></Alive>
      </Shot>
    </Stage>
  );
};
export default Inside;
