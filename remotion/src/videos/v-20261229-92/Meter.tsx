// Meter: "That push runs down through your meter and into the panel,"
// Close at the top of the pole by its can: "push" a bright push leaves the can down the drop wire and the camera rides
// with it, holding it near the middle; "meter" it lands in the meter, which punches and its disc starts to spin; "panel"
// it slides on down the short run into the garage panel, whose bus bars light.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { LineWorld, METER, PANEL, Pulse, dropPoint } from "./props";
import { Meter as MeterPiece } from "../../flat/power";

const Meter: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pu = m.at("push", 4), me = m.at("meter", 24), pa = m.at("panel", 46);
  const run = m.lerp([pu, me], [0, 1]);
  const [dx, dy] = dropPoint(run);
  const into = m.lerp([me + 6, pa], [0, 1]);
  const ix = METER[0] + (PANEL.x + 20 - METER[0]) * into, iy = METER[1] + 60 + (PANEL.y + 40 - METER[1] - 60) * into;
  // the camera rides with the push (a lagged average of where it is, so it glides): the can, the wire, the meter, the panel
  const cl = (v: number) => Math.max(0, Math.min(1, v));
  const ease = (v: number) => v * v * (3 - 2 * v);
  const focus = (t: number): [number, number] => {
    if (t < me) { const [a, b] = dropPoint(ease(cl((t - pu) / (me - pu)))); return [a, b]; }
    const e = dropPoint(1);
    if (t < me + 6) { const u = ease(cl((t - me) / 6)); return [e[0] + (METER[0] - e[0]) * u, e[1] + (METER[1] - e[1]) * u]; }
    const u = ease(cl((t - me - 6) / (pa - me - 6)));
    return [METER[0] + (PANEL.x + 20 - METER[0]) * u, METER[1] + (PANEL.y + 40 - METER[1]) * u];
  };
  const N = 14;
  const avg = Array.from({ length: N }, (_, k) => focus(f - k)).reduce((a, b) => [a[0] + b[0] / N, a[1] + b[1] / N], [0, 0] as [number, number]);
  const z = 1.25 + 0.006 * Math.sin(f / 50);
  const cx = avg[0] + 40 + 6 * Math.sin(f / 70), cy = avg[1] + 80;
  return (
    <Stage p={p} bg="#1b2340">
      <View zoom={z} cx={cx} cy={cy}>
        <LineWorld t={f} live={1} hum={1} drop={m.lerp([pu, me], [0, 1])} meter={m.lerp([me, me + 10], [0.2, 2])} panel={m.lerp([pa, pa + 8], [0, 1])} />
        <Alive x={METER[0]} y={METER[1] + 40} hit={me} ring="#ffd23a" ringR={70}><MeterPiece x={METER[0]} y={METER[1]} r={44} t={f} spin={m.lerp([me, me + 10], [0.2, 2])} /></Alive>
        {run > 0 && run < 1 ? <Pulse x={dx} y={dy} r={28} /> : null}
        {into > 0 && into < 1 ? <Pulse x={ix} y={iy} r={28} /> : null}
      </View>
    </Stage>
  );
};
export default Meter;
