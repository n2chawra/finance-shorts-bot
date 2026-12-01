// Since: "{fact3} में यहीं से बना इंडियन स्टैंडर्ड टाइम।" Close on Mirzapur's line: a year board drops on "यहीं", a clock tower
// rises on the line on "बना", and on "स्टैंडर्ड" the camera pulls back as clocks with the same hands pop up across India.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, Stage, View, motion } from "../../flat/kit";
import { At, Board, Clock, F, MIRZAPUR, MapWith, Meridian, lerpF } from "./props";

const SPOTS: [number, number][] = [[72.2, 22.6], [75.2, 27.6], [77.6, 12.8], [87.8, 23.2], [93.2, 26.6], [75.8, 19.5], [79.8, 30.0]];

const Since: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as { fig?: { year?: string } }).fig?.year ?? "";
  const yh = m.at("yahin", 2), bn = m.at("bana", 14), st = m.at("standard", 30);
  const f = lerpF(lerpF(F.up, F.mirza, m.lerp([0, bn + 10], [0, 1])), F.wide, m.lerp([st - 2, st + 20], [0, 1]));
  const tower = m.pop(bn, 14);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} states={{ "Uttar Pradesh": { fill: "#f5c542", lift: 0.3 } }}>
          <Meridian k={1} glow={m.pulse(st, 14)} />
          <At ll={MIRZAPUR}>{(x, y) => (
            <g>
              {tower > 0 ? (
                <g transform={`translate(${x} ${y}) scale(${Math.min(1, tower) * (1 - 0.45 * m.lerp([st, st + 20], [0, 1]))})`}>
                  <ellipse cx={0} cy={6} rx={70} ry={14} fill={INK} opacity={0.3} />
                  <Block x={-45} y={-300} w={90} h={300} fill="#d98c5f" />
                  <path d="M -60 -300 L 0 -370 L 60 -300 Z" fill="#a54b3a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                  <Clock x={0} y={-220} r={50} k={1} h={6} mi={0} ring="#ffd84a" />
                </g>
              ) : null}
              <Board x={x + 260} y={y - 260} k={m.pop(yh, 10) * (1 - m.lerp([st + 10, st + 20], [0, 1]))} value={year} bg="#ffc43d" fg="#1d1a2b" fs={92} />
            </g>
          )}</At>
          {SPOTS.map((ll, i) => <At key={i} ll={ll}>{(x, y) => <Clock x={Math.min(Math.max(x, 110), 860)} y={y} r={58} k={m.pop(st + 6 + i * 3, 10)} h={6} mi={0} />}</At>)}
        </MapWith>
      </View>
    </Stage>
  );
};
export default Since;
