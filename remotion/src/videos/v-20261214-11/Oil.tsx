// "And under that water sit oil and gas, so every line moved somebody's share."
// The northern and middle Caspian, close: the water darkens to the seabed on "water"; oil rigs rise one after another
// on "oil"; gas flares light on two platforms on "gas"; a dividing line glows between two rigs on "line"; it slides
// sideways on "moved" and the rig it passes turns to the other side's colour, its flag flipping on "share".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { CaspianMap, LL, Lines, On, SEA, Slices } from "./props";
import type { Shore } from "./props";

const Rig: React.FC<{ x: number; y: number; k: number; hit?: number; flare?: number; t: number; flag: Shore; s?: number }> = ({ x, y, k, hit, flare = 0, t, flag, s = 1 }) => (
  <Alive x={x} y={y} k={k} hit={hit} idle={1} seed={`rig${x}`} shadow={110 * s}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-60} y={-40} width={120} height={26} fill="#6b6f7a" stroke={INK} strokeWidth={5} />
      {[-48, -16, 16, 48].map((lx) => <line key={lx} x1={lx} y1={-14} x2={lx * 1.1} y2={20} stroke={INK} strokeWidth={8} />)}
      <path d="M-26,-40 L0,-150 L26,-40 Z M-18,-75 L18,-75 M-10,-110 L10,-110" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-26,-40 L0,-150 L26,-40" fill="none" stroke="#e8b04a" strokeWidth={3} />
      <rect x={30} y={-90} width={10} height={50} fill={INK} />
      <rect x={-9} y={-128 + 26 * Math.abs(Math.sin(t / 9 + x))} width={18} height={22} rx={4} fill="#e8b04a" stroke={INK} strokeWidth={4} />
      {flare > 0 ? <path d={`M35,-90 q${-14 - 4 * Math.sin(t / 3)},-30 0,${-46 - 10 * Math.sin(t / 2)} q${14 + 4 * Math.sin(t / 4)},26 0,46 z`} fill="#ff8f1c" stroke="#ffd84a" strokeWidth={4} opacity={flare} /> : null}
      <rect x={-56} y={-72} width={48} height={32} fill={INK} />
      <FlagArt name={flag} x={-54} y={-70} w={44} h={28} />
      <ellipse cx={0} cy={22} rx={90} ry={12} fill="#ffffff" opacity={0.35 + 0.15 * Math.sin(t / 7)} />
    </g>
  </Alive>
);

/** a pool of oil under the water at a rig's spot: a dark glossy blob that spreads out on `k`, its sheen sliding */
const Pool: React.FC<{ x: number; y: number; k: number; t: number; r: number }> = ({ x, y, k, t, r }) => (k > 0 ? (
  <g opacity={0.85 * Math.min(1, k)}>
    <ellipse cx={x} cy={y + 30} rx={r * k * (1 + 0.03 * Math.sin(t / 11))} ry={r * 0.55 * k} fill="#1b1622" stroke="#0b0a10" strokeWidth={5} strokeDasharray="18 10" />
    <ellipse cx={x - r * 0.25 * k + 8 * Math.sin(t / 13)} cy={y + 30 - r * 0.18 * k} rx={r * 0.35 * k} ry={r * 0.12 * k} fill="#7a5fb0" opacity={0.45} />
  </g>
) : null);

const RIGS: { at: LL; flag: Shore; gas?: boolean }[] = [
  { at: [52.6, 46.0], flag: "Kazakhstan" }, { at: [48.9, 45.0], flag: "Russia", gas: true }, { at: [50.75, 44.2], flag: "Kazakhstan" },
  { at: [50.7, 40.0], flag: "Azerbaijan", gas: true }, { at: [52.5, 39.6], flag: "Turkmenistan" },
];

const Oil: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wa = m.at("water", 2), oi = m.at("oil", 14), ga = m.at("gas", 26), li = m.at("line", 40), mo = m.at("moved", 50), sh = m.at("share", 62);
  const shift = m.lerp([mo, mo + 16], [0, 0.65]);
  const flipped = m.t >= sh;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([oi - 4, oi + 16], [1.12, 1.28]) - m.lerp([mo - 2, mo + 16], [0, 0.1])} cx={m.lerp([0, m.end], [560, 520])} cy={m.lerp([oi - 4, oi + 16], [620, 520])}>
        <CaspianMap w={p.tl.width} h={p.tl.height} tint={0.6}>
          <Slices o={0.42} />
          {/* the seabed showing through: the slices deepen */}
          <Slices o={m.lerp([wa, wa + 14], [0, 0.28])} hit={wa} />
          <Lines t={m.t} k={1} width={9 + 9 * m.pulse(li + 4, 14)} shift={shift} color={m.t >= li ? "#ffe066" : "#fff6dc"} />
          {RIGS.map((r, i) => <On key={`p${i}`} at={r.at} draw={(x, y) => <Pool x={x} y={y} t={m.t} r={80} k={m.lerp([wa + i * 3, wa + 18 + i * 3], [0, 1])} />} />)}
          {RIGS.map((r, i) => (
            <On key={i} at={r.at} draw={(x, y) => (
              <Rig x={x} y={y} k={m.pop(oi + i * 4)} t={m.t} s={1.1} flare={r.gas ? m.lerp([ga + (i % 2) * 4, ga + 10 + (i % 2) * 4], [0, 1]) : 0}
                flag={i === 2 && flipped ? "Russia" : r.flag} hit={i === 2 ? sh : i === 1 ? mo : undefined} />
            )} />
          ))}
        </CaspianMap>
      </View>
    </Stage>
  );
};
export default Oil;
