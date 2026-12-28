// Arabic: "Across Gibraltar, Arabic answers: Morocco to Oman, the Suez Canal and the Gulf's southern shore." Close on the
// Strait of Gibraltar, orange Spain on the north shore tracing round, Morocco plain across the narrow water; on "Arabic"
// Morocco traces in gold, its flag inside; on "Morocco" the camera eases wide and the gold sweeps east country by
// country along North Africa and Arabia, reaching Oman on its name; on "Suez" the camera pushes in over Egypt and the Gulf
// together, three ships in the canal raising gold flags as they steam south; on "Gulf's" it drifts east and on "shore" the
// tankers along the Gulf's southern shore light gold one after another. Two size changes, one drift.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ImpactRing } from "../../flat/life";
import { BLOCK_COL, Map, On, SEA, SP, block, mixF, spread, type Frame, type LL } from "./props";

const A = BLOCK_COL.arabic!;
const GIB: Frame = { center: [-5.4, 35.6], scale: 1900 };
const WIDE: Frame = { center: [24, 26], scale: 560 };
const SUEZ_GULF: Frame = { center: [42, 27], scale: 1250 };
const EAST = ["Morocco", "Mauritania", "Algeria", "Tunisia", "Libya", "Egypt", "Sudan", "Lebanon", "Syria", "Jordan", "Iraq", "Saudi Arabia", "Kuwait", "Bahrain", "Qatar", "United Arab Emirates", "Yemen", "Oman", "Comoros"];
// tankers off the Gulf's southern shore (Kuwait, Saudi coast, Bahrain, Qatar, Abu Dhabi, Dubai)
const TANKERS: LL[] = [[48.6, 28.9], [50.0, 26.9], [51.0, 25.9], [52.6, 25.0], [54.0, 25.2], [55.4, 25.9]];

const Boat: React.FC<{ x: number; y: number; t: number; flag: number; c: string; s?: number; tanker?: boolean }> = ({ x, y, t, flag, c, s = 1, tanker }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 5) * 3}) scale(${s})`}>
    <path d="M-54,0 L54,0 L40,22 L-40,22 Z" fill={tanker && flag > 0.5 ? A : "#6b4a2a"} stroke={INK} strokeWidth={4} />
    {tanker ? <rect x={14} y={-22} width={26} height={22} fill="#e9e3d4" stroke={INK} strokeWidth={3} /> : <rect x={-30} y={-18} width={40} height={18} fill="#e9e3d4" stroke={INK} strokeWidth={3} />}
    <line x1={0} y1={0} x2={0} y2={-26 - 40 * flag} stroke={INK} strokeWidth={4} />
    {flag > 0 ? <path d={`M2,${-26 - 40 * flag} l${40 + Math.sin(t / 3) * 4},10 l-${40 + Math.sin(t / 3) * 4},10z`} fill={c} stroke={INK} strokeWidth={3} /> : null}
    <path d="M-66,24 q12,7 24,0 q12,7 24,0" fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.6} transform={`translate(${-((t * 1.5) % 24)} 0)`} />
  </g>
);

const Arabic: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gi = m.at("gibraltar", 18), ab = m.at("arabic", 40), mo = m.at("morocco", 72), om = m.at("oman", 90), su = m.at("suez", 111), gu = m.at("gulfs", 141), sh = m.at("shore", 163);
  const f = mixF(mixF(GIB, WIDE, m.lerp([ab + 14, om + 8], [0, 1])), SUEZ_GULF, m.lerp([om + 10, su + 18], [0, 1]));
  const colors = {
    ...block(SP, BLOCK_COL.spanish!, m.t),
    ...block(EAST, A, m.t, spread(EAST, mo, om), false),
    Morocco: { fill: A, k: 1, paint: m.lerp([ab, ab + 12], [0, 1]), from: [-5.8, 35.6] as LL, trace: m.lerp([ab, ab + 14], [0, 1]), traceColor: "#ffffff", flag: "Morocco", lift: 0.35 * m.pulse(ab + 8, 10) },
    Spain: { fill: BLOCK_COL.spanish!, k: 1, flag: "Spain", trace: m.lerp([2, gi + 10], [0, 1]), traceColor: "#ffffff" },
    Oman: { fill: A, k: 1, paint: m.lerp([om - 4, om + 8], [0, 1]), trace: m.lerp([om, om + 12], [0, 1]), traceColor: "#ffffff", lift: 0.35 * m.pulse(om + 6, 10) },
  };
  const out = m.lerp([mo, mo + 8], [1, 0]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <Map f={f} colors={colors} political={0.14}>
          <MapLabel at={[-5.5, 36.0]} text="GIBRALTAR" size={58} hit={gi} k={out} />
          <MapLabel at={[-6.5, 32.5]} text="MOROCCO" size={60} hit={ab} k={m.lerp([ab - 2, ab + 6], [0, 1]) * out} />
          <MapLabel at={[57, 20.5]} text="OMAN" size={58} hit={om} k={m.lerp([om - 4, om + 4], [0, 1]) * (1 - m.lerp([su - 6, su], [0, 1]))} />
          <On at={[32.45, 30.9]} draw={(x, y) => m.t >= su - 8 ? (
            <g>
              {[0, 1, 2].map((i) => <Boat key={i} x={x + 6} y={y - 70 + i * 100 + m.lerp([su - 8, m.end], [0, 90])} t={m.t + i * 7} flag={m.lerp([su + i * 4, su + i * 4 + 8], [0, 1])} c={A} s={1.15} />)}
            </g>
          ) : null} />
          <MapLabel at={[30.0, 31.8]} text="SUEZ CANAL" size={50} k={m.lerp([su - 2, su + 6], [0, 1])} hit={su} />
          <MapLabel at={[50.5, 30.6]} text="THE GULF" size={54} k={m.lerp([gu - 2, gu + 6], [0, 1])} hit={sh} />
          {m.t >= sh - 14 && TANKERS.map((pt, i) => (
            <On key={i} at={pt} draw={(x, y) => (
              <g>
                <Boat x={x} y={y + (1 - Math.min(1, m.pop(sh - 14 + i * 2))) * 40} t={m.t + i * 5} flag={m.lerp([sh - 6 + i * 2, sh + i * 2], [0, 1])} c={A} s={0.85} tanker />
                <ImpactRing x={x} y={y} r={40} p={m.lerp([sh - 2 + i * 2, sh + 12 + i * 2], [0, 1])} color={A} />
              </g>
            )} />
          ))}
        </Map>
      </View>
    </Stage>
  );
};
export default Arabic;
