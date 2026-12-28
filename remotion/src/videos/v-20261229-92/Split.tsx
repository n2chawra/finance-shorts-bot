// Split: "which splits it into circuits, one up the wall to your bedroom."
// Close on the panel: "splits" current fans from its bars into its cables; "circuits" each cable lights; "wall" pull back
// as one yellow run climbs the garage wall into the attic and along; "bedroom" it drops down to the bedroom's switch.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Ring, Stage, View, motion } from "../../flat/kit";
import { CIRCUIT, LineWorld, PANEL, Pulse, SWITCH, along } from "./props";

const Split: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sp = m.at("splits", 4), ci = m.at("circuits", 16), wa = m.at("wall", 36), be = m.at("bedroom", 56);
  const run = m.lerp([wa, be + 8], [0, 1]);
  const [px, py] = along(CIRCUIT, run);
  // close on the panel while it splits; from "wall" the camera rides up with the push (a lagged average), then settles wide
  const fz = (t: number): [number, number, number] => {
    const u = Math.max(0, Math.min(1, (t - wa) / (be + 8 - wa)));
    if (t < wa) return [PANEL.x + 85, PANEL.y + 120, 1.25];
    const [x, y] = along(CIRCUIT, u * u * (3 - 2 * u));
    const wide = Math.max(0, Math.min(1, (t - be) / 12));
    return [x + (640 - x) * wide, y + 80 + (900 - y - 80) * wide, 1.12 - 0.07 * wide];
  };
  const N = 14;
  const av = Array.from({ length: N }, (_, k) => fz(f - k)).reduce((a, b) => [a[0] + b[0] / N, a[1] + b[1] / N, a[2] + b[2] / N], [0, 0, 0]);
  const c = { zoom: av[2] + 0.006 * Math.sin(f / 50), cx: av[0] + 6 * Math.sin(f / 70), cy: av[1] };
  return (
    <Stage p={p} bg="#1b2340">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <LineWorld t={f} live={1} hum={1} drop={1} meter={1.5} panel={1} fan={m.lerp([sp, ci + 12], [0, 1])} circuit={run} lamp={m.lerp([be + 8, be + 12], [0, 1])} />
        <Alive x={PANEL.x + 65} y={PANEL.y + PANEL.h / 2} hit={ci} ring="#ffd23a" ringR={110}><g /></Alive>
        {run > 0 && run < 1 ? <Pulse x={px} y={py} r={28} /> : null}
        <Ring x={SWITCH[0]} y={SWITCH[1]} r={70} k={m.lerp([be, be + 10], [0, 1])} hit={be + 12} color="#ffffff" />
      </View>
    </Stage>
  );
};
export default Split;
