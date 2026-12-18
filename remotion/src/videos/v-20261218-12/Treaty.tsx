// Build: "Then in {fact2}, Mussolini and the Pope's cardinal signed a deal: Italy keeps Rome, and the Pope gets a country of his
// own." Over Rome: Mussolini (a drawn figure in a black suit) with Italy's flag, the cardinal in red with the Papal flag,
// the treaty paper drops between them with the year and the signature scrawls on, Italy's colours glow over Rome, then a
// pen draws a border round St Peter's and the dome rises inside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { INK } from "../../flat/kit";
import { Area, Dome, Line, Map, On, PapalFlag, ROME, SEA, STPETER, TIBER, Treaty, VATICAN, mix, type Frame , CityBlocks, cityStep } from "./props";

const TIBER_BAND: [number, number][] = [[12.488, 41.96], [12.473, 41.93], [12.466, 41.915], [12.461, 41.905], [12.464, 41.897], [12.471, 41.89], [12.476, 41.885], [12.47, 41.875], [12.463, 41.86], [12.467, 41.86], [12.474, 41.875], [12.48, 41.885], [12.475, 41.89], [12.468, 41.897], [12.465, 41.905], [12.47, 41.915], [12.477, 41.93], [12.492, 41.96]];
const A: Frame = { center: [12.47, 41.902], scale: 500000 };
const B: Frame = { center: [12.4525, 41.9045], scale: 1500000 };

const TreatyBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { year?: string } }).fig ?? {};
  const mu = m.at("mussolini", 14), ca = m.at("cardinal", 30), si = m.at("signed", 44), it = m.at("italy", 62), ro = m.at("rome", 72), co = m.at("country", 100);
  const f = mix(A, B, m.lerp([co - 6, co + 18], [0, 1]));
  const paper = 1 - m.lerp([co - 8, co + 4], [0, 1]);
  return (
    <Stage p={p} bg={"#6aa5b3"} vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.01)}>
        <Map f={f} colors={{ Italy: { fill: "#4f9a5a", k: 0.9, flag: "Italy", trace: m.lerp([it, it + 20], [0, 1]) } }} marks={0}>
          <CityBlocks box={[f.center[0] - 640 / (f.scale * 0.01745), f.center[1] - 1100 / (f.scale * 0.01745 * 1.34), f.center[0] + 640 / (f.scale * 0.01745), f.center[1] + 1100 / (f.scale * 0.01745 * 1.34)]} step={cityStep(900000)} avoid={[TIBER_BAND, VATICAN]} />
          <rect x={-200} y={-200} width={1480} height={2320} fill="#4f9a5a" opacity={0.28 * m.lerp([it, it + 12], [0, 1]) * (1 - m.lerp([co - 6, co + 6], [0, 1]))} />
          <Line via={TIBER} k={1} color="#5aa7d6" width={f.scale > 400000 ? 60 : 26} />
          <Area ring={VATICAN} fill="#ffe000" k={m.lerp([co, co + 16], [0, 1])} o={0.9} sw={8} glow={m.pulse(co + 16, 16)} />
          <Line via={VATICAN} k={m.lerp([co, co + 18], [0, 1])} color="#ffffff" width={10} head />
          <On at={[12.4525, 41.9035]} draw={(x, y) => <Dome x={x} y={y + 60} s={1.5} k={m.lerp([co + 8, co + 24], [0, 1])} />} />
          <MapLabel at={[12.47, 41.936]} text="ROME" size={60} k={1 - m.lerp([co - 6, co + 6], [0, 1])} hit={ro} />
          <MapLabel at={[12.4525, 41.9095]} text="VATICAN CITY" size={60} k={m.pop(co + 14)} hit={co + 24} />
        </Map>
      </View>
      <g opacity={paper}>
        <View zoom={1 + 0.1 * m.lerp([si - 4, si + 14], [0, 1]) - 0.05 * m.lerp([it - 2, it + 14], [0, 1]) + m.wave(80, 0.006)} cx={540} cy={1000}>
          {/* the signing room in the Lateran Palace: red damask walls, two tall windows over Rome's domes, a long table */}
          <rect x={-300} y={-300} width={1680} height={2600} fill="#8e2f2c" />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-300 + i * 150} y={-300} width={12} height={1500} fill="#b5483f" opacity={0.6} />)}
          {[250, 830].map((wx) => (
            <g key={wx}>
              <rect x={wx - 130} y={230} width={260} height={480} rx={120} fill="#bfe0ee" stroke="#e0c070" strokeWidth={16} />
              <g opacity={0.9}><Dome x={wx - 20} y={650} s={0.55} /><rect x={wx + 50} y={560} width={34} height={100} fill="#e3c9a4" stroke={INK} strokeWidth={3} /></g>
              <rect x={wx - 130} y={600} width={260} height={110} fill="#d8c29b" opacity={0.7} />
              <line x1={wx} y1={230} x2={wx} y2={710} stroke="#e0c070" strokeWidth={10} />
            </g>
          ))}
          <rect x={-300} y={1300} width={1680} height={1200} fill="#5a3a26" />
          <Char x={200} y={1450} s={265} top="#222222" pants="#222222" outfit="suit" hair="bald" face={m.t > ro ? "happy" : "neutral"} blink={m.t % 80 < 4}
            armR={[-30 - 50 * m.lerp([si - 4, si + 4], [0, 1]) + 12 * Math.sin(m.t / 2) * m.lerp([si, si + 2], [0, 1]) * (1 - m.lerp([si + 14, si + 16], [0, 1])), -40]} />
          <Char x={880} y={1450} s={265} top="#b0202a" pants="#b0202a" outfit="kurta" hair="cap" hat="#b0202a" face={m.t > co - 12 ? "happy" : "neutral"} blink={(m.t + 30) % 90 < 4}
            armL={[30 + 40 * m.lerp([ca, ca + 8], [0, 1]) * (1 - m.lerp([si, si + 8], [0, 1])), -40]} />
          <PapalFlag x={60} y={1180} k={m.pop(mu)} s={1.0} t={m.t * (1 + m.pulse(it + 4, 14))} name="Italy" />
          <PapalFlag x={1020} y={1180} k={m.pop(ca)} s={1.0} t={m.t} />
          {/* the table in front of them */}
          <rect x={-40} y={1180} width={1160} height={60} rx={10} fill="#7a4a2a" stroke={INK} strokeWidth={6} />
          <rect x={-40} y={1170} width={1160} height={260} fill="#2f6b3a" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${-30 + i * 48},1430 l12,26 l12,-26`} fill="#e0c070" stroke={INK} strokeWidth={3} />)}
          <rect x={-40} y={1170} width={1160} height={22} fill="#e0c070" stroke={INK} strokeWidth={4} />
          {/* inkwell and quill on the cloth */}
          <rect x={700} y={1110} width={70} height={64} rx={10} fill="#1d2a4a" stroke={INK} strokeWidth={5} />
          <path d={`M735,1110 q30,-110 90,-150`} fill="none" stroke="#f4f1e8" strokeWidth={14} strokeLinecap="round" opacity={1 - m.lerp([si - 6, si - 2], [0, 1]) + m.lerp([si + 16, si + 22], [0, 1])} />
          <MapLabelFree x={200} y={640} text="MUSSOLINI" k={m.pop(mu)} />
          <MapLabelFree x={880} y={640} text="CARDINAL" k={m.pop(ca)} />
          <Treaty x={540} y={930 + m.wave(40, 5)} k={m.pop(si - 6)} sign={m.lerp([si, si + 16], [0, 1])} year={fig.year ?? ""} s={1.05} />
          {/* the deal's two halves land on the paper: Rome to Italy, a country to the Pope */}
          <Alive x={400} y={1140} k={m.pop(ro - 2)} hit={ro + 4} idle={0.4}>
            <rect x={300} y={1100} width={200} height={70} rx={14} fill="#2f8a45" stroke={INK} strokeWidth={5} />
            <text x={400} y={1148} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={46} fill="#ffffff">ROME</text>
          </Alive>
        </View>
      </g>
    </Stage>
  );
};

const MapLabelFree: React.FC<{ x: number; y: number; text: string; k: number }> = ({ x, y, text, k }) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)} transform={`translate(${x} ${y}) scale(${Math.min(1.05, 0.7 + 0.3 * k)})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={48} fill="#ffffff" stroke="#1b1b2a" strokeWidth={10} paintOrder="stroke">{text}</text>
    </g>
  );
};
export default TreatyBeat;
