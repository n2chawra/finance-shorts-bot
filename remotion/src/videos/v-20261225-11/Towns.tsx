// Close on Cuiabá: the chest bursts open on "struck" and gold flies out, MATO GROSSO lands, a wagon turns back under a ?, forts and a town rise and Portugal's colour floods west past the line.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { Chest, Coins, LOOKS } from "./props";

const Towns: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.at("struck", 10), g = m.at("gold", f + 10);
  const open = m.lerp([f, f + 8], [0, 1]);
  const chest = (
    <On ll={[-56.1, -15.6]} draw={(x, y) => (
      <g>
        {Array.from({ length: 9 }, (_, i) => {
          // coins thrown up out of the chest on arcs, spinning, falling onto the pile in front of it
          const q = (m.t - f - 2 - i * 1.5) / 20;
          if (q <= 0 || q >= 1) return null;
          const a = -Math.PI / 2 + (i - 4) * 0.16, v = 520 + (i % 3) * 70;
          const cx = x + Math.cos(a) * v * q, cy = y - 110 + Math.sin(a) * v * q + 560 * q * q;
          return <ellipse key={i} cx={cx} cy={cy} rx={26 * Math.abs(Math.cos(m.t / 2 + i))} ry={26} fill="#ffd84a" stroke="#1e1a2e" strokeWidth={5} />;
        })}
        <Coins x={x - 150} y={y + 30} s={1.3} k={m.lerp([f + 14, f + 40], [0, 1])} />
        <Alive x={x} y={y} k={m.pop(0, 6)} hit={g} seed="chest" shadow={0} idle={0.5}>
          <Chest x={x} y={y} s={2.1} open={open} />
        </Alive>
      </g>
    )} />
  );
  return <EraScene p={p} look={LOOKS.west} extra={chest} />;
};
export default Towns;
