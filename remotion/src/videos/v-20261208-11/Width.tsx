// "But straight across, it averages only {fact2} kilometres." Close on the middle of the sideways strip: a ruler
// swings across it, its jaws clamp both edges, the gap flashes and the width sign pops beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { ChileShape, Map, SEA, Signpost, US, US_CLOSE, US_NAME, mix, num, usePx } from "./props";

type Params = { fig?: { wid?: string } };

const Ruler: React.FC<{ sw: number; cl: number; fl: number; wid: number }> = ({ sw, cl, fl, wid }) => {
  const px = usePx();
  const w = (wid / 111.2) * px; // the average width in px (degrees of arc at 111.2 km each)
  const x = 540, y = 960;
  const ang = (1 - sw) * -70;
  const gap = w * 2.4 - (w * 2.4 - w) * cl;
  return (
    <g transform={`rotate(${ang} ${x} ${y})`} opacity={Math.min(1, sw * 2)}>
      <rect x={x - 26} y={y - 300} width={52} height={600} rx={8} fill="#f1e3bf" stroke="#3a2a1a" strokeWidth={5} />
      {Array.from({ length: 20 }).map((_, i) => <line key={i} x1={x - 26} y1={y - 290 + i * 30} x2={x - (i % 5 ? 10 : 0)} y2={y - 290 + i * 30} stroke="#3a2a1a" strokeWidth={3} />)}
      {[-1, 1].map((d) => <rect key={d} x={x - 70} y={y + (d * gap) / 2 - (d > 0 ? 0 : 18)} width={140} height={18} rx={5} fill="#d8323c" stroke="#3a2a1a" strokeWidth={4} />)}
      <rect x={x - 60} y={y - gap / 2} width={120} height={gap} fill="#fff2b0" opacity={0.55 * fl} />
    </g>
  );
};

const Width: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const bu = m.at("but", 2), st = m.at("straight", 10), ac = m.at("across", 20), av = m.at("averages", 32), on = m.at("only", 46), km = m.at("kilometres", 70);
  const f = mix(US, US_CLOSE, m.lerp([bu, ac + 10], [0, 1], (x) => 1 - Math.pow(1 - x, 3)));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(70, 0.01)}>
        <Map f={f} colors={{ [US_NAME]: { fill: "#a9c1e2", k: 1 } }}>
          <ChileShape lift={0.5 * m.pulse(av, 14)} />
          <Ruler sw={m.pop(st, 12)} cl={m.lerp([ac, ac + 10], [0, 1])} fl={m.pulse(av, 20) + 0.4 * m.lerp([av, av + 1], [0, 1])} wid={num(fig.wid)} />
        </Map>
      </View>
      <Signpost x={540} y={1360} w={480} text={`${countText(fig.wid ?? "", m.lerp([on, on + 18], [0, 1]))} KM`} size={66} k={m.pop(on)} hit={m.pulse(km, 10)} bg="#fff6dc" />
    </Stage>
  );
};
export default Width;
