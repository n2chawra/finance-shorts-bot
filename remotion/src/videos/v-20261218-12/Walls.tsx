// Build: "The Pope called himself a prisoner and never left the Vatican. Nor did the next Popes. So how did a prisoner get a
// country?" Close inside Rome on the Vatican's walls: the gate swings shut, the Pope turns away, the walls trace in gold
// and rise, more Popes appear behind the gate one after another as leaves fall past, a question mark drops, and a flag
// outline flickers over the Vatican.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion, rng } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { Dome, Pope, QMark, VATICAN, useLine } from "./props";
import { INK } from "../../flat/kit";


const Rampart: React.FC<{ k: number; lit: number }> = ({ k, lit }) => {
  const L = useLine(VATICAN);
  if (!L.d || k <= 0) return null;
  return (
    <g>
      <path d={L.d} fill="none" stroke={INK} strokeWidth={46} strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} />
      <path d={L.d} fill="none" stroke={lit > 0 ? "#e8c35a" : "#c9a77a"} strokeWidth={34} strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} />
      <path d={L.d} fill="none" stroke="#fff2b0" strokeWidth={70} opacity={0.35 * lit} strokeLinejoin="round" />
    </g>
  );
};

const Leaves: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  if (k <= 0) return null;
  const r = rng("leaves");
  return (
    <g opacity={Math.min(1, k)}>
      {Array.from({ length: 14 }, (_, i) => {
        const x0 = r() * 1080, sp = 2 + r() * 2, ph = r() * 200;
        const y = ((t * sp + ph * 6) % 1500) + 100;
        const x = x0 + Math.sin((t + ph) / 14) * 40;
        return <ellipse key={i} cx={x} cy={y} rx={16} ry={8} fill={i % 2 ? "#d9822b" : "#b5482a"} stroke={INK} strokeWidth={3} transform={`rotate(${(t * 4 + i * 40) % 360} ${x} ${y})`} />;
      })}
    </g>
  );
};

/** The Vatican's walls seen side on from inside Rome: St Peter's dome behind, the wall with its battlements across
 * the frame, an iron gate whose bars drop shut on "prisoner" with the Pope standing behind them. */
const Walls: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pr = m.at("prisoner", 14), le = m.at("left", 26), va = m.at("vatican", 36), po = m.at("popes", 56), ho = m.at("how", 74), co = m.at("country", 92);
  const shut = m.lerp([pr - 2, pr + 10], [0, 1], (x) => x * x);   // the gate falls, heavy, and lands
  const land = m.pulse(pr + 10, 5);
  const rise = m.lerp([va, va + 18], [0, 1]);
  const gold = m.lerp([va, va + 10], [0, 1]);
  const pull = m.lerp([po - 4, po + 20], [0, 1]);
  const zoom = 1.22 - 0.22 * pull + m.wave(90, 0.006);
  const Y = 1300, H = 430 + 70 * rise, top = Y - H;
  const gx = 540, gw = 330;
  const flag = m.lerp([co, co + 6], [0, 1]) * (0.6 + 0.4 * Math.abs(Math.sin(m.t / 3)));
  return (
    <Stage p={p} bg="#f3dcb3" vignette={0.3}>
      <defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9cc7dc" /><stop offset="1" stopColor="#f3e2c0" /></linearGradient></defs>
      <View zoom={zoom} cx={540} cy={1060 + 60 * pull} rot={0}>
        <g transform={`translate(0 ${land * 6})`}>
          <rect x={-300} y={-300} width={1680} height={2600} fill="url(#wsky)" />
          <Dome x={540} y={top + 10} s={2.1} />
          {/* the Popes behind the bars, the first turning away on "left", the next ones stepping in one by one */}
                    {[0, 1, 2].map((i) => {
            const k = m.pop(po + i * 7);
            return <Pope key={i} x={gx - 115 + i * 115} y={Y - 30 - 20 * (1 - Math.min(1, k))} s={100} k={k} face={i === 1 ? "sad" : "neutral"} />;
          })}
          <Alive x={gx} y={Y + 10} hit={le} idle={0.6}><Pope x={gx + 10 + 20 * m.lerp([le, le + 10], [0, 1]) + 75 * pull} y={Y + 10} s={165} k={1} back={m.t >= le} face="sad" /></Alive>
          {/* the wall either side of the gate */}
          {[[-300, gx - gw / 2], [gx + gw / 2, 1380]].map(([x0, x1], j) => (
            <g key={j}>
              <rect x={x0} y={top} width={x1! - x0!} height={H} fill={gold > 0 ? "#e8cf8a" : "#d6bf92"} stroke={INK} strokeWidth={6} />
              {Array.from({ length: 9 }, (_, r) => <line key={r} x1={x0} y1={top + (r + 1) * (H / 10)} x2={x1} y2={top + (r + 1) * (H / 10)} stroke="#a8875a" strokeWidth={3} />)}
              {Array.from({ length: 12 }, (_, c) => { const x = x0! + 20 + c * 90; return x + 54 > x1! ? null : <rect key={c} x={x} y={top - 56} width={54} height={58} fill={gold > 0 ? "#e8cf8a" : "#d6bf92"} stroke={INK} strokeWidth={5} />; })}
              <rect x={x0} y={top} width={x1! - x0!} height={H} fill="#fff2b0" opacity={0.35 * m.pulse(va + 6, 14)} />
            </g>
          ))}
          {/* the gate: an arch with iron bars that drop on "prisoner" */}
          <path d={`M${gx - gw / 2},${top - 40} L${gx - gw / 2},${Y} M${gx + gw / 2},${top - 40} L${gx + gw / 2},${Y}`} stroke={INK} strokeWidth={10} />
          <path d={`M${gx - gw / 2 - 20},${top - 40} Q${gx},${top - 170} ${gx + gw / 2 + 20},${top - 40} Z`} fill="#d6bf92" stroke={INK} strokeWidth={6} />
          <defs><clipPath id="wgate"><rect x={gx - gw / 2} y={top - 40} width={gw} height={Y - top + 40} /></clipPath></defs>
          <g clipPath="url(#wgate)"><Alive x={gx} y={Y} hit={pr + 10} idle={0} punch={0.04}><g transform={`translate(0 ${-(1 - shut) * (Y - top + 40)})`}>
            {Array.from({ length: 8 }, (_, b) => <rect key={b} x={gx - gw / 2 + 14 + b * 42} y={top - 30} width={14} height={Y - top + 30} fill="#2f2f38" stroke={INK} strokeWidth={3} />)}
            {[0.3, 0.65].map((q) => <rect key={q} x={gx - gw / 2} y={top + (Y - top) * q} width={gw} height={14} fill="#2f2f38" stroke={INK} strokeWidth={3} />)}
          </g></Alive></g>
          {/* the flag the prisoner doesn't have yet: a dashed outline that flickers over the gate */}
          {flag > 0 ? (
            <g opacity={flag}>
              <line x1={gx} y1={top - 150} x2={gx} y2={top - 420} stroke={INK} strokeWidth={10} strokeDasharray="20 14" />
              <g opacity={0.55}><FlagArt name="Vatican" x={gx + 6} y={top - 420} w={210} h={140} /></g>
              <rect x={gx + 6} y={top - 420} width={210} height={140} fill="none" stroke="#ffffff" strokeWidth={10} strokeDasharray="24 14" />
            </g>
          ) : null}
          <rect x={-300} y={Y} width={1680} height={1000} fill="#cdb48a" />
          {Array.from({ length: 10 }, (_, c) => <line key={c} x1={-300 + c * 190} y1={Y} x2={-500 + c * 230} y2={2300} stroke="#b89e74" strokeWidth={4} />)}
        </g>
        <Leaves t={m.t} k={m.lerp([po, po + 10], [0, 1])} />
      </View>
      <MapLabelFree x={540} y={360} text="VATICAN" k={m.pop(va - 2)} />
      <QMark x={810} y={560} k={m.pop(ho)} t={m.t} size={240} />
    </Stage>
  );
};

const MapLabelFree: React.FC<{ x: number; y: number; text: string; k: number }> = ({ x, y, text, k }) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)} transform={`translate(${x} ${y}) scale(${Math.min(1.05, 0.7 + 0.3 * k)})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={80} fill="#ffffff" stroke="#1b1b2a" strokeWidth={14} paintOrder="stroke">{text}</text>
    </g>
  );
};
export default Walls;
