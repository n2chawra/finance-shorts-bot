// Cabral's ship sails a long wake in from the Atlantic to the bulge of Brazil, east of the line, as that coast lights green; it lands on "reach" and Portugal's flag goes up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Tag, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS, Ship } from "./props";

const Coast: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.at("cabral", 40), land = m.at("reach", f + 30);
  const u = m.lerp([f, land], [0, 1]);
  const e = 1 - Math.pow(1 - u, 3);    // in fast under sail, slowing to the shore
  const ship = (
    <On ll={[-28, -13]} draw={(x0, y0) => <On ll={[-38.4, -16.2]} draw={(x1, y1) => {
      if (m.t < f) return null;
      const x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e;
      const heel = (1 - u) * -6 + Math.sin(m.t / 9) * 3;   // leaning in the wind, rocking on the swell
      return <g>
        <path d={`M${x0},${y0} Q${(x0 + x) / 2},${(y0 + y) / 2 + 30} ${x + 60},${y + 10}`} stroke="#fff6e0" strokeWidth={8} strokeDasharray="8 18" strokeLinecap="round" fill="none" opacity={0.75} />
        <Alive x={x} y={y} k={m.pop(f)} hit={land} seed="ship" shadow={0}>
          <g transform={`rotate(${heel} ${x} ${y})`}><Ship x={x} y={y} s={1.9} t={m.t} /></g>
        </Alive>
        <Tag x={x - 115} y={y - 290} w={230} h={66} text="CABRAL" size={44} bg="#1f8a4a" fg="#ffffff" k={m.pop(f + 4)} hit={land} rot={-3} />
      </g>;
    }} />} />
  );
  return <EraScene p={p} look={LOOKS.hook} extra={ship} />;
};
export default Coast;
