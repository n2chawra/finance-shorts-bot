// Weight: "Why up there? Because each cubic foot of that water weighs {fact3} pounds,"
// "why" the camera rises the tower's leg to the tank; "cubic" its steel shell slides off on the water inside and one
// cubic foot of it lights up; "weighs" the plate on the riser shows its weight; "pounds" the water presses down into the
// riser at the bottom.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, SourceLine, Stage, View, motion } from "../../flat/kit";
import { TankCut, TankPlate } from "../../flat/home/tower";
import { cam } from "./props";

type Params = { fig?: { weight?: string } };
const Weight: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ft = m.at("foot", 40), wy = m.at("why", 2), cu = m.at("cubic", 30), wa = m.at("water", 44), we = m.at("weighs", 56), po = m.at("pounds", 76);
  const weight = (p.beat.params as Params).fig?.weight ?? "";
  const c = cam(m, [{ f: 0, z: 1.0, cx: 540, cy: 1300 }, { f: wy, z: 1.0, cx: 540, cy: 800 }, { f: we - 6, z: 1.15, cx: 540, cy: 1040 }, { f: Math.round((we + po) / 2), z: 1.3, cx: 540, cy: 1110 }, { f: po, z: 1.05, cx: 540, cy: 960 }], 30);
  return (
    <>
    <Stage p={p} bg="#7c86b8">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <TankCut t={f} open={m.lerp([cu - 4, cu + 22], [0, 1])} level={0.86 + 0.02 * Math.sin(f / 30)} cube={m.lerp([ft, ft + 12], [0, 1])} press={m.lerp([po, po + 10], [0, 1])} />
        <g data-probe="skip">
          <defs><clipPath id="v92-tank"><ellipse cx={540} cy={600} rx={406} ry={306} /></clipPath></defs>
          <g clipPath="url(#v92-tank)">
            {[0, 1, 2].map((i) => { const k = m.lerp([we + i * 6, we + i * 6 + 10], [0, 1]); const y = 634 + i * 150 + 6 * k;
              return <g key={i} opacity={k}><rect x={465} y={y} width={150} height={150} fill="#bfe9ff" opacity={0.28} stroke="#ffffff" strokeWidth={5} /><line x1={465} y1={y + 6} x2={615} y2={y + 6} stroke="#ffffff" strokeWidth={3} opacity={0.6} /></g>; })}
          </g>
        </g>
        {m.t >= we - 2 ? <Alive x={540} y={1124} hit={we}><TankPlate x={540} y={1124} text={weight} sub="ONE CUBIC FOOT OF WATER" /></Alive> : null}
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Weight;
