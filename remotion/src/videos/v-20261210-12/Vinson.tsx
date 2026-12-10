// Promise: "Antarctica's Mount Vinson stands {fact6} high, its foot buried in ice." The polar map: Antarctica traces in
// white, Vinson rises out of the ice sheet on its real spot with its name, the height sign drops (params.fig), a
// climber steps on, the camera pushes in as the ice swells round its foot, and snow streams off the summit.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive } from "../../flat/life";
import { Summit } from "./summit";

const Vinson: React.FC<SceneProps> = (p) => (
  <Summit p={p} c={{
    kind: "polar", from: { center: [-80, -80], scale: 1900 }, to: { center: [-85.6, -78.6], scale: 2400 }, zoomAt: "crack",
    flags: [], peak: [-85.62, -78.53], label: "MOUNT VINSON", labelAt: [-80, -76.2], riseAt: "antarcticas", h: 330, growAt: "vinson", climbAt: "snowk",
    under: (m) => {
      const a = m.at("antarcticas", 4), f = m.at("crack", 60);
      return (
        <g>
          <ellipse cx={540} cy={1060} rx={460 + 60 * m.lerp([f, f + 20], [0, 1])} ry={180 + 30 * m.lerp([f, f + 20], [0, 1])} fill="#f4fbff" opacity={0.55 * m.lerp([a, a + 14], [0, 1])} stroke="#cfe8f5" strokeWidth={10} />
        </g>
      );
    },
    extras: (m, x, y) => {
      const i = m.at("ice", 90);
      const k = m.lerp([i - 4, i + 16], [0, 1]);
      return k > 0 ? (
        <Alive x={x + 80} y={y - 300} k={k} hit={i + 6} seed="snow"><g opacity={k}>
          {[0, 1, 2, 3].map((j) => <path key={j} d={`M${x + 10},${y - 300 + j * 14} q${60 + 30 * j},${-10 - j * 4} ${140 + 40 * j + (m.t % 20) * 3},${4}`} fill="none" stroke="#ffffff" strokeWidth={8 - j} strokeLinecap="round" opacity={0.85 - j * 0.15} />)}
        </g></Alive>
      ) : null;
    },
  }} />
);
export default Vinson;
