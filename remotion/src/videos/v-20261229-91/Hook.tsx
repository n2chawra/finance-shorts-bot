// Hook: "American walls are hollow:"
// Frame 0: the cut-open two-story house, the living-room wall's drywall already curling off its top, a fist about to
// knock. "American" it raps twice, rings spreading; "hollow" the camera eases close onto the drywall as it peels faster,
// the dark empty gap behind it and the first studs showing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, Tag, View, motion } from "../../flat/kit";
import { FY, Gauge, Knock, WTOP, WW, WX, KnockRings, Room, Wall, cam, rapK } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const am = m.at("american", 4), hol = m.at("hollow", 20);
  const drywall = 0.58 - 0.06 * m.lerp([0, hol], [0, 1]) - 0.22 * m.lerp([hol, m.end + 6], [0, 1]);
  const raps = [am, am + 9, hol + 2];
  const knock = rapK(f, raps);
  const c = cam(m, [{ f: 0, z: 1.08, cx: 580, cy: 800 }, { f: hol - 10, z: 1.22, cx: 560, cy: 760 }], 50);
  const shake = raps.reduce((a, r) => a + 3 * m.pulse(r + 1, 3), 0);
  return (
    <Stage p={p} bg="#e8eef2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} />
        <g transform={`translate(${shake} 0)`}>
          <Wall t={f} drywall={drywall} rack={14 + 4 * Math.sin(f / 9)} />
        </g>
        <Alive x={720} y={860} hit={hol + 2}>{raps.map((r, i) => <KnockRings key={i} x={720} y={860} t={f} f0={r} />)}</Alive>
        {/* the knock echoing inside the empty gap behind the peeled top */}
        {/* the peeled strip of drywall folding toward us, its brown paper back showing, flapping as it goes */}
        {(() => {
          const yTop = FY - 700 * drywall;
          const flap = 40 + 120 * m.lerp([hol, m.end], [0, 1]) + 6 * Math.sin(f / 4);
          return (
            <g>
              <polygon points={`${WX - 8},${yTop} ${WX + WW + 8},${yTop} ${WX + WW - 30},${yTop - flap} ${WX + 30},${yTop - flap * 0.8}`} fill="#d9c9a8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <path d={`M${WX + 60},${yTop - flap * 0.4} L${WX + WW - 60},${yTop - flap * 0.45}`} stroke="#bfae8a" strokeWidth={5} />
              {m.lerp([hol, hol + 6], [0, 1]) > 0 ? Array.from({ length: 6 }, (_, i) => (
                <circle key={i} cx={WX + 80 + i * 140} cy={yTop + 20 + ((f * 3 + i * 37) % 160)} r={7} fill="#e9e1d2" opacity={0.8} />
              )) : null}
            </g>
          );
        })()}
        {raps.map((r, i) => <KnockRings key={`e${i}`} x={420} y={FY - 700 * 0.95 + 70} t={f} f0={r + 4} />)}
        <Knock x={720} y={860} k={knock} />
        <Gauge k={0.22 + 0.12 * m.lerp([0, m.end], [0, 1]) + 0.04 * Math.sin(f / 11) + shake / 60} />
        <Tag x={WX + WW / 2 - 70} y={WTOP + 70} w={140} h={140} text="?" size={110} k={1} hit={hol} bg="#ffd23a" />
      </View>
    </Stage>
  );
};
export default Hook;
