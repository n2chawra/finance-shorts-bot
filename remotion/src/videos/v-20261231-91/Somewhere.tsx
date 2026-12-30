// Somewhere: "and a slab this long has to break somewhere."
// The whole street of new walk from straight above at night under its streetlights, no lines on it: "slab" the
// camera runs along the long strip past the houses; "long" hairlines start to flicker at random all along it; "break"
// the flicker tightens; "somewhere" the camera dives onto one spot as a crack rips right across the walk, grit
// thrown up, and opens into a dark gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, View, motion } from "../../flat/kit";
import { WalkPlan } from "../../flat/home/street";
import { DEEP_NIGHT, Grade, LAMP } from "../../flat/home/light";
import { Chips, cam, lp } from "./props";

const Somewhere: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sl = m.at("slab", 15), lo = m.at("long", 31), br = m.at("break", 46), so = m.at("somewhere", 54);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 820, cy: 980 }, { f: sl, z: 1.0, cx: 560, cy: 980 }, { f: so - 4, z: 1.3, cx: 485, cy: 985 }], 22);
  const pick = lp(m, [so - 2, so + 10], [0, 1]);
  const jolt = f > so + 8 && f < so + 16 ? 4 * Math.sin(f * 2.4) : 0;
  return (
    <Stage p={p} bg="#10173a">
      <View zoom={c.zoom} cx={c.cx + jolt} cy={c.cy}>
        <Alive x={485} y={985} hit={so} idle={0}><WalkPlan t={f} joints={0} shiver={lp(m, [lo - 6, lo + 4, br, so + 6], [0, 0.8, 1, 0.15])} pick={pick} pickW={12} split={lp(m, [so + 8, so + 20], [0, 1])} /></Alive>
        <Chips x={480} y={940} t={f} t0={so} n={10} seed={4} />
        <Chips x={492} y={1030} t={f} t0={so + 5} n={8} seed={9} />
        <Grade color={DEEP_NIGHT} k={0.55} />
        {[160, 760].map((lx) => <Glow key={lx} x={lx} y={1100} r={300} color={LAMP} o={0.5} />)}
      </View>
    </Stage>
  );
};
export default Somewhere;
