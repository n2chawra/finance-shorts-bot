// Build: "South America's Aconcagua hits {fact3}, the tallest anywhere outside Asia. So what's Asia's?" The Andes:
// Argentina traces in its flag, Aconcagua rises with its height sign (params.fig), the camera pushes in and a stamp
// slams on, lower Andes peaks rise around it, an arrow swings off toward Asia and the camera pulls back under a question mark.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Stamp } from "../../flat/life";
import { Mountain, On } from "./props";
import { Summit } from "./summit";

const ANDES: [number, number][] = [[-69.6, -28.6], [-69.9, -30.6], [-70.3, -34.6], [-70.6, -36.4], [-69.3, -26.8]];

const Aconcagua: React.FC<SceneProps> = (p) => (
  <Summit p={p} c={{
    from: { center: [-66.5, -32.6], scale: 2000 }, to: { center: [-69.6, -32.4], scale: 2900 }, zoomAt: "tallest",
    flags: [{ name: "Argentina", flag: "Argentina", fill: "#74acdf", at: "south" }], peak: [-70.01, -32.65], label: "ACONCAGUA", labelAt: [-68.4, -34.0],
    riseAt: "south", h: 340, growAt: "aconcagua",
    under: (m) => {
      const o = m.at("ridge", 50);
      return <g>{ANDES.map((a, i) => <On key={i} at={a} draw={(x, y) => <Mountain x={x} y={y + 40} h={150 + (i % 2) * 40} k={m.lerp([o + i * 2, o + i * 2 + 10], [0, 1])} seed={`an${i}`} />} />)}</g>;
    },
    extras: (m, x, y) => {
      const t = m.at("tallest", 40), a = m.at("asia", 70);
      return (
        <g>
          <Stamp x={540} y={Math.max(y - 460, 380)} text="TALLEST OUTSIDE ASIA" size={48} k={m.pop(t)} hit={a} rot={-3} />
          <FlowArrow from={[x + 120, y - 200]} to={[960, y - 520]} k={m.lerp([a - 2, a + 14], [0, 1])} width={46} />
        </g>
      );
    },
  }} />
);
export default Aconcagua;
