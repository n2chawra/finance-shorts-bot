// Build: "North America's is Denali, {fact2} high in Alaska. So who beats it?" North America, then the camera swings over
// to Alaska: Denali rises with its name and the Alaska Range around it, the height sign drops (params.fig), Alaska
// traces in the US flag, and a question mark pops over the summit.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring } from "../../flat/life";
import { Mountain, On, QMark } from "./props";
import { Summit } from "./summit";

const Denali: React.FC<SceneProps> = (p) => (
  <Summit p={p} c={{
    from: { center: [-125, 56], scale: 900 }, to: { center: [-151.5, 62.6], scale: 2300 }, zoomAt: "americas",
    flags: [{ name: "Alaska", flag: "United States of America", fill: "#3c3b6e", at: "alaska" }], peak: [-151.0, 63.07], label: "DENALI", labelAt: [-151.0, 61.6],
    riseAt: "denali", h: 310, climbAt: "alaska", climbFlag: true,
    under: (m) => {
      const d = m.at("denali", 30);
      const k = m.lerp([d, d + 16], [0, 1]);
      return <g>{[[-154.5, 61.9], [-148.0, 63.5], [-146.0, 63.2], [-156.5, 61.2]].map(([lo, la], i) => (
        <On key={i} at={[lo!, la!]} draw={(x, y) => <Mountain x={x} y={y + 30} h={120 + (i % 2) * 30} k={k} seed={`ar${i}`} />} />
      ))}</g>;
    },
    extras: (m, x, y) => <g><Ring x={x} y={y - 300} r={80} k={m.lerp([m.at("who", 90), m.at("who", 90) + 10], [0, 1])} hit={m.at("who", 90)} color="#ffd84a" width={9} /><QMark x={x + 20} y={y - 380} k={m.pop(m.at("beats", 110) - 2)} t={m.t} size={160} /></g>,
  }} />
);
export default Denali;
