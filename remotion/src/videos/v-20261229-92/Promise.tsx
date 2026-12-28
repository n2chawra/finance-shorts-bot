// Promise: "Follow it out: on the pole, it jumps between two coils that never touch."
// "follow" the yellow push runs back up the bedroom cable as the camera rises with it; "pole" cut wide to the house and
// its pole at night, the push racing back along the drop wire into the can; "jumps" cut into the can, its steel shell cut
// open: the big coil lights and blue rings leap across the dark gap to the small coil, which lights too; "touch" a red
// double arrow spans the gap, nothing joining the two.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, INK, Stage, View, motion } from "../../flat/kit";
import { Bedroom, CAB, CORE, CanWorld, LineWorld, Pulse, cam, dropPoint } from "./props";

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fo = m.at("follow", 4), pole = m.at("pole", 26), ju = m.at("jumps", 44), co = m.at("coils", 62), to = m.at("touch", 78);
  const back = m.lerp([fo, pole], [1, 0]);
  const run = m.lerp([pole, ju], [1, 0]);
  const c1 = cam(m, [{ f: 0, z: 1.04, cx: 530, cy: 800 }, { f: fo, z: 1.1, cx: CAB.x + 60, cy: 560 }], 30);
  const c2 = cam(m, [{ f: pole, z: 0.95, cx: 500, cy: 860 }, { f: pole + 1, z: 1.05, cx: 300, cy: 600 }], 18);
  const c3 = cam(m, [{ f: ju, z: 1.0, cx: 540, cy: 880 }, { f: co, z: 1.08, cx: 540, cy: 830 }], 30);
  const [dx, dy] = dropPoint(run);
  const L = CORE.x - CORE.s / 2, leg = CORE.s * 0.2, W = CORE.s;
  const ax = L + leg * 1.3, bx = L + W - leg * 1.3;
  const arr = m.lerp([to, to + 10], [0, 1]);
  return (
    <Stage p={p} bg="#1b2340">
      {f < pole ? (
        <View zoom={c1.zoom} cx={c1.cx} cy={c1.cy}>
          <Bedroom t={f} lamp={1} sw={1} amp={7}>
            <Pulse x={CAB.x} y={CAB.y0 + CAB.len * back} r={26} />
          </Bedroom>
        </View>
      ) : f < ju ? (
        <View zoom={c2.zoom} cx={c2.cx} cy={c2.cy}>
          <LineWorld t={f} lamp={1} sw={1} circuit={1} drop={0.6} hum={0.4 + 0.6 * m.lerp([ju - 6, ju], [0, 1])}>
            <Pulse x={dx} y={dy} r={26} />
          </LineWorld>
        </View>
      ) : (
        <View zoom={c3.zoom} cx={c3.cx} cy={c3.cy}>
          <Alive x={540} y={1200} hit={co}><CanWorld t={f} primary={m.lerp([ju, ju + 6], [0.3, 1])} secondary={m.lerp([co, co + 8], [0, 1])} gap={m.lerp([ju, ju + 10], [0, 1])} magnet={m.lerp([ju + 4, co], [0.1, 1])} reach={m.lerp([ju + 4, co], [0.2, 1])}>
            {arr > 0 ? (
              <g opacity={Math.min(1, arr * 2)}>
                <line x1={CORE.x - (CORE.x - ax) * arr} y1={CORE.y} x2={CORE.x + (bx - CORE.x) * arr} y2={CORE.y} stroke={INK} strokeWidth={22} strokeLinecap="round" />
                <line x1={CORE.x - (CORE.x - ax) * arr} y1={CORE.y} x2={CORE.x + (bx - CORE.x) * arr} y2={CORE.y} stroke="#e23b34" strokeWidth={12} strokeLinecap="round" />
                {[-1, 1].map((sd) => { const ex = CORE.x + sd * (sd < 0 ? CORE.x - ax : bx - CORE.x) * arr; return <path key={sd} d={`M${ex - sd * 34},${CORE.y - 30} L${ex},${CORE.y} L${ex - sd * 34},${CORE.y + 30}`} fill="none" stroke="#e23b34" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />; })}
              </g>
            ) : null}
          </CanWorld></Alive>
        </View>
      )}
      <Flash k={m.pulse(pole, 4) * 0.5 + m.pulse(ju, 4) * 0.5} />
    </Stage>
  );
};
export default Promise;
