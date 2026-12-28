// Push: "Now shove again, and the corners can't fold, because a nailed sheet won't stretch out of square."
// The sheathed wall, medium: "shove" wind arrows push it again and it barely moves; "corners" close on the top corner, a
// square mark lands on the sheet; "fold" a ghost of the old folded frame flickers and fails; "stretch" the diagonal brace
// lines draw taut across the sheet; "square" pull back, the slant gauge drops to zero.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { WindStreaks } from "../../flat/frame";
import { FY, Gauge, Room, WH, WTOP, WW, WX, Wall, cam } from "./props";

const Push: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nl = m.at("nailed", 46), push = m.at("push", 6), cor = m.at("corners", 22), fold = m.at("fold", 34), str = m.at("stretch", 58), sq = m.at("square", 80);
  const wob = 10 * m.pulse(push + 6, 10) + 6 * m.pulse(fold + 4, 8);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 560, cy: 900 }, { f: cor, z: 1.3, cx: 320, cy: 700 }, { f: sq - 10, z: 1.08, cx: 540, cy: 860 }], 40);
  const ghost = m.lerp([fold, fold + 6], [0, 1]) * (1 - m.lerp([fold + 18, fold + 30], [0, 1]));
  return (
    <Stage p={p} bg="#e8eef2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} />
        <Alive x={540} y={FY} hit={nl}><Wall t={f} rack={wob} sheath={1} nails={1} brace={m.lerp([str, str + 18], [0, 1])} /></Alive>
        {/* the old folded frame tries to come back as a red dashed ghost, then snaps back into the square */}
        {ghost > 0 ? (() => {
          const g = 150 * (1 - m.lerp([fold + 14, fold + 26], [0, 1], (x) => x * x));
          return (
            <g opacity={ghost}>
              <polygon points={`${WX},${FY} ${WX + WW},${FY} ${WX + WW + g},${FY - WH} ${WX + g},${FY - WH}`} fill="#e23b34" fillOpacity={0.12} stroke="#e23b34" strokeWidth={12} strokeDasharray="34 20" strokeLinejoin="round" />
            </g>
          );
        })() : null}
        <WindStreaks x={-300} y={560} w={1100} h={620} k={m.lerp([push, push + 8], [0, 1]) * (1 - 0.6 * m.lerp([sq, sq + 10], [0, 1]))} t={f} seed="push" />
        <Alive x={WX + 40} y={WTOP + 40} k={m.pop(cor)} hit={sq}>
          <path d={`M${WX + 20},${WTOP + 190} L${WX + 20},${WTOP + 20} L${WX + 190},${WTOP + 20}`} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" />
          <path d={`M${WX + 20},${WTOP + 190} L${WX + 20},${WTOP + 20} L${WX + 190},${WTOP + 20}`} fill="none" stroke="#3fd17a" strokeWidth={12} strokeLinejoin="round" />
          <rect x={WX + 20} y={WTOP + 20} width={50} height={50} fill="none" stroke="#3fd17a" strokeWidth={8} />
        </Alive>
        <Gauge k={Math.max(0.02, 0.35 * (1 - m.lerp([str, sq + 6], [0, 1])) * m.lerp([push, push + 8], [0, 1])) + wob / 200} />
      </View>
    </Stage>
  );
};
export default Push;
