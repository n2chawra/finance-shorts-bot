// Dam: "and freezes to the edge, then the next drop, into a ridge of ice."
// The edge of the roof, close: the shingle tabs, the drip edge and gutter, the house's siding and an upstairs window
// under it. "freezes" the blue drop stops at the edge, turns white and sticks; "next" another drop slides down and
// freezes on top of it; "ridge" days pass in a flicker of sun and night: the ice thickens into a hump along the edge
// and icicles grow down off the gutter, as the camera pulls back to show the whole edge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, motion } from "../../flat/kit";
import { EaveClose } from "../../flat/home/icedam";
import { NIGHT } from "../../flat/home/light";
import { Shot, cam } from "./props";

const Dam: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fr = m.at("freezes", 6), ne = m.at("next", 53), ri = m.at("ridge", 86);
  const drops = m.lerp([0, fr + 8], [0.17, 0.25]) + m.lerp([ne - 14, ne + 10], [0, 0.25]) + m.lerp([ri, ri + 24], [0, 0.5]);
  const ridge = m.lerp([fr, ne + 12], [0.05, 0.3]) + m.lerp([ri, ri + 26], [0, 0.7]);
  // days passing: the light flickers from sun to night a few times while the ridge grows
  const days = f >= ri && f < ri + 26 ? Math.pow(Math.sin(((f - ri) / 26) * Math.PI * 3), 2) : 0;
  const c = cam(m, [{ f: 0, z: 2.6, cx: 760, cy: 980 }, { f: ri - 12, z: 1.3, cx: 660, cy: 1080 }], 38);
  return (
    <Stage p={p} bg="#a9cdf0">
      <Shot c={c}>
        <EaveClose t={f} drops={drops} ridge={ridge} icicles={m.lerp([ri, ri + 26], [0.1, 1])} />
        <Alive x={860 - 40} y={700 + 0.36 * 820 - 20} hit={fr} idle={0} punch={0.3}>
          <Glow x={820} y={700 + 0.36 * 820 - 20} r={60} color="#ffffff" o={m.lerp([fr - 2, fr + 6], [0, 0.8]) * m.lerp([fr + 10, ne], [1, 0])} />
        </Alive>
        <rect x={-300} y={-300} width={1700} height={2600} fill={NIGHT} opacity={0.45 * days} />
      </Shot>
    </Stage>
  );
};
export default Dam;
