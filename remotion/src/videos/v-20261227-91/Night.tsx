// Night: "It starts on a freezing night, in a pipe on your kitchen's outside wall."
// The two-story house cut open on a snowy night: "starts" snow begins; "freezing" the porch thermometer drops into the blue;
// "night" the bedroom lights go off; "pipe" the kitchen pipe in the outside wall lights blue; "wall" the camera dives in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Block, Stage, View, motion } from "../../flat/kit";
import { NIGHT, NightHouse, cam } from "./props";

const Night: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const starts = m.at("starts", 2), cold = m.at("freezing", 14), night = m.at("night", 24), pipe = m.at("pipe", 40), wall = m.at("wall", 56);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 540, cy: 900 }, { f: pipe, z: 1.3, cx: NIGHT.px + 120, cy: NIGHT.hy - 120 }], 44);
  const merc = 1 - 0.75 * m.lerp([cold, cold + 16], [0, 1]);
  return (
    <Stage p={p} bg="#18213b">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <NightHouse t={f} snow={m.lerp([starts, starts + 14], [0.1, 1])} lights={1 - 0.5 * m.lerp([night, night + 4], [0, 1]) - 0.5 * m.lerp([night + 12, night + 16], [0, 1])} pipe={m.lerp([pipe, pipe + 8], [0, 1]) * (1 + 0.6 * m.pulse(wall, 8))} />
        {/* the lights going off one floor at a time: upstairs on "night", then downstairs */}
        <rect x={150} y={560} width={840} height={290} fill="#0b1230" opacity={0.5 * m.lerp([night, night + 4], [0, 1])} />
        <rect x={380} y={880} width={610} height={285} fill="#0b1230" opacity={0.5 * m.lerp([night + 12, night + 16], [0, 1])} />
        {/* frost creeping up the kitchen pipe in the outside wall */}
        {Array.from({ length: 9 }, (_, i) => {
          const y = NIGHT.hy + 170 - i * 38;
          const on = m.lerp([pipe + i * 3, pipe + i * 3 + 6], [0, 1]);
          return <path key={i} d={`M${NIGHT.px - 22},${y} l10,-10 M${NIGHT.px + 22},${y - 14} l-10,-10`} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={on} />;
        })}
        {/* the porch thermometer on its post */}
        <Alive x={1008} y={1180} hit={cold}><g>
          <Block x={1000} y={760} w={16} h={420} fill="#6b4a2a" shadow={false} sw={4} />
          <rect x={970} y={800} width={76} height={300} rx={38} fill="#ffffff" stroke="#1d1a2b" strokeWidth={6} />
          <rect x={994} y={830 + 230 * (1 - merc)} width={28} height={230 * merc + 10} rx={14} fill={merc < 0.5 ? "#3fa9f5" : "#e23b34"} />
          <circle cx={1008} cy={1080} r={30} fill={merc < 0.5 ? "#3fa9f5" : "#e23b34"} stroke="#1d1a2b" strokeWidth={6} />
        </g></Alive>
      </View>
    </Stage>
  );
};
export default Night;
