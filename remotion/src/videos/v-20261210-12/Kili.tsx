// Build: "Africa's Kilimanjaro, {fact4}, stands all alone above flat plains." East Africa: Tanzania traces in its flag,
// Kilimanjaro rises on its spot with the height sign (params.fig), a climber starts up, the camera pushes in on the lone
// peak, savanna grass sprouts on the flat ground and acacia trees pop up on the plain.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK } from "../../flat/kit";
import { Tuft } from "../../flat/nature";
import { Alive } from "../../flat/life";
import { Summit } from "./summit";

const Acacia: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <Alive x={x} y={y} k={k} seed={`ac${x}`} shadow={40}>
    <path d={`M${x},${y} L${x - 4},${y - 60} L${x - 26},${y - 84} M${x - 4},${y - 60} L${x + 22},${y - 86}`} stroke="#5b3d22" strokeWidth={9} fill="none" strokeLinecap="round" />
    <ellipse cx={x} cy={y - 92} rx={74} ry={22} fill="#5d8f3a" stroke={INK} strokeWidth={4} />
  </Alive>
);

const Kili: React.FC<SceneProps> = (p) => (
  <Summit p={p} c={{
    from: { center: [36.4, -4.6], scale: 2400 }, to: { center: [37.2, -3.5], scale: 3500 }, zoomAt: "alone",
    flags: [{ name: "Tanzania", flag: "Tanzania", fill: "#1eb53a", at: "africas" }], peak: [37.36, -3.07], label: "KILIMANJARO", labelAt: [37.36, -4.6],
    riseAt: "kilimanjaro", h: 300, growAt: "kilimanjaro", climbAt: "stands", color: "#7d6a58",
    extras: (m, x, y) => {
      const fl = m.at("alone", 70), pl = fl + 8;
      return (
        <g>
          {[-300, -220, 220, 320, -140, 150].map((dx, i) => <Tuft key={i} x={x + dx} y={y + 120 + (i % 2) * 40} w={80} h={60} k={m.pop(fl + i * 2)} t={m.t} seed={i + 1} />)}
          {(() => { const kc = m.lerp([m.at("cloud", 56), m.at("cloud", 56) + 20], [0, 1]); return kc > 0 ? <g opacity={0.92 * kc}>{[-150, -60, 40, 130].map((dx, j) => <ellipse key={j} cx={x + dx * kc + Math.sin(m.t / 20 + j) * 8} cy={y - 120 + (j % 2) * 16} rx={80} ry={34} fill="#ffffff" stroke="#c9d6de" strokeWidth={4} />)}</g> : null; })()}
          <Acacia x={x - 330} y={y + 240} k={m.pop(pl)} />
          <Acacia x={x + 300} y={y + 220} k={m.pop(pl + 5)} />
        </g>
      );
    },
  }} />
);
export default Kili;
