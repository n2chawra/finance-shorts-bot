// "Tip to tip, that ribbon of Chile is {fact1} kilometres long." The same overlay; a tape clips onto the north tip
// and runs to the south tip, the strip glows, a length sign drops onto the US and counts up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Alive } from "../../flat/life";
import { ChileShape, Map, OVER_US, SEA, Signpost, US, US_NAME, mix, useSidewaysTips } from "./props";

type Params = { fig?: { len?: string } };

const Tape: React.FC<{ k: number; t: number; hook: number }> = ({ k, t, hook }) => {
  const { c, west, east } = useSidewaysTips();
  const y = c[1] + 70, x1 = west + (east - west) * k;
  return (
    <g>
      <rect x={west} y={y - 14} width={Math.max(0, x1 - west)} height={28} fill="#f2c230" stroke="#3a2a1a" strokeWidth={4} />
      {Array.from({ length: Math.floor(Math.max(0, x1 - west) / 30) }).map((_, i) => (
        <line key={i} x1={west + i * 30} y1={y - 14} x2={west + i * 30} y2={y - (i % 3 ? 2 : 8)} stroke="#3a2a1a" strokeWidth={3} />
      ))}
      <Alive x={west} y={y} k={hook} hit={hook}><rect x={west - 10} y={y - 30} width={20} height={44} fill="#9aa3ad" stroke="#3a2a1a" strokeWidth={4} /></Alive>
      <rect x={x1 - 26} y={y - 30} width={52} height={60} rx={12} fill="#d8323c" stroke="#3a2a1a" strokeWidth={4} transform={`rotate(${t * 6} ${x1} ${y})`} />
    </g>
  );
};

const Length: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const t1 = m.at("tip", 2), t2 = m.at("tip2", 12), ri = m.at("ribbon", 24), ch = m.at("chile", 34), lo = m.at("long", 80);
  const run = m.lerp([t2, lo], [0, 1]);
  const f = mix({ center: [-96.5, 38.6], scale: 1450 }, US, m.lerp([lo - 10, lo + 20], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ [US_NAME]: { fill: "#a9c1e2", k: 1, trace: 1 } }}>
          <ChileShape lift={0.6 * m.pulse(ri, 16)} />
          <Tape k={run} t={m.t} hook={m.pop(t1)} />
          <MapLabel at={[OVER_US[0] - 4, OVER_US[1] + 3.2]} text="CHILE" size={60} hit={ch} />
        </Map>
      </View>
      <Glow x={540} y={960} r={420} color="#fff2b0" o={0.25 * m.pulse(ri, 18)} />
      <Signpost x={540} y={1330} w={560} text={`${countText(fig.len ?? "", m.lerp([m.at("is", 50), m.at("kilometres", 70)], [0, 1]))} KM`} size={66} k={m.pop(m.at("is", 50))} hit={m.pulse(m.at("kilometres", 70), 10)} />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Length;
