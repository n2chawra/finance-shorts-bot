// Step: "so in the can, it loops a big coil and makes the iron a pulsing magnet,"
// Inside the cut-open can on the pole: "can" the camera eases in on the big coil and holds; "loops" the push runs round
// and round the big coil's many turns, a bright bead with a short tail lapping down the coil; "big" the BIG COIL tag
// lands on its lead; "iron" the iron core lights blue; "pulsing" blue rings throb out of the iron; "magnet" the MAGNET tag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, Tag, View, motion } from "../../flat/kit";
import { CORE, CanWorld, cam } from "./props";

const Step: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const can = m.at("can", 4), lo = m.at("loops", 14), big = m.at("big", 26), coil = m.at("coil", 32), ir = m.at("iron", 40), pu = m.at("pulsing", 56), mg = m.at("magnet", 70);
  const c = cam(m, [{ f: 0, z: 1.08, cx: 540, cy: 830 }, { f: can - 4, z: 1.22, cx: CORE.x - 90, cy: CORE.y - 10 }], 34);
  const L = CORE.x - CORE.s / 2, leg = CORE.s * 0.2, H = CORE.s * 1.15, T = CORE.y - H / 2;
  const bx = L + leg / 2, y0 = T + leg + 20, y1 = T + H - leg - 20, rx = leg * 0.95;
  const bead = (back: number) => {
    const u = (((f - lo - back) / 46) % 1 + 1) % 1;
    const th = u * 14 * Math.PI * 2;
    return [bx + rx * Math.sin(th), y0 + u * (y1 - y0) + 8 * Math.cos(th)] as [number, number];
  };
  const run = f >= lo ? 1 : 0;
  return (
    <Stage p={p} bg="#1b2340">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <CanWorld t={f} primary={0.5 * m.lerp([lo, lo + 8], [0, 1]) + 0.5 * m.lerp([coil, coil + 8], [0, 1])} magnet={m.lerp([ir, ir + 10], [0, 1])} reach={0.3 + 0.7 * m.lerp([pu, mg + 10], [0, 1])}>
          {run ? [4, 3, 2, 1, 0].map((b) => { const [x, y] = bead(b * 1.2); return <circle key={b} cx={x} cy={y} r={14 - b * 2} fill="#fff6c0" stroke="#ffd23a" strokeWidth={4} opacity={1 - b * 0.18} />; }) : null}
          {run ? (() => { const [x, y] = bead(0); return <Glow x={x} y={y} r={60} color="#ffd23a" o={0.8} />; })() : null}
        </CanWorld>
        <Tag x={CORE.x - 420} y={CORE.y - 330} w={300} h={90} text="BIG COIL" k={m.pop(big)} hit={coil} out={pu} bg="#ffd23a" />
        <Tag x={CORE.x - 150} y={CORE.y + 330} w={300} h={90} text="MAGNET" k={m.pop(pu + 4)} hit={mg} bg="#59b8ff" />
      </View>
    </Stage>
  );
};
export default Step;
