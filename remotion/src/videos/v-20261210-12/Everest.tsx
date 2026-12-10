// Turn: "Mount Everest, on the Nepal and China border: {fact1}, the highest point on Earth." The Himalaya: Everest rises
// huge on the border, Nepal and China trace in their flags, the height sign drops and pulses as the camera pushes in,
// a climber plants a flag on the summit and a gold ring circles it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring } from "../../flat/life";
import { Summit } from "./summit";

const Everest: React.FC<SceneProps> = (p) => (
  <Summit p={p} c={{
    from: { center: [86.0, 29.0], scale: 2000 }, to: { center: [86.9, 28.3], scale: 3000 }, zoomAt: "highest",
    flags: [{ name: "Nepal", flag: "Nepal", fill: "#dc143c", at: "nepal" }, { name: "China", flag: "China", fill: "#de2910", at: "china" }],
    peak: [86.93, 27.99], label: "MOUNT EVEREST", labelAt: [86.0, 26.4], riseAt: "everest", h: 420, growAt: "border", climbAt: "climbk", climbFlag: true,
    extras: (m, x, y) => {
      const b = m.at("plume", 90);
      const k = m.lerp([b, b + 18], [0, 1]);
      return (
        <g>
          {k > 0 ? <g opacity={k}>{[0, 1, 2, 3].map((j) => <path key={j} d={`M${x + 20},${y - 410 + j * 16} q${70 * k + 30 * j},${-10 - j * 4} ${(170 + 40 * j) * k + (m.t % 20) * 3},${6}`} fill="none" stroke="#ffffff" strokeWidth={9 - j * 2} strokeLinecap="round" opacity={0.85 - j * 0.15} />)}</g> : null}
          <Ring x={x} y={y - 360} r={90} k={m.lerp([m.at("earth", 90), m.at("earth", 90) + 12], [0, 1])} hit={m.at("earth", 90)} color="#ffd84a" width={10} />
        </g>
      );
    },
  }} />
);
export default Everest;
