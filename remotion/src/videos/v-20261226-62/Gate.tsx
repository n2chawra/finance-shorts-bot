// Gate (the 1974 deal on the map): "{fact4} के सौदे में, दक्षिण बेरुबाड़ी का आधा हिस्सा भारत ने अपने पास रखा," India's
// official map close on Jalpaiguri and Cooch Behar with Bangladesh beyond. The deal paper with its year drops on "सौदे";
// a pin and a round marker for South Berubari pop on "बेरुबाड़ी"; on "रखा" half of the marker paints saffron under a
// "भारत" tag while the other half stays faint.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Alive } from "../../flat/life";
import { BD, F, MapStage, OnMap, Paper, SAFFRON, Tag, lerpFrame } from "./props";

type Params = { fig?: { y1?: string } };
const BERU: [number, number] = [88.72, 26.38];

const Gate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const yr = (p.beat.params as Params).fig?.y1 ?? "";
  const so = m.at("g0", 6), be = m.at("g1", 26), ad = m.at("g1b", 36), bh = m.at("g2a", 46), ra = m.at("g2", 56);
  // the camera glides from Bengal onto Berubari as the deal lands, and holds there
  const frame = lerpFrame(F.bengal, F.close, m.lerp([0, be + 10], [0.3, 1]));
  const half = m.lerp([bh - 2, bh + 12], [0, 1]);
  const split = m.lerp([ad - 2, ad + 8], [0, 1]);
  const other = m.lerp([ra, ra + 12], [0, 1]);
  const bump = m.pulse(ra + 3, 6);
  const R = 150;
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <MapStage frame={frame} t={m.t} flagK={0.2} states={{ "West Bengal": { fill: "#f6d9a8", k: 1 } }}>
          <MapPin at={BERU} k={m.pop(be, 10)} />
          {/* who is where, until Berubari's marker takes over */}
          <OnMap at={[88.55, 26.85]}>{(x, y) => <Tag x={x} y={y} k={m.pop(4, 12) * (1 - m.lerp([be - 6, be + 2], [0, 1]))} text="भारत" bg={SAFFRON} fg="#ffffff" size={52} />}</OnMap>
          <OnMap at={[89.05, 26.05]}>{(x, y) => <Tag x={x} y={y} k={m.pop(10, 12) * (1 - m.lerp([be - 6, be + 2], [0, 1]))} text="बांग्लादेश" bg={BD} fg="#ffffff" size={52} />}</OnMap>
          <OnMap at={BERU}>{(x, y) => (
            <g opacity={m.lerp([be, be + 8], [0, 1])} transform={`translate(${x} ${y + 150}) scale(${0.7 + 0.3 * m.pop(be, 12)}) translate(${-x} ${-(y + 150)})`}>
              <circle cx={x} cy={y + 150} r={R + 14} fill="#ffffff" opacity={0.4 * (1 - half)} />
              <circle cx={x} cy={y + 150} r={R} fill="#f1e6cf" stroke="#1c1a17" strokeWidth={6} />
              {/* the other half goes to Bangladesh on "रखा" */}
              <path d={`M ${x} ${y + 150 - R} A ${R} ${R} 0 0 1 ${x} ${y + 150 + R} Z`} fill={BD} opacity={0.9 * other} transform={`translate(${16 * other} 0)`} stroke="#1c1a17" strokeWidth={5} />
              <path d={`M ${x} ${y + 150 - R} A ${R} ${R} 0 0 0 ${x} ${y + 150 + R} Z`} fill={SAFFRON} opacity={0.95 * half} transform={`translate(${-16 * other - 14 * bump} 0)`} stroke="#1c1a17" strokeWidth={5} />
              {/* Berubari's villages and fields inside the marker: a place, not a disc */}
              {[[-80, -40], [-60, 50], [70, -50], [85, 40], [-15, 95]].map(([dx, dy], i) => (
                <g key={i} transform={`translate(${x + dx! + (dx! < 0 ? -16 * other : 16 * other)} ${y + 150 + dy!}) scale(${m.pop(be + 6 + i * 2, 12)})`}>
                  <rect x={-18} y={-12} width={36} height={24} fill="#f4e9cf" stroke="#1c1a17" strokeWidth={3} />
                  <path d="M -24 -12 L 0 -30 L 24 -12 Z" fill="#c4553a" stroke="#1c1a17" strokeWidth={3} />
                </g>
              ))}
              <line x1={x} y1={y + 150 - (R + 20) * split} x2={x} y2={y + 150 + (R + 20) * split} stroke="#d8323c" strokeWidth={10} strokeDasharray="22 12" opacity={1 - other} />
            </g>
          )}</OnMap>
        </MapStage>
        <OnMapTags be={be} bh={bh} ra={ra} m={m} />
        <Paper x={870} y={1240} k={m.pop(Math.min(so, 8), 10)} title="सौदा" value={yr} w={260} hit={be} />
      </View>
    </Stage>
  );
};

/** The place's name and the two halves' owners, in screen pixels near the marker. */
const OnMapTags: React.FC<{ be: number; bh: number; ra: number; m: ReturnType<typeof motion> }> = ({ be, bh, ra, m }) => (
  <>
    <Tag x={400} y={560} k={m.pop(be + 4, 10)} text="दक्षिण बेरुबाड़ी" bg="#ffffff" size={52} />
    <Alive x={230} y={1080} hit={ra + 2}><Tag x={230} y={1080} k={m.pop(bh, 10)} text="भारत" bg={SAFFRON} fg="#ffffff" size={56} /></Alive>
    <Tag x={500} y={1150} k={m.pop(ra + 2, 10)} text="बांग्लादेश" bg={BD} fg="#ffffff" size={48} />
  </>
);
export default Gate;
