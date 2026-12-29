// Out: "shoving it up this pipe, through the wall, onto the lawn."
// The pump runs; on "shoving" water surges up the white discharge pipe, the camera riding it up the block wall; on "pipe"
// it passes the check valve, on "wall" it turns out through the rim joist; on "lawn" a cut outside: the pipe's end on the
// back of the house throws the water out onto the lawn, away from the wall, in the rain.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, INK, Stage, View, motion } from "../../flat/kit";
import { SumpCorner, SumpLight } from "../../flat/home/sump";
import { BackYard, YardLight } from "../../flat/home/yard";
import { Jet, Spray } from "../../flat/home/effects";
import { cam, flash } from "./props";

const Out: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shove = m.at("shoving", 2), pipe = m.at("pipe", 24), wall = m.at("wall", 44), lawn = m.at("lawn", 70);
  const outside = f >= lawn;
  const c = cam(m, [{ f: 0, z: 1.16, cx: 680, cy: 980 }, { f: pipe, z: 1.2, cx: 760, cy: 620 }, { f: wall, z: 1.22, cx: 760, cy: 360 }], 30);
  const o = cam(m, [{ f: lawn, z: 1.24, cx: 820, cy: 900 }, { f: lawn + 30, z: 1.16, cx: 860, cy: 980 }], 30);
  const gush = m.lerp([lawn, lawn + 8], [0.2, 1]);
  return (
    <Stage p={p} bg="#141826">
      {!outside ? (
        <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <SumpCorner t={f} rain={1} peel={1} flow={m.lerp([shove, shove + 10], [0.3, 1])} pit={{ t: f, level: 0.3, pump: 1, click: 1, float: 0.32 }} hit={shove} />
          <SumpLight night={0.75} lamp={1} open={1} />
        </View>
      ) : (
        <View zoom={o.zoom} cx={o.cx} cy={o.cy}>
          <BackYard t={f} rain={1} puddle={0.3} bare />
          {/* the discharge pipe out of the house's rim joist, down the siding, its elbow pointing onto the lawn */}
          <rect x={770} y={640} width={34} height={300} fill="#f1f1ee" stroke={INK} strokeWidth={5} />
          <path d="M787,930 Q787,962 820,962 L850,962" fill="none" stroke={INK} strokeWidth={44} />
          <path d="M787,930 Q787,962 820,962 L850,962" fill="none" stroke="#f1f1ee" strokeWidth={32} />
          <circle cx={787} cy={640} r={26} fill="#77736e" stroke={INK} strokeWidth={5} />
          <YardLight night={0.85} porch={1} window={1} />
          <Jet x={852} y={962} angle={8} reach={300 * gush} drop={110} w={28} k={gush} t={f} />
          <Spray x={1090} y={1060} angle={-90} spread={70} reach={90} k={gush * 0.8} t={f} />
        </View>
      )}
      <Flash k={0.45 * flash(f, lawn, 3)} />
    </Stage>
  );
};
export default Out;
