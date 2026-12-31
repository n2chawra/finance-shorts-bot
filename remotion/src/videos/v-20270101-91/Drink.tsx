// Drink: "and each one drinks water up from the wet ground below."
// The ground under the front yard: frozen above, wet below. "drinks" bright blue water threads up through the dark wet
// soil into the bottom of the lenses; "water" they thicken; "below" wide: the lenses stacked under the yard, the lawn above.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, motion } from "../../flat/kit";
import { FrostGround, F } from "../../flat/home/frost";
import { cam, Shot } from "./props";

const Drink: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dr = m.at("drinks", 8), wa = m.at("water", 26), be = m.at("ground", 80);
  const c = cam(m, [{ f: 0, z: 1.55, cx: 620, cy: F.ground + 400 }, { f: be - 4, z: 1.15, cx: 540, cy: F.ground + 470 }], 30);
  return (
    <Stage p={p} bg="#5a4636">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <Alive x={540} y={1180} idle={0} punch={0.03} hit={m.at("drinks", 20)}>
        <rect x={-200} y={F.ground - 400} width={1480} height={400} fill="#dfe8f2" />
        <rect x={-200} y={F.ground - 40} width={1480} height={40} fill="#f2f6fc" />
        <FrostGround t={f} freeze={330} lens={0.45 + m.lerp([wa, m.end], [0, 0.4])} drink={m.lerp([dr - 4, dr + 10], [0, 1])} lift={m.lerp([wa, m.end], [6, 14])} />
              </Alive>
      </Shot>
    </Stage>
  );
};
export default Drink;
