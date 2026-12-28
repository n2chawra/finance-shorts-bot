// Lean: "Shove that bare frame sideways, like wind, and it folds over like a gate."
// The bare stud wall in the cut-open house. "Shove" a big push arrow rides the top plate and the studs start tilting;
// "wind" wind streaks pour in from the left; "frame" the rectangle racks into a slanted parallelogram, every stud
// pivoting on its nails; "folding" the camera eases close on the top corner as its nails bend and the joint flashes;
// "gate" the gauge on the bedroom wall swings into its red zone while the frame keeps swinging like a loose gate.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, FlowArrow, Stage, View, motion, Tag } from "../../flat/kit";
import { WindStreaks } from "../../flat/frame";
import { FY, Gauge, Room, WTOP, WW, WX, Wall, cam } from "./props";

const Lean: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sh = m.at("sticks", 4), wind = m.at("wind", 30), fr = m.at("frame", 18), fold = m.at("folding", 60), gate = m.at("gate", 80);
  const swing = f > gate ? 10 * Math.sin((f - gate) / 4) * Math.exp(-(f - gate) / 30) : 0;
  const rack = 30 + 30 * m.lerp([sh, sh + 14], [0, 1]) + 70 * m.lerp([fr, fold], [0, 1]) + 80 * m.lerp([fold, gate + 10], [0, 1]) + 4 * Math.sin(f / 7) + swing;
  const c = cam(m, [{ f: 0, z: 1.04, cx: 560, cy: 820 }, { f: fold - 6, z: 1.24, cx: 420, cy: 720 }], 44);
  const snap = m.pulse(fold + 6, 6);
  return (
    <Stage p={p} bg="#e8eef2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} />
        <Wall t={f} rack={rack} bend={m.lerp([fold, fold + 14], [0, 1])} />
        {/* the joint at the top corner cracking as the nails bend */}
        <Alive x={WX + 12 + rack} y={WTOP + 30} k={m.pop(fold)} hit={fold + 6}>
          <circle cx={WX + 12 + rack} cy={WTOP + 30} r={40 + 50 * snap} fill="#fff3b0" opacity={0.25 + 0.6 * snap} />
          <path d={`M${WX - 10 + rack},${WTOP + 4} l22,18 l-14,8 l26,20`} fill="none" stroke="#e23b34" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </Alive>
        {/* the shove: an arrow riding the top plate, pushing it right */}
        <g transform={`translate(${rack} 0)`}>
          <FlowArrow from={[WX + 40, WTOP + 90]} to={[WX + 380, WTOP + 90]} k={m.lerp([sh, sh + 10], [0, 1])} color="#ffffff" width={56} hit={fr} />
        </g>
        <WindStreaks x={-300} y={560} w={1100} h={620} k={0.4 * m.lerp([sh, sh + 10], [0, 1]) + 0.6 * m.lerp([wind, wind + 10], [0, 1])} t={f} seed="lean" />
        <Gauge k={rack / 190} />
        <Tag x={WX + WW / 2 - 70 + rack * 0.45} y={WTOP + 70} w={140} h={140} text="?" size={110} k={1} hit={fold} bg="#ffd23a" />
      </View>
    </Stage>
  );
};
export default Lean;
