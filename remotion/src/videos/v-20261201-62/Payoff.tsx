// Payoff: "पर असम के चाय बागान अपनी घड़ी एक घंटा आगे रखते हैं, बागान टाइम।" The camera dives to Assam, which traces green on
// "असम"; on "चाय" it cuts into a tea garden in Assam: rows of tea bushes on low hills at sunrise; a garden clock on a post
// rises on "अपनी"; its hour hand jumps forward on "आगे"; a "बागान टाइम" sign stamps on "टाइम".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, INK, STROKE, Stage, Txt, View, motion, rng } from "../../flat/kit";
import { Sprout, Tuft } from "../../flat/nature";
import { Clock, F, MapWith, lerpF } from "./props";

/** One row of clipped tea bushes along a hill: a long rounded hedge with leafy bumps on top. */
const Row: React.FC<{ y: number; x0: number; x1: number; k: number; h: number; tone: string; seed: string }> = ({ y, x0, x1, k, h, tone, seed }) => {
  if (k <= 0) return null;
  const r = rng(seed), n = Math.floor((x1 - x0) / (h * 0.9));
  const w = (x1 - x0) * Math.min(1, k);
  const bumps = Array.from({ length: n }, (_, i) => ({ x: x0 + (i + 0.5) * h * 0.9, dy: r() * h * 0.12 }));
  return (
    <g>
      <rect x={x0} y={y - h * 0.15} width={w} height={h * 0.5} rx={h * 0.25} fill={INK} opacity={0.25} />
      <clipPath id={`row${seed}`}><rect x={x0 - 40} y={y - h * 1.5} width={w + 80} height={h * 2} /></clipPath>
      <g clipPath={`url(#row${seed})`}>
        {bumps.map((b, i) => <ellipse key={i} cx={b.x} cy={y - h * 0.55 + b.dy} rx={h * 0.6} ry={h * 0.5} fill={tone} stroke={INK} strokeWidth={4} />)}
        <rect x={x0} y={y - h * 0.6} width={x1 - x0} height={h * 0.6} fill={tone} />
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={INK} strokeWidth={4} />
        {bumps.map((b, i) => <path key={`l${i}`} d={`M ${b.x - h * 0.25} ${y - h * 0.6 + b.dy} q ${h * 0.12} ${-h * 0.14} ${h * 0.24} 0`} fill="none" stroke="#a6e39a" strokeWidth={5} strokeLinecap="round" />)}
      </g>
    </g>
  );
};

const Garden: React.FC<{ m: ReturnType<typeof motion>; ch: number; ap: number; ag: number; tm: number }> = ({ m, ch, ap, ag, tm }) => {
  const rows = [
    { y: 800, h: 80, tone: "#4fae5a" }, { y: 930, h: 96, tone: "#43a04f" }, { y: 1080, h: 112, tone: "#3a9446" },
    { y: 1250, h: 130, tone: "#32883e" }, { y: 1450, h: 150, tone: "#2b7c37" }, { y: 1680, h: 170, tone: "#257030" }, { y: 1940, h: 190, tone: "#1f6629" },
  ];
  const hop = m.lerp([ag, ag + 8], [0, 1]);
  const sign = m.pop(tm, 8);
  return (
    <g>
      <defs>
        <linearGradient id="v62sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7cc6f0" /><stop offset="1" stopColor="#ffe2a8" /></linearGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={1300} fill="url(#v62sky)" />
      <circle cx={860} cy={420 - 40 * m.lerp([ch, m.end], [0, 1])} r={90} fill="#ffd84a" stroke={INK} strokeWidth={STROKE} />
      <path d="M -300 760 Q 150 560 520 700 T 1380 640 L 1380 2300 L -300 2300 Z" fill="#7cc77a" stroke={INK} strokeWidth={5} />
      <path d="M -300 860 Q 300 740 700 830 T 1380 800 L 1380 2300 L -300 2300 Z" fill="#5fb565" stroke={INK} strokeWidth={5} />
      {rows.map((r, i) => <Row key={i} y={r.y} x0={-200} x1={1280} k={m.lerp([ch - 1 - i * 0.5, ch + 4], [0.35, 1])} h={r.h} tone={r.tone} seed={`r${i}`} />)}
      <Tuft x={120} y={1560} w={160} h={90} k={1} t={m.t} seed={3} />
      <Tuft x={960} y={1580} w={180} h={100} k={1} t={m.t} seed={7} />
      <Sprout x={70} y={1500} h={220} k={m.lerp([ch, ch + 20], [0, 1])} t={m.t} seed={2} />
      <Clock x={330} y={560 - 30 * m.pulse(ap, 12)} r={150 * (1 + 0.12 * m.pulse(ap, 12))} k={1} h={6 + hop} mi={0} ring="#2f9e4f" post />
      {sign > 0 ? (
        <g transform={`translate(700 330) rotate(-6) scale(${1.5 - 0.5 * Math.min(1, sign)})`} opacity={Math.min(1, sign * 2)}>
          <rect x={-210 + 7} y={-55 + 9} width={420} height={110} rx={16} fill={INK} opacity={0.38} />
          <rect x={-210} y={-55} width={420} height={110} rx={16} fill="#ffffff" stroke="#2f9e4f" strokeWidth={STROKE * 1.4} />
          <Txt x={0} y={4} size={68} fill="#1f6b36" weight={900}>बागान टाइम</Txt>
        </g>
      ) : null}
    </g>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const as = m.at("assam", 2), ch = m.at("chai", 12), ap = m.at("apni", 26), ag = m.at("aage", 44), tm = m.at("bagan", 70);
  const f = lerpF(F.wide, F.assam, m.lerp([0, as + 12], [0, 1]));
  const inGarden = m.t >= ch;
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      {inGarden ? (
        <View zoom={1.0 + 0.08 * m.lerp([ch, m.end], [0, 1]) + 0.03 * m.pulse(ag + 2, 6)} cy={900}>
          <Garden m={m} ch={ch} ap={ap} ag={ag} tm={tm} />
        </View>
      ) : (
        <View zoom={1.02 + m.wave(80, 0.012)}>
          <MapWith f={f} t={m.t} states={{ Assam: { fill: "#7fd68f", k: m.lerp([as, as + 8], [0, 1]), lift: 0.35, trace: m.lerp([as, as + 14], [0, 1]), traceColor: "#2f9e4f" } }} />
        </View>
      )}
      <Flash k={m.pulse(ch, 6)} />
    </Stage>
  );
};
export default Payoff;
