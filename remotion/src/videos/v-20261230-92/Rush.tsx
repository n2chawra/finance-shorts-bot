// Rush: "But at seven, the whole street showers at once, the tank sinks, and upstairs showers go weak first."
// The same bathroom at seven, the wall clock by the door; "street" the frosted window brightens as the houses outside
// light their bathrooms; "sinks" the strong spray thins to a sputtering trickle (the harm); "weak" a woman taps the head
// and turns the handle further, and the water stays thin.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, View, motion } from "../../flat/kit";
import { B, Bathroom, BathroomLight } from "../../flat/home/bathroom";
import { WallClock } from "../../flat/home/stakes";
import { Actor } from "../../flat/home/acting";
import { Drops, Steam } from "../../flat/home/effects";
import { ShowerJet, cam } from "./props";

const Rush: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bt = m.at("but", 2), se = m.at("seven", 14), st = m.at("street", 30), si = m.at("sinks", 56), we = m.at("weak", 80);
  const on = m.at("once", 44);
  // full force until "once", then it falters and spits, and on "sinks" it falls to a thin dribble that stays thin
  const fall = m.lerp([on, si], [0, 0.35]) + m.lerp([si - 2, si + 22], [0, 0.55]);
  const spit = (0.06 + 0.1 * m.lerp([on, si], [0, 1])) * Math.sin(f / 1.7) * Math.sin(f / 4.1) * m.lerp([on, on + 6], [0, 1]);
  const force = Math.max(0.06, 1 - fall + spit);
  const reach = m.lerp([bt, se], [0.5, 0.9]) - 0.25 * m.lerp([si, si + 14], [0, 1]) + 0.35 * m.lerp([we - 4, we + 12], [0, 1]);
  // the whole room (shower, clock, window) while the street wakes; on "weak" close on the thin spray and her hand
  const c = cam(m, [{ f: 0, z: 1.02, cx: 540, cy: 820 }, { f: we - 10, z: 1.3, cx: 340, cy: 640 }], 30);
  return (
    <Stage p={p} bg="#cfd9dc">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom t={f} shower={0} curtain={0.25} mirrorFog={0.9} tub={0.05} />
        <Steam x={300} y={760} t={f} h={300} k={0.7 * force + 0.1} />
        <Alive x={760} y={250} hit={se}><WallClock x={760} y={250} r={60} hours={6.6 + 0.4 * m.lerp([bt, se + 6], [0, 1])} /></Alive>
        <Actor x={430} y={1290} s={150} pose="reach" p={reach} t={f} dir={-1} face="worried" top="#7f5aa6" pants="#e8e2d6" hair="bun" />
        <BathroomLight night={0.45} dawn={0.9} moon={0.6} lamp={0.8} />
        <Glow x={B.win.x + B.win.w / 2} y={B.win.y + B.win.h / 2} r={160} color="#ffe2a0" o={0.85 * m.lerp([st, st + 16], [0, 1])} />
        <Glow x={B.win.x + B.win.w / 2} y={B.win.y + B.win.h * 0.7} r={70} color="#fff0c8" o={0.7 * m.lerp([st + 6, st + 20], [0, 1])} />
        <ShowerJet t={f} force={force} />
        {/* what is left: a thin, wobbling dribble straight down from the head, breaking into drops */}
        {force < 0.5 ? <g data-probe="skip" opacity={m.lerp([si - 2, si + 14], [0, 1])}>
          {[-12, 0, 12].map((dx, i) => <path key={dx} d={`M${B.head.x + dx},${B.head.y + 8} q ${4 * Math.sin(f / 3 + i)},120 ${dx * 0.6 + 6 * Math.sin(f / 4 + i)},${240 + 30 * i}`} fill="none" stroke="#bfe6ff" strokeWidth={6 - i} strokeLinecap="round" strokeDasharray="30 22" strokeDashoffset={-f * 9} />)}
          <Drops x={B.head.x} y0={B.head.y + 20} y1={B.tub.back + 40} t={f} period={14} k={1} r={9} ring={40} />
        </g> : null}
      </View>
    </Stage>
  );
};
export default Rush;
