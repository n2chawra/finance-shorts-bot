// Promise: "So how does a house of sticks ride out a storm? Not with the sticks."
// Close on the folded corner, the bare frame hanging at its worst slant and swaying; "stand" it creaks halfway back;
// "storm" the camera eases back to the whole cut-open house as the room darkens, rain lashes the bedroom window and
// lightning flashes, wind streaks shoving the frame again; "not" a big red cross is drawn over the studs, a "?" on the
// wall's empty outside face.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion } from "../../flat/kit";
import { WindStreaks } from "../../flat/frame";
import { FY, Gauge, Room, WTOP, WW, WX, Wall, cam } from "./props";

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stand = m.at("stand", 26), storm = m.at("storm", 40), not = m.at("not", 60);
  const rack = 150 + 10 * Math.sin(f / 6) - 60 * m.lerp([stand, stand + 18], [0, 1]) + 30 * m.lerp([storm, storm + 14], [0, 1]) * (1 + 0.2 * Math.sin(f / 4));
  const c = cam(m, [{ f: 0, z: 1.26, cx: 360, cy: 720 }, { f: storm - 6, z: 0.9, cx: 560, cy: 760 }, { f: not, z: 1.04, cx: 560, cy: 860 }], 34);
  const dark = m.lerp([storm - 4, storm + 10], [0, 0.6]);
  const rain = m.lerp([storm - 4, storm + 6], [0, 1]);
  const x1 = m.lerp([not, not + 7], [0, 1]), x2 = m.lerp([not + 5, not + 12], [0, 1]);
  const cx0 = WX + 90, cx1 = WX + WW - 40, cy0 = WTOP + 60, cy1 = FY - 60;
  const stroke = (ax: number, ay: number, bx: number, by: number, k: number, key: string) => k <= 0 ? null : (
    <g key={key}>
      <line x1={ax} y1={ay} x2={ax + (bx - ax) * k} y2={ay + (by - ay) * k} stroke={INK} strokeWidth={62} strokeLinecap="round" />
      <line x1={ax} y1={ay} x2={ax + (bx - ax) * k} y2={ay + (by - ay) * k} stroke="#e23b34" strokeWidth={46} strokeLinecap="round" />
    </g>
  );
  return (
    <Stage p={p} bg="#e8eef2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} dark={dark * (0.85 + 0.15 * Math.sin(f / 3))} rain={rain} />
        <Wall t={f} rack={rack} bend={1} />
        <WindStreaks x={-300} y={500} w={1500} h={800} k={0.3 + 0.7 * m.lerp([storm, storm + 8], [0, 1])} t={f} seed="storm" />
        <Gauge k={rack / 190} />
        <g transform={`translate(${rack * 0.45} 0)`}>
          {stroke(cx0, cy0, cx1, cy1, x1, "a")}
          {stroke(cx1, cy0, cx0, cy1, x2, "b")}
        </g>
        <Tag x={WX + WW / 2 - 70 + rack * 0.45} y={(WTOP + FY) / 2 - 70} w={140} h={140} text="?" size={110} k={1} hit={not + 20} bg="#ffd23a" />
      </View>
    </Stage>
  );
};
export default Promise;
