// Proof (payoff): "But is four enough for any map, if every country is one piece? A man colouring England's counties
// asked in {fact2}. A computer helped prove it only in {fact1}, a first in maths." The four-coloured Europe of the last
// beat shrinks onto a blackboard in a maths room; invented maps fill the board in four colours round a chalk "?"; a
// Victorian man walks in with his map of England, its counties colouring in four colours, the year he asked drops on a
// sign beside him; a room-sized computer rolls in, its lights blink and reels spin, its printout spills to the floor
// under the proof year; FIRST is stamped on the pile and a chalk tick runs across the board.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Glow, INK, STROKE, Stage, Txt, View, motion, rng } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Sign, Stamp, Alive } from "../../flat/life";
import { SourceLine } from "../../flat/kit";
import { COLS, EUROPE, EuroMap, FULL, solid } from "./props";

type Params = { fig?: { asked?: string; year?: string } };

/** An invented map: a jittered grid of cells sharing their corners, cut to a coastline; side neighbours never share a
 * colour ((i + 2j) mod 4 differs by 1 sideways and by 2 up or down). Cells fill in one after another as `k` goes 0 → 1. */
const FourMap: React.FC<{ x: number; y: number; w: number; h: number; seed: string; k: number; hit?: number; cols?: number; rows?: number; outline?: [number, number][] }> = ({
  x, y, w, h, seed, k, hit, cols = 6, rows = 5, outline,
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  if (k <= 0) return null;
  const r = rng(seed);
  const cw = w / cols, ch = h / rows;
  const V: [number, number][][] = [];
  for (let i = 0; i <= cols; i++) {
    V.push([]);
    for (let j = 0; j <= rows; j++) {
      const edge = i === 0 || j === 0 || i === cols || j === rows;
      V[i]!.push([x + i * cw + (edge ? 0 : (r() - 0.5) * cw * 0.7), y + j * ch + (edge ? 0 : (r() - 0.5) * ch * 0.7)]);
    }
  }
  // the coastline: a lumpy ellipse inside the box, or a given outline
  const coast = outline ?? Array.from({ length: 28 }, (_, a) => {
    const ang = (a / 28) * Math.PI * 2, rr = 0.82 + (r() - 0.5) * 0.26;
    return [x + w / 2 + Math.cos(ang) * w * 0.5 * rr, y + h / 2 + Math.sin(ang) * h * 0.5 * rr] as [number, number];
  });
  const cd = coast.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z";
  const n = cols * rows;
  const cells: React.ReactNode[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const idx = j * cols + ((j % 2) ? cols - 1 - i : i);
    const q = Math.max(0, Math.min(1, k * (n + 3) - idx));
    if (q <= 0) continue;
    const a = V[i]![j]!, b = V[i + 1]![j]!, c = V[i + 1]![j + 1]!, d = V[i]![j + 1]!;
    cells.push(<path key={`${i}-${j}`} d={`M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]} L${d[0]},${d[1]} Z`} fill={COLS[(i + 2 * j) % 4]} stroke="#f4f1e6" strokeWidth={3} opacity={q} />);
  }
  return (
    <Alive x={x + w / 2} y={y + h / 2} k={1} hit={hit} seed={seed} shadow={0}>
      <g>
        <defs><clipPath id={`fm${uid}`}><path d={cd} /></clipPath></defs>
        <path d={cd} fill="#f2e6c8" opacity={0.25} />
        <g clipPath={`url(#fm${uid})`}>{cells}</g>
        <path d={cd} fill="none" stroke="#f4f1e6" strokeWidth={5} strokeLinejoin="round" />
      </g>
    </Alive>
  );
};

/** England's outline, rough, as [lon, lat], drawn into a box. */
const ENGLAND: [number, number][] = [[-5.7, 50.05], [-4.2, 50.35], [-3.0, 50.68], [-1.5, 50.62], [0.0, 50.78], [1.4, 51.15], [0.9, 51.55], [1.75, 52.6], [0.3, 52.95],
  [0.15, 53.6], [-0.4, 54.45], [-1.2, 54.7], [-1.6, 55.6], [-2.05, 55.8], [-2.7, 55.15], [-3.1, 54.95], [-3.5, 54.4], [-3.0, 53.9], [-3.0, 53.4], [-2.75, 52.95],
  [-3.1, 52.4], [-2.7, 51.8], [-3.0, 51.5], [-3.6, 51.2], [-4.4, 51.1], [-5.1, 50.55]];
const englandIn = (x: number, y: number, w: number, h: number): [number, number][] =>
  ENGLAND.map(([lo, la]) => [x + ((lo + 5.9) / 7.8) * w, y + ((55.9 - la) / 5.95) * h]);

const Computer: React.FC<{ x: number; y: number; t: number; k: number; paper: number; on: boolean; hit?: number }> = ({ x, y, t, k, paper, on, hit }) => {
  if (k <= 0) return null;
  const lights: React.ReactNode[] = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) {
    const lit = on && Math.sin(t * 0.9 + r * 3.1 + c * 1.7) > 0.2;
    lights.push(<circle key={`${r}-${c}`} cx={x - 90 + c * 45} cy={y - 560 + r * 44} r={11} fill={lit ? (c % 2 ? "#ffd84a" : "#ff6b5b") : "#4b4a44"} stroke={INK} strokeWidth={2} />);
  }
  const pl = paper * 520;
  const folds = Math.floor(Math.max(0, pl - 130) / 22);
  return (
    <Alive x={x} y={y - 300} k={k} hit={hit} seed="computer" shadow={0}>
      <g>
        {on ? <Glow x={x} y={y - 450} r={220} color="#ffd84a" o={0.18 + 0.06 * Math.sin(t / 3)} /> : null}
        <Block x={x - 150} y={y - 640} w={300} h={640} fill="#c9c3b2" />
        <rect x={x - 130} y={y - 610} width={260} height={290} rx={10} fill="#2b2f33" stroke={INK} strokeWidth={STROKE} />
        {lights}
        {[-60, 60].map((dx) => (
          <g key={dx} transform={`rotate(${on ? (t * 12 * (dx > 0 ? 1 : -1)) % 360 : 0} ${x + dx} ${y - 220})`}>
            <circle cx={x + dx} cy={y - 220} r={48} fill="#3a3a3a" stroke={INK} strokeWidth={STROKE} />
            <circle cx={x + dx} cy={y - 220} r={14} fill="#d9d2bf" />
            <rect x={x + dx - 4} y={y - 266} width={8} height={30} fill="#d9d2bf" />
          </g>
        ))}
        <rect x={x - 110} y={y - 140} width={220} height={22} rx={6} fill={INK} />
        {pl > 0 ? (
          <g>
            <rect x={x - 90} y={y - 130} width={180} height={Math.min(pl, 130)} fill="#f7f4ea" stroke={INK} strokeWidth={3} />
            {Array.from({ length: Math.min(5, Math.floor(pl / 26)) }, (_, i) => (
              <line key={`l${i}`} x1={x - 70} x2={x + 50} y1={y - 115 + i * 22} y2={y - 115 + i * 22} stroke="#7c8792" strokeWidth={4} />
            ))}
            {/* the folds pile up on the floor beside it, the top one settling */}
            {Array.from({ length: folds }, (_, i) => {
              const top = i === folds - 1;
              return <rect key={i} x={x + 40 + (i % 2) * 10} y={y - 24 - i * 11 - (top ? 6 * Math.abs(Math.sin(t / 2)) : 0)} width={200} height={22} rx={3} fill={i % 2 ? "#efe9d8" : "#f7f4ea"} stroke={INK} strokeWidth={2.5} />;
            })}
          </g>
        ) : null}
      </g>
    </Alive>
  );
};

/** The camera: eased moves between keys [frame, zoom, cx, cy], each move taking `dur` frames from its key. */
const cam = (t: number, keys: [number, number, number, number][], dur = 20): [number, number, number] => {
  let cur: [number, number, number] = [keys[0]![1], keys[0]![2], keys[0]![3]];
  for (let i = 1; i < keys.length; i++) {
    const [f, z, x, y] = keys[i]!;
    if (t <= f) break;
    const q0 = Math.min(1, (t - f) / dur), q = q0 * q0 * (3 - 2 * q0);
    cur = [cur[0] + (z - cur[0]) * q, cur[1] + (x - cur[1]) * q, cur[2] + (y - cur[2]) * q];
  }
  return cur;
};

const Proof: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const fo = m.at("four", 2), ev = m.at("every", 14), ma = m.at("man", 30), en = m.at("england", 40), cu = m.at("counties", 46), as = m.at("asked", 56);
  const co = m.at("computer", 80), he = m.at("helped", 76), pr = m.at("proved", 92), on = m.at("only", 110), fi = m.at("first", 120), mt = m.at("maths", 134);
  const [zoom, cx, cy] = cam(m.t, [[0, 1.2, 540, 690], [ma - 10, 1.26, 470, 1000], [co - 10, 1.12, 560, 960], [fi - 14, 1.12, 620, 990]], 44);
  // the coloured Europe: full size at first, shrinking into the board's top-left on "four"
  const sh = m.lerp([fo, fo + 22], [0, 1]);
  const ms = 1 - 0.6 * sh, mx = 0 + 100 * sh, my = 555 - 245 * sh;
  const walk = m.lerp([ma - 4, ma + 16], [-260, 0]);
  const walking = m.t >= ma - 4 && m.t < ma + 16;
  const paper = cu;
  return (
    <Stage p={p} bg="#3d4a5c" vignette={0.36}>
      <View zoom={zoom} cx={cx} cy={cy}>
        {/* the room: a wall, a skirting board, a wooden floor */}
        <rect x={-300} y={-200} width={1700} height={1640} fill="#8a7f6c" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-300 + i * 200} y={-200} width={8} height={1640} fill="#7d7361" />)}
        <rect x={-300} y={1440} width={1700} height={700} fill="#5b4a3a" />
        {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-300} x2={1400} y1={1500 + i * 80} y2={1500 + i * 80} stroke="#4e3f31" strokeWidth={4} />)}
        <rect x={-300} y={1430} width={1700} height={22} fill="#3f3328" />
        {/* the blackboard */}
        <rect x={60} y={280} width={960} height={640} rx={14} fill="#7a5530" stroke={INK} strokeWidth={STROKE} />
        <rect x={84} y={304} width={912} height={592} rx={8} fill="#2f4a3a" />
        <rect x={70} y={918} width={940} height={20} rx={6} fill="#6a4a2a" stroke={INK} strokeWidth={3} />
        <FourMap x={560} y={330} w={410} h={290} seed="m2" k={m.lerp([ev, ev + 18], [0, 1])} hit={ev} />
        <FourMap x={570} y={650} w={400} h={220} seed="m3" k={m.lerp([ev + 8, ev + 26], [0, 1])} cols={7} rows={4} />
        <g opacity={1 - m.lerp([ma - 6, ma + 6], [0, 1])}>
          <Txt x={300} y={830} size={170} fill="#f4f7ef" weight={800} rotate={m.wave(40, 4)}>?</Txt>
        </g>
        {/* the Europe of the last beat, shrinking onto the board */}
        <g transform={`translate(${mx} ${my}) scale(${ms})`}>
          <defs><clipPath id="proofEu"><rect x={0} y={0} width={1080} height={810} rx={sh * 20} /></clipPath></defs>
          <g clipPath="url(#proofEu)">
            <EuroMap f={{ center: [15, 54], scale: 820 }} h={810} colors={solid(EUROPE, FULL)} />
          </g>
          <rect x={0} y={0} width={1080} height={810} rx={sh * 20} fill="none" stroke="#f4f1e6" strokeWidth={8 / ms} opacity={sh} />
        </g>
        {/* the man with his map of England, its counties colouring in */}
        <g opacity={m.lerp([ma - 4, ma + 4], [0, 1])} transform={`translate(${walk} ${walking ? -Math.abs(Math.sin(m.t / 2.2)) * 14 : 0})`}>
          <Char x={250} y={1560} s={300} outfit="suit" hair="side" hairColor="#5a3a22" face={m.t > as ? "grin" : m.t > en ? "smirk" : "neutral"} look={[0.6, 0.3]}
            moustache armR={[60 + 25 * m.pulse(en + 4, 10), 40]} armL={[20 + 8 * m.wave(30), 10]} blink />
          <g transform={`translate(380 ${1060 - 34 * m.pulse(en + 4, 8)}) rotate(${-6 + m.wave(50, 1.5)})`}>
            <rect x={0} y={0} width={210} height={260} rx={6} fill="#f2e6c8" stroke={INK} strokeWidth={4} />
            <rect x={8} y={8} width={194} height={244} rx={4} fill="none" stroke="#b9a27a" strokeWidth={3} />
            <FourMap x={18} y={14} w={174} h={232} seed="england" k={m.lerp([cu, cu + 22], [0, 1])} cols={4} rows={6} outline={englandIn(18, 14, 174, 232)} />
            {/* the quill colouring the counties in, its tip running down the map as they fill */}
            {m.t >= cu - 6 && m.t < cu + 40 ? (() => {
              const q = m.lerp([cu, cu + 22], [0, 1]);
              const qx = 60 + 90 * (0.5 + 0.5 * Math.sin(m.t / 1.6)), qy = 30 + 190 * q;
              return (
                <g transform={`translate(${qx} ${qy}) rotate(${-35 + Math.sin(m.t / 1.6) * 8})`} opacity={1 - m.lerp([cu + 30, cu + 40], [0, 1])}>
                  <path d="M0,0 L-6,-30 Q-40,-120 -10,-190 Q20,-120 6,-30 Z" fill="#fbf7ee" stroke={INK} strokeWidth={3} />
                  <line x1={0} y1={0} x2={-12} y2={-180} stroke={INK} strokeWidth={2.5} />
                </g>
              );
            })() : null}
            <path d={englandIn(18, 14, 174, 232).map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ") + " Z"} fill="none" stroke={INK} strokeWidth={3} opacity={m.lerp([en - 4, en + 6], [0, 1])} />
          </g>
        </g>
        <Sign x={650} y={1600} pole={200} h={140} text={fig.asked ?? ""} k={m.pop(as - 2)} hit={as} out={co - 2} color="#f4e9cf" />
        <Computer x={800} y={1580} t={m.t} on={m.t >= he} k={m.pop(co - 6)} hit={co}
          paper={m.t < on ? m.lerp([he, on], [0, 0.3]) : m.lerp([on, fi + 6], [0.3, 1])} />
        <Sign x={800} y={930} pole={110} h={150} text={fig.year ?? ""} k={m.pop(pr - 2)} hit={pr} color="#ffd84a" />
        <Stamp x={880} y={1190} text="FIRST" size={84} k={m.pop(fi)} hit={fi + 2} rot={-10} />
        <path d="M200,560 l70,70 l160,-190" fill="none" stroke="#f4f7ef" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${m.lerp([mt, mt + 12], [0, 1])} 1`} />
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Proof;
