// Gulf: "और छोटे-से कुवैत, क़तर, ओमान, बहरीन, ये चारों मिलकर भी अमेरिका से ज़्यादा!" The camera settles on the Gulf with all four
// small countries in frame, their borders tracing in on "छोटे-से"; each one lights gold on its name with a dotted leader dropping to its own passport stack, which
// builds booklet by booklet in a row along the bottom, its flag springing up (Bahrain, too small to see, gets a ring); on
// "मिलकर" the four stacks fly up on arcs one after another and land on each other as one tower, the USA's stack slides in
// beside it, shorter; on "ज़्यादा!" the tower punches up and glows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Ring } from "../../flat/life";
import { CITY, DropStack, Pill, WorldBeat, fromPpd, noPans, paramsOf, useAt } from "./props";

// key, where it is, its stack height (px: about 230 px a million people, the same scale as the USA's), its flag
const SPOTS: [string, [number, number], number, string][] = [
  ["kuwait", CITY.Kuwait!, 239, "Kuwait"], ["qatar", CITY.Doha!, 191, "Qatar"], ["oman", CITY.Muscat!, 156, "Oman"], ["bahrain", CITY.Manama!, 73, "Bahrain"],
];
const SLOT_X = [175, 395, 615, 850];
const FOOT = 1320, TOWER_X = 360, USA_X = 700, USA_H = 531;

const Over: React.FC<{ m: ReturnType<typeof motion>; labels: Record<string, string> }> = ({ m, labels }) => {
  const proj = useAt();
  const mk = m.at("milkar", 116), zy = m.at("zyada", 158);
  let base = FOOT;
  return (
    <g>
      {SPOTS.map(([key, at, h, flag], i) => {
        const q = proj(at);
        if (!q) return null;
        const t0 = m.at(key, 30 + i * 16);
        const k = m.lerp([t0, t0 + 16], [0, 1]);
        // the flight to the tower: each a few frames after the one before, on an arc, landing with a squash
        const f0 = mk + i * 6;
        const fl = m.lerp([f0, f0 + 14], [0, 1]);
        const sx = SLOT_X[i]!, sy = FOOT;
        const tx = TOWER_X, ty = base;
        base -= h;
        const x = sx + (tx - sx) * fl, y = sy + (ty - sy) * fl - 260 * Math.sin(Math.PI * fl);
        const lead = m.lerp([t0 - 2, t0 + 10], [0, 1]) * (1 - m.lerp([mk - 6, mk], [0, 1]));
        return (
          <g key={key}>
            {lead > 0 ? <line x1={q[0]} y1={q[1]} x2={q[0] + (sx - q[0]) * lead} y2={q[1] + (FOOT - h - 150 - q[1]) * lead} stroke="#ffe27a" strokeWidth={6} strokeDasharray="14 12" data-probe="skip" /> : null}
            {key === "bahrain" ? <Ring x={q[0]} y={q[1]} r={58} k={m.lerp([t0, t0 + 12], [0, 1])} out={mk - 4} color="#ffe27a" hit={t0 + 12} /> : null}
            <DropStack x={x} y={y} h={h} k={k} w={150} t={m.t} flag={fl < 0.05 ? flag : undefined} flagK={m.pop(t0 + 12, 9)} hit={fl >= 1 && m.t > zy ? zy + 2 : f0 + 14} glow={fl >= 1 ? m.lerp([zy, zy + 10], [0, 1]) : 0} />
            <Pill x={sx} y={FOOT + 62} text={labels[key] ?? ""} k={m.pop(t0 + 2, 9)} out={mk - 2} size={44} />
          </g>
        );
      })}
      {m.t >= mk + 20 ? (
        <g transform={`translate(${(1 - m.lerp([mk + 20, mk + 36], [0, 1])) * 500} 0)`}>
          <DropStack x={USA_X} y={FOOT} h={USA_H} k={1} w={150} t={m.t} tone="#24356e" edge="#d8323c" flag="United States of America" flagK={1} />
        </g>
      ) : null}
      <Pill x={USA_X} y={FOOT + 62} text={labels.usa ?? ""} k={m.pop(mk + 32, 9)} size={46} />
      {m.t >= zy ? <g transform={`translate(0 ${-30 * m.pulse(zy + 4, 8)})`}><Ring x={TOWER_X} y={FOOT - 330} r={150} ry={380} k={m.lerp([zy, zy + 14], [0, 1])} color="#ffe27a" hit={zy + 14} /></g> : null}
    </g>
  );
};

const Gulf: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const lit = (key: string, d: number) => ({ fill: "#ffcd3a", k: m.lerp([m.at(key, d), m.at(key, d) + 8], [0, 1]), trace: m.lerp([10, 30], [0, 0.6]) + m.lerp([m.at(key, d), m.at(key, d) + 16], [0, 0.4]), lift: 0.3 * m.pulse(m.at(key, d) + 6, 12) });
  return (
    <WorldBeat p={noPans(p)} keys={[[0, fromPpd([50.5, 23.5], 44)], [6, fromPpd([52.6, 26.6], 64), 30]]}
      colors={() => ({ "Saudi Arabia": { fill: "#2fb57a" }, Kuwait: lit("kuwait", 30), Qatar: lit("qatar", 41), Oman: lit("oman", 60), Bahrain: lit("bahrain", 81) })}>
      {() => <Over m={m} labels={labels} />}
    </WorldBeat>
  );
};
export default Gulf;
