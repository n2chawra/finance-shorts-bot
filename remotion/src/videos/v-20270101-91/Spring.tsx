// Spring: "But in spring the ice melts and the ground sinks back. Does the fence post?"
// The side yard fence in the thaw. "spring" the snow shrinks to puddles, drips off the eave; "sinks" the rails and the
// lawn settle down; "post" one post stays up, a hand taller than the others, its rail tilted.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, motion } from "../../flat/kit";
import { ThawFence } from "../../flat/home/frost";
import { Wash } from "../../flat/home/light";
import { cam, Shot } from "./props";

const Spring: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sp = m.at("spring", 6), me = m.at("melts", 25), si = m.at("sinks", 40), po = m.at("post", 80);
  const melt = m.lerp([sp - 4, me], [0, 0.4]) + m.lerp([me, si + 10], [0, 0.6]);
  const settle = m.lerp([si, si + 16], [0, 26]);
  const c = cam(m, [{ f: 0, z: 1.45, cx: 720, cy: 1120 }, { f: si - 2, z: 1.4, cx: 700, cy: 1160 }, { f: po - 6, z: 1.85, cx: 700, cy: 1060 }], 26);
  return (
    <Stage p={p} bg="#bcd6ea">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <Alive x={720} y={900} hit={po}>
          <ThawFence over={<g>
            {/* icicles on the shed's eave: dripping, then dropping into the slush on "melts" */}
            {[860, 920, 990, 1060].map((x, i) => {
              const d0 = me + i * 4, fall = Math.max(0, f - d0), y = 772 + 0.9 * fall * fall, len = 70 - 10 * i;
              const gone = y > 1180;
              return gone ? <ellipse key={i} cx={x} cy={1190} rx={22 * Math.max(0, 1 - (fall - 15) / 14)} ry={6} fill="#7fb7e2" opacity={0.8} /> : <g key={i}>
                <path d={`M${x - 10},${y} L${x + 10},${y} L${x},${y + len} Z`} fill="#e9f6ff" stroke="#1d1a2b" strokeWidth={3} />
                {f < d0 ? <ellipse cx={x} cy={y + len + 6 + ((f * 3 + i * 9) % 40)} rx={4} ry={7} fill="#3fa9f5" /> : null}
              </g>;
            })}
          </g>} t={f} melt={melt} settle={settle} rise={settle + 4} lean={m.lerp([po, po + 12], [0, 3])} drip={m.lerp([me - 2, me + 6], [0.3, 1])} />
        </Alive>
      </Shot>
      <Wash color="#fff2c8" o={0.15} from="top" />
    </Stage>
  );
};
export default Spring;
