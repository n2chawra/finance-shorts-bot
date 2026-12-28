// Rule (beat 2, sharpen): "Maths proved four crayons fill any map, no two neighbours alike, if each country is one piece.
// France isn't." On the hook's own Atlantic picture: the four crayons stand up on "four"; on "crayons" Spain and Portugal
// colour in; a signboard with a five-blob test map drops in on "proved", its blobs fill in four colours on "fill", a red
// cross slams over the middle on "neighbours" and gives way to a chalk tick; on "piece" France flashes and its
// arc to French Guiana pulses; on "isn't" France shakes, both pieces glowing, the hook's "?" still hanging over Brazil.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Alive, ImpactRing, Stamp } from "../../flat/life";
import { Magnifier } from "../../flat/studied";
import { HOOK_END, ATLANTIC, Arc, COLS, CrayonRow, MID, Map, On, QMark, RED, SEA, mixF, solid } from "./props";

/** The test map on the sign: five blobs, the colour each gets. */
const BLOBS: { d: string; c: number }[] = [
  { d: "M-200,-70 q60,-60 130,-10 q20,60 -30,110 q-80,20 -100,-100z", c: 0 },
  { d: "M-70,-80 q70,-40 140,0 q10,70 -40,90 q-70,10 -100,-90z", c: 1 },
  { d: "M70,-80 q80,-20 130,30 q-10,80 -80,80 q-50,-30 -50,-110z", c: 2 },
  { d: "M-110,40 q60,-20 120,10 q30,50 -20,80 q-90,0 -100,-90z", c: 3 },
  { d: "M10,50 q70,-30 110,10 q10,60 -60,70 q-50,-20 -50,-80z", c: 0 },
];

const TestSign: React.FC<{ t: number; k: number; gone: number; cross: number; tick: number; fill: number; hit?: number }> = ({ t, k, gone, cross, tick, fill, hit }) => {
  if (k <= 0 || gone >= 1) return null;
  const x = 540, y = 1000;
  // drops in from above with a little overshoot, leaves by falling away below with a tilt
  const g = gone * gone;
  return (
    <Alive x={x} y={y} k={1} hit={hit} seed="testsign" shadow={0}>
      <g transform={`translate(${x} ${y + (1 - Math.min(1, k)) * -700 + g * 1100 + Math.sin(t / 20) * 4}) rotate(${Math.sin(t / 31) * 1.2 + g * 14}) scale(1.18)`}>
        <rect x={-300} y={-190} width={600} height={360} rx={22} fill="#8b5a2b" stroke={INK} strokeWidth={STROKE} />
        <rect x={-280} y={-170} width={560} height={320} rx={14} fill="#f4ead0" stroke={INK} strokeWidth={3} />
        {BLOBS.map((b, i) => {
          const q = Math.max(0, Math.min(1, fill * 5 - i));
          return <path key={i} d={b.d} fill={q > 0 ? COLS[b.c]! : "#fbf3df"} fillOpacity={q > 0 ? 0.35 + 0.65 * q : 1} stroke={INK} strokeWidth={5} />;
        })}
        {cross > 0 ? (
          <g transform={`translate(0 -40) scale(${0.5 + 0.5 * Math.min(1, cross)})`}>
            <path d="M-50,-50 L50,50 M50,-50 L-50,50" stroke={RED} strokeWidth={22} strokeLinecap="round"  />
          </g>
        ) : null}
        {tick > 0 ? <path d="M160,90 l36,40 l70,-100" fill="none" stroke="#2f8a4a" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, tick)} 1`} /> : null}
      </g>
    </Alive>
  );
};

const Rule: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fo = m.at("four", 2), cr = m.at("crayons", 10), nb = m.at("neighbours", 34), pr = m.at("proved", 4), fi = m.at("fill", 18), pc = m.at("piece", 70), is = m.at("isnt", 86), al = m.at("alike", 44), cy = m.at("country", 60);
  const f = mixF(HOOK_END, ATLANTIC, m.lerp([0, m.end], [0, 1]));
  const shake = m.t >= is && m.t < is + 14 ? Math.sin(m.t * 2.4) * 0.6 : 0;
  const colors = solid(["France"], {
    France: { trace: 1, traceColor: "#ffffff", flag: "France", lift: 0.35 * m.lerp([cy, cy + 8], [0, 1]) * (1 - m.lerp([pc + 6, pc + 14], [0, 1])) + 0.35 * m.pulse(pc + 2, 10) + 0.3 * m.pulse(is + 4, 12) },
    "French Guiana": { fill: "#2e86de", k: 1, trace: 1, traceColor: "#ffffff", lift: 0.35 * m.lerp([cy + 2, cy + 10], [0, 1]) * (1 - m.lerp([pc + 6, pc + 14], [0, 1])) + 0.35 * m.pulse(pc + 6, 10) + 0.3 * m.pulse(is + 6, 12) },
    Spain: { fill: COLS[1]!, k: 1, paint: m.lerp([cr, cr + 12], [0, 1]) },
    Portugal: { fill: COLS[2]!, k: 1, paint: m.lerp([cr + 6, cr + 18], [0, 1]) },
    Brazil: { fill: "#fbf3df", k: 1, trace: 1, traceColor: RED },
  });
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + m.wave(90, 0.01)} cx={540 + shake * 20}>
        {/* on "piece" a glass opens over French Guiana, too small to read at this size: France's second piece, big */}
        <Magnifier focus={[158, 1256]} lens={[400, 1170]} r={210} zoom={4.2} start={pc} dim={0.15} blur={3}>
        <Map f={f} colors={colors}>
          <Arc a={[-52.0, 5.3]} b={MID.France!} k={1} t={m.t} lift={0.3} color={m.t >= pc ? "#ffd84a" : "#ffffff"} />
          <MapLabel at={[2.4, 49.6]} text="FRANCE" size={60} hit={is} />
          {[MID.France!, MID["French Guiana"]!].map((at, i) => (
            <On key={i} at={at} draw={(x, y) => (
              <g>
                {m.t >= pc + 4 * i ? <ImpactRing x={x} y={y} r={80} p={m.lerp([pc + 4 * i, pc + 4 * i + 18], [0, 1])} color="#ffffff" /> : null}
                {m.t >= is + 2 * i ? <ImpactRing x={x} y={y} r={110} p={m.lerp([is + 2 * i, is + 2 * i + 18], [0, 1])} color={RED} width={10} /> : null}
              </g>
            )} />
          ))}
          <On at={[-53.2, 3.2]} draw={(x, y) => <QMark x={x + 150} y={y + 300} k={1} t={m.t} size={220} color={RED} />} />
        </Map>
        </Magnifier>
      </View>
      <CrayonRow t={m.t} n={4} y={470} active={m.t < cr ? -1 : m.t < cr + 8 ? 1 : m.t < cr + 18 ? 2 : -1} hit={fo} />
      <Stamp x={620} y={820} text="NOT ONE PIECE" size={70} k={m.lerp([is - 2, is + 6], [0, 1])} enter={is - 2} hit={is + 6} />
      <TestSign t={m.t} k={m.lerp([pr - 6, pr + 6], [0, 1])} gone={m.lerp([pc - 6, pc + 10], [0, 1])} cross={m.lerp([nb, nb + 6], [0, 1]) * (1 - m.lerp([al, al + 6], [0, 1]))} tick={m.lerp([al, al + 10], [0, 1])} fill={m.lerp([fi, fi + 18], [0, 1])} hit={nb} />
    </Stage>
  );
};
export default Rule;
