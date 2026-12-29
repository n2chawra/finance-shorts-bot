/**
 * A kitchen as people know it (owner, 2026-12-29: frame 0 is the place, not a wall cavity): the sink under a window on
 * the outside wall, cabinets, a counter with things on it, a stove, a wall clock, a floor running toward the viewer.
 * Drawn in daylight colours for a 1080 × 1920 frame; light it with `KitchenLight` (night, a lamp, dawn) after the
 * people and the water are drawn. The cabinet wall under the counter opens with `peel` on what is behind it
 * (`SinkBay`: the stud wall, the copper supply pipe, the drain trap, the shutoff valve and its dial), every part joined
 * to the next as in a house. `kitchenGeo` names the points a beat needs.
 */
import React from "react";
import { Block, Glow, INK, Txt, rng, shade } from "../kit";
import { Rain } from "../nature";
import { COPPER, CopperRun, WATER } from "./pipe";
import { Drops, FrostCreep } from "./effects";
import { DAWN, DEEP_NIGHT, Grade, Grain, LAMP, MOON, Pool, Shaft, mix } from "./light";
import { WallPeel, peelOpen, type Rect } from "./reveal";
import { DialGauge, WallClock } from "./stakes";

export const K = {
  floor: 1290,            // where the cabinets meet the floor
  counter: 860,           // the counter's top
  win: { x: 300, y: 300, w: 480, h: 420 } as Rect,
  sink: { x: 380, w: 250 },
  faucet: { x: 672, y: 860 },      // the faucet's base on the counter; its spout ends over the sink
  spout: { x: 548, y: 742 },
  bay: { x: 0, y: 896, w: 800, h: 394 } as Rect,     // the cabinet wall that peels open
  doors: [{ x: 40, w: 240 }, { x: 290, w: 250 }, { x: 540, w: 250 }],
  pipeY: 1172,            // the copper supply run behind the cabinets
  riserX: 672,            // where it turns up to the faucet
  valve: { x: 672, y: 1084 },
  dial: { x: 756, y: 996, r: 40 },
  split: 560,             // where this pipe tears: on the clear stretch
  ice: 230,               // where the ice plug's face is, far from it
  clock: { x: 905, y: 150, r: 72 },
  lamp: { x: 540, y: 0 },
  vanish: [540, 820] as [number, number],
};
export const kitchenGeo = K;

const WALL = "#e6d9c2", CAB = "#6c8f8a", COUNTER = "#efe8dc", FLOORC = "#b98a5e", TILE = "#d6e4df";

/** A gooseneck kitchen faucet in profile, its base at (x, y): `open` 0..1 lifts the lever, `drip` drops fall from the
 * spout to `basin` (a y) on the story clock, `run` 0..1 a thin stream. */
export const Faucet: React.FC<{ x: number; y: number; s?: number; open?: number; drip?: number; run?: number; basin?: number; t?: number }> = ({ x, y, s = 1, open = 0, drip = 0, run = 0, basin, t = 0 }) => {
  const sx = x - 124 * s, sy = y - 118 * s;   // the spout's mouth
  const steel = "#c8d0d8";
  return (
    <g>
      <path d={`M${x},${y - 20 * s} L${x},${y - 150 * s} Q${x},${y - 236 * s} ${x - 62 * s},${y - 236 * s} Q${x - 124 * s},${y - 236 * s} ${x - 124 * s},${y - 150 * s} L${x - 124 * s},${sy}`} fill="none" stroke={INK} strokeWidth={38 * s} strokeLinecap="butt" />
      <path d={`M${x},${y - 20 * s} L${x},${y - 150 * s} Q${x},${y - 236 * s} ${x - 62 * s},${y - 236 * s} Q${x - 124 * s},${y - 236 * s} ${x - 124 * s},${y - 150 * s} L${x - 124 * s},${sy + 3 * s}`} fill="none" stroke={steel} strokeWidth={26 * s} />
      <path d={`M${x - 6 * s},${y - 24 * s} L${x - 6 * s},${y - 150 * s} Q${x - 6 * s},${y - 228 * s} ${x - 62 * s},${y - 229 * s}`} fill="none" stroke="#ffffff" strokeWidth={5 * s} opacity={0.8} strokeLinecap="round" />
      <rect x={sx - 19 * s} y={sy - 4 * s} width={38 * s} height={16 * s} rx={4 * s} fill={shade(steel, -0.2)} stroke={INK} strokeWidth={5 * s} />
      <rect x={x - 34 * s} y={y - 34 * s} width={68 * s} height={34 * s} rx={8 * s} fill={steel} stroke={INK} strokeWidth={6 * s} />
      {/* the lever on the side of the body */}
      <g transform={`rotate(${-8 - 34 * open} ${x + 20 * s} ${y - 62 * s})`}>
        <rect x={x + 14 * s} y={y - 74 * s} width={96 * s} height={24 * s} rx={12 * s} fill={steel} stroke={INK} strokeWidth={6 * s} />
        <rect x={x + 26 * s} y={y - 69 * s} width={66 * s} height={5 * s} rx={2.5 * s} fill="#ffffff" opacity={0.8} />
      </g>
      <circle cx={x + 20 * s} cy={y - 62 * s} r={15 * s} fill={shade(steel, -0.15)} stroke={INK} strokeWidth={6 * s} />
      {run > 0 && basin !== undefined ? <rect x={sx - 5 * s * run} y={sy + 10 * s} width={10 * s * run} height={basin - sy - 10 * s} fill={WATER} opacity={0.85} /> : null}
      {drip > 0 && basin !== undefined ? <Drops x={sx} y0={sy + 30 * s} y1={basin} t={t} period={Math.round(34 - 10 * drip)} r={9 * s} ring={50 * s} /> : null}
    </g>
  );
};

/** The view through the kitchen window: a winter night (or dawn) with snow, a neighbour's roof and a bare tree. */
const Outside: React.FC<{ r: Rect; t: number; dawn: number; snow: number }> = ({ r, t, dawn, snow }) => (
  <g>
    <defs><linearGradient id="hk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix("#0c1440", "#6f86c9", dawn)} /><stop offset="1" stopColor={mix("#33407f", "#ffc9a8", dawn)} /></linearGradient></defs>
    <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="url(#hk-sky)" />
    <circle cx={r.x + r.w * 0.78} cy={r.y + r.h * 0.2} r={34} fill="#f3f1dc" opacity={1 - dawn * 0.7} />
    <Glow x={r.x + r.w * 0.78} y={r.y + r.h * 0.2} r={120} color="#cdd9ff" o={0.5 * (1 - dawn)} />
    {/* the neighbour's house and a bare tree, snow on both */}
    <path d={`M${r.x + 20},${r.y + r.h} L${r.x + 20},${r.y + r.h * 0.66} L${r.x + 150},${r.y + r.h * 0.44} L${r.x + 280},${r.y + r.h * 0.66} L${r.x + 280},${r.y + r.h} Z`} fill={mix("#1b2350", "#5a5f86", dawn)} />
    <path d={`M${r.x + 6},${r.y + r.h * 0.68} L${r.x + 150},${r.y + r.h * 0.43} L${r.x + 294},${r.y + r.h * 0.68} L${r.x + 276},${r.y + r.h * 0.7} L${r.x + 150},${r.y + r.h * 0.49} L${r.x + 24},${r.y + r.h * 0.7} Z`} fill="#e9f0ff" />
    <rect x={r.x + 110} y={r.y + r.h * 0.74} width={50} height={56} fill="#ffcf7a" opacity={0.9 * (1 - dawn * 0.6)} />
    <path d={`M${r.x + 380},${r.y + r.h} L${r.x + 384},${r.y + r.h * 0.5} M${r.x + 384},${r.y + r.h * 0.62} l-50,-60 M${r.x + 384},${r.y + r.h * 0.56} l46,-70 M${r.x + 354},${r.y + r.h * 0.52} l-22,-40 M${r.x + 412},${r.y + r.h * 0.46} l30,-26`} stroke="#141a3c" strokeWidth={9} strokeLinecap="round" fill="none" />
    <path d={`M${r.x},${r.y + r.h} L${r.x},${r.y + r.h * 0.9} Q${r.x + r.w * 0.5},${r.y + r.h * 0.84} ${r.x + r.w},${r.y + r.h * 0.92} L${r.x + r.w},${r.y + r.h} Z`} fill="#dfe8fb" />
    <Rain x={r.x} y={r.y} w={r.w} h={r.h} t={t} k={snow} snow seed={7} />
  </g>
);

/** One base-cabinet door (a framed panel with a bar handle). */
const Door: React.FC<{ x: number; y: number; w: number; h: number; handle?: "l" | "r" }> = ({ x, y, w, h, handle = "r" }) => (
  <g>
    <Block x={x} y={y} w={w} h={h} fill={CAB} r={6} sw={5} depth={0.1} />
    <rect x={x + 22} y={y + 22} width={w - 44} height={h - 44} rx={4} fill="none" stroke={shade(CAB, -0.28)} strokeWidth={5} />
    <rect x={x + 26} y={y + 26} width={w - 52} height={8} fill={shade(CAB, 0.2)} opacity={0.6} />
    <rect x={handle === "r" ? x + w - 46 : x + 30} y={y + 40} width={14} height={70} rx={7} fill="#d7dbe0" stroke={INK} strokeWidth={4} />
  </g>
);

/**
 * What is behind the kitchen's cabinet wall, in the kitchen's own coordinates (it lines up with the room): the stud
 * wall with its insulation, the copper supply run coming in from the cold corner (`run`: CopperRun's ice, rime, press,
 * bulge, split…), turning up to the faucet through a shutoff valve (`valve` 0 open, 1 shut) with a dial on its tee
 * (`dial` 0..1 needle, `dialText` the figure on its face from params.fig, `dialHot` reddens it), the sink's bowl and
 * drain trap, bottles on the cabinet floor. `cold` 0..1 blues the cold end and frosts the studs.
 */
export const SinkBay: React.FC<{
  t: number; cold?: number; valve?: number; dial?: number; dialText?: string; dialHot?: number; dialShake?: number; cut?: number;
  run?: Partial<React.ComponentProps<typeof CopperRun>>; bottles?: number;
}> = ({ t, cold = 0.6, valve = 0, dial = 0.15, dialText, dialHot = 0, dialShake = 0, cut = 1, run = {}, bottles = 0 }) => {
  const b = K.bay, py = K.pipeY, rx = K.riserX, pr = 34;
  const R = rng("sinkbay");
  return (
    <g>
      <defs>
        <linearGradient id="hk-cold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9fd2ff" stopOpacity="0.75" /><stop offset="0.55" stopColor="#9fd2ff" stopOpacity="0" /></linearGradient>
        <clipPath id="hk-bay"><rect x={b.x} y={b.y} width={b.w} height={b.h} /></clipPath>
      </defs>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="#39324a" />
      {/* pink batts between the studs, their paper face creased */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={b.x + 34 + i * 198} y={b.y} width={164} height={b.h - 52} fill="#eaa3b8" />
          {[0, 1, 2, 3].map((j) => <path key={j} d={`M${b.x + 34 + i * 198},${b.y + 40 + j * 84} q41,${18 + 6 * R()} 82,0 t82,0`} fill="none" stroke="#c9778f" strokeWidth={5} opacity={0.8} />)}
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <Block x={b.x + i * 198} y={b.y} w={34} h={b.h - 52} fill="#d9b47c" sw={5} depth={0.3} />
          <path d={`M${b.x + i * 198 + 10},${b.y + 20} q6,${120} 0,${b.h - 90}`} fill="none" stroke="#b98d52" strokeWidth={3} opacity={0.7} />
        </g>
      ))}
      <Block x={b.x - 10} y={b.y + b.h - 52} w={b.w + 20} h={52} fill="#cfa66b" sw={5} shadow="bottom" />
      <rect x={b.x} y={b.y} width={b.w * 0.6} height={b.h} fill="url(#hk-cold)" opacity={cold} />
      <FrostCreep x={b.x} y={b.y} w={b.w * 0.42} h={b.h - 52} k={cold * 0.9} from="left" seed="bayfrost" n={30} size={54} clip="url(#hk-bay)" />
      {/* the sink's bowl hanging from the counter, its tailpiece and trap, the trap arm into the wall */}
      <path d={`M${K.sink.x + 6},${b.y} L${K.sink.x + K.sink.w - 6},${b.y} L${K.sink.x + K.sink.w - 26},${b.y + 104} Q${K.sink.x + K.sink.w / 2},${b.y + 124} ${K.sink.x + 26},${b.y + 104} Z`} fill="#b9c2cc" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${K.sink.x + 30},${b.y + 20} L${K.sink.x + 44},${b.y + 92}`} stroke="#ffffff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
      <path d={`M${K.sink.x + 125},${b.y + 112} L${K.sink.x + 125},${b.y + 178} Q${K.sink.x + 125},${b.y + 222} ${K.sink.x + 82},${b.y + 222} Q${K.sink.x + 40},${b.y + 222} ${K.sink.x + 40},${b.y + 182} L${K.sink.x - 30},${b.y + 182}`} fill="none" stroke={INK} strokeWidth={44} strokeLinejoin="round" />
      <path d={`M${K.sink.x + 125},${b.y + 110} L${K.sink.x + 125},${b.y + 178} Q${K.sink.x + 125},${b.y + 222} ${K.sink.x + 82},${b.y + 222} Q${K.sink.x + 40},${b.y + 222} ${K.sink.x + 40},${b.y + 182} L${K.sink.x - 24},${b.y + 182}`} fill="none" stroke="#f1f1ee" strokeWidth={32} strokeLinejoin="round" />
      <rect x={K.sink.x + 103} y={b.y + 138} width={44} height={18} rx={5} fill="#dcdcd6" stroke={INK} strokeWidth={4} />
      <circle cx={K.sink.x - 30} cy={b.y + 182} r={34} fill="#dcdcd6" stroke={INK} strokeWidth={5} />
      {/* the copper: the level run from the cold corner, the elbow, the riser up through the counter to the faucet */}
      <rect x={rx - pr} y={b.y - 10} width={pr * 2} height={py - b.y + 10} fill={COPPER} stroke={INK} strokeWidth={5} />
      <rect x={rx - pr * 0.55} y={b.y - 10} width={pr * 1.1} height={py - b.y} fill={WATER} opacity={0.75 * cut} />
      <rect x={rx - pr + 5} y={b.y} width={6} height={py - b.y - 30} fill="#ffe3c4" opacity={0.7} />
      <CopperRun x0={b.x - 60} x1={rx - 8} y={py} r={pr} t={t} cut={cut} ice={K.ice} rime={K.ice + 60} bulgeAt={K.split} couplings={[350]} {...run} />
      <path d={`M${rx - pr - 12},${py - pr - 6} L${rx + pr + 6},${py - pr - 6} L${rx + pr + 6},${py + pr + 6} L${rx - pr - 12},${py + pr + 6} Z`} fill={shade(COPPER, -0.12)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={rx - pr - 6} y={py - pr - 30} width={pr * 2 + 12} height={30} fill={shade(COPPER, -0.12)} stroke={INK} strokeWidth={5} />
      {/* the shutoff valve on the riser, and the tee below it that carries the dial */}
      <rect x={rx - pr - 8} y={K.valve.y - 26} width={pr * 2 + 16} height={52} rx={8} fill="#c9a24a" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${90 * valve} ${rx} ${K.valve.y})`}>
        <ellipse cx={rx} cy={K.valve.y} rx={54} ry={17} fill="#e0352b" stroke={INK} strokeWidth={5} />
        <ellipse cx={rx - 10} cy={K.valve.y - 5} rx={30} ry={5} fill="#ff8a7f" opacity={0.8} />
      </g>
      <circle cx={rx} cy={K.valve.y} r={9} fill="#e8e8e8" stroke={INK} strokeWidth={4} />
      <rect x={rx - pr - 6} y={K.dial.y - 20} width={pr * 2 + 12} height={40} rx={6} fill="#c9a24a" stroke={INK} strokeWidth={5} />
      <rect x={rx + pr} y={K.dial.y - 9} width={K.dial.x - rx - pr - K.dial.r + 8} height={18} fill="#c9a24a" stroke={INK} strokeWidth={4} />
      <g transform={`translate(${dialShake * 3 * Math.sin(t * 2.7)} ${dialShake * 2 * Math.cos(t * 3.1)})`}>
        <DialGauge x={K.dial.x} y={K.dial.y} r={K.dial.r} k={dial} text={dialText} hot={dialHot} stem={false} />
      </g>
      {/* what lives under a sink */}
      {bottles > 0 ? (
        <g>
          <g transform={`translate(${98} ${b.y + b.h - 52})`}>
            <rect x={-30} y={-112} width={60} height={112} rx={10} fill="#f2c230" stroke={INK} strokeWidth={5} />
            <rect x={-12} y={-140} width={24} height={30} fill="#e0352b" stroke={INK} strokeWidth={5} />
            <rect x={-22} y={-84} width={44} height={40} rx={4} fill="#ffffff" opacity={0.85} />
          </g>
          <g transform={`translate(${258} ${b.y + b.h - 52})`}>
            <path d="M-26,0 L-26,-84 Q-26,-104 -10,-108 L-10,-132 L18,-132 L18,-108 Q30,-104 30,-84 L30,0 Z" fill="#4fb6e8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M-10,-132 L-34,-140 L-34,-152 L22,-152 L22,-132 Z" fill="#f4f6fa" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          </g>
          <ellipse cx={580} cy={b.y + b.h - 62} rx={48} ry={14} fill="#e9a23b" stroke={INK} strokeWidth={5} />
          <rect x={540} y={b.y + b.h - 110} width={80} height={48} rx={8} fill="#f6d04d" stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
    </g>
  );
};

export type KitchenProps = {
  t: number;
  /** 0 night … 1 first light, for the view through the window */
  dawn?: number; snow?: number;
  /** frost climbing the window pane from the sill, 0..1 */
  frost?: number;
  /** the cabinet wall peeling off the stud wall behind it, 0..1 (see `kitchenOpen` for the Grade's hole) */
  peel?: number;
  /** the two doors under the sink swung open (blown open by the water), 0..1 */
  doors?: number;
  faucet?: { open?: number; drip?: number; run?: number };
  hours?: number;
  bay?: React.ComponentProps<typeof SinkBay>;
  /** what replaces the stud wall behind the peel (default `SinkBay`) */
  behind?: React.ReactNode;
  /** leave out the things on the counter (a close shot that draws its own) */
  bare?: boolean;
};

/** The outline of the opened cabinet wall (a `Grade` hole), for a kitchen peeled to `k`. */
export const kitchenOpen = (k: number): string => peelOpen(K.bay, k);

export const Kitchen: React.FC<KitchenProps> = ({ t, dawn = 0, snow = 1, frost = 0, peel = 0, doors = 0, faucet = {}, hours = 2.8, bay, behind, bare }) => {
  const w = K.win, R = rng("kitchen");
  const [vx, vy] = K.vanish;
  const fronts = (
    <g>
      <rect x={K.bay.x} y={K.bay.y} width={K.bay.w} height={K.bay.h} fill={shade(CAB, -0.35)} />
      <Door x={K.doors[0]!.x} y={906} w={K.doors[0]!.w} h={334} />
      {doors < 0.02 ? <><Door x={K.doors[1]!.x} y={906} w={K.doors[1]!.w} h={334} /><Door x={K.doors[2]!.x} y={906} w={K.doors[2]!.w} h={334} handle="l" /></> : (
        <g>
          {/* the sink cabinet's dark inside, then its two doors swung out toward the room */}
          <rect x={290} y={906} width={500} height={334} fill="#191628" stroke={INK} strokeWidth={5} />
          <rect x={300} y={1200} width={480} height={40} fill="#2c2740" />
          {/* the left door knocked wide on its hinges, seen edge-on and leaning; the right one is torn off (the beat floats it) */}
          <path d={`M290,906 L${290 - 150 * doors},${890 - 10 * doors} L${290 - 150 * doors},${1262 + 34 * doors} L290,1240 Z`} fill={shade(CAB, 0.1)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M${290 - 26 * doors},930 L${290 - 126 * doors},${918} L${290 - 126 * doors},${1232 + 22 * doors} L${290 - 26 * doors},1218 Z`} fill="none" stroke={shade(CAB, -0.28)} strokeWidth={5} />
        </g>
      )}
      <rect x={K.bay.x} y={1250} width={K.bay.w} height={40} fill={shade(CAB, -0.5)} stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <g>
      {/* the wall, its paint, a tiled splash-back above the counter */}
      <rect x={-200} y={-200} width={1480} height={K.floor + 200} fill={WALL} />
      <Grain x={0} y={0} w={1080} h={K.counter} seed="kwall" n={220} o={0.06} />
      <rect x={-200} y={730} width={1480} height={130} fill={TILE} />
      {Array.from({ length: 19 }, (_, i) => <line key={i} x1={i * 60 + (i % 2) * 0} y1={730} x2={i * 60} y2={860} stroke={shade(TILE, -0.16)} strokeWidth={3} />)}
      <line x1={-200} y1={795} x2={1280} y2={795} stroke={shade(TILE, -0.16)} strokeWidth={3} />
      <line x1={-200} y1={730} x2={1280} y2={730} stroke={INK} strokeWidth={5} />
      {/* the window on the outside wall: the night outside, the frame, frost on the pane, a plant on the sill */}
      <Outside r={w} t={t} dawn={dawn} snow={snow} />
      <defs><clipPath id="hk-pane"><rect x={w.x} y={w.y} width={w.w} height={w.h} /></clipPath></defs>
      <FrostCreep x={w.x} y={w.y} w={w.w} h={w.h} k={frost} from="bottom" seed="pane" n={34} size={70} clip="url(#hk-pane)" />
      <rect x={w.x + 20} y={w.y + 16} width={70} height={w.h - 40} fill="#ffffff" opacity={0.07} transform={`skewX(-12)`} style={{ transformOrigin: `${w.x}px ${w.y}px` }} />
      <rect x={w.x - 22} y={w.y - 22} width={w.w + 44} height={w.h + 44} fill="none" stroke="#f6f1e6" strokeWidth={30} />
      <rect x={w.x - 37} y={w.y - 37} width={w.w + 74} height={w.h + 74} fill="none" stroke={INK} strokeWidth={5} />
      <rect x={w.x - 6} y={w.y - 6} width={w.w + 12} height={w.h + 12} fill="none" stroke={INK} strokeWidth={5} />
      <line x1={w.x + w.w / 2} y1={w.y} x2={w.x + w.w / 2} y2={w.y + w.h} stroke="#f6f1e6" strokeWidth={18} /><line x1={w.x} y1={w.y + w.h * 0.5} x2={w.x + w.w} y2={w.y + w.h * 0.5} stroke="#f6f1e6" strokeWidth={18} />
      <rect x={w.x - 52} y={w.y + w.h + 36} width={w.w + 104} height={26} rx={5} fill="#f6f1e6" stroke={INK} strokeWidth={5} />
      {!bare ? (
        <g>
          <path d={`M${w.x + 60},${w.y + w.h + 36} l-10,-54 l70,0 l-10,54 Z`} fill="#c9673f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {[-30, -8, 16, 36].map((a, i) => <path key={i} d={`M${w.x + 85},${w.y + w.h - 18} q${a * 0.6},${-50 - 8 * i} ${a * 1.6},${-78 - 6 * (i % 2)}`} fill="none" stroke="#3f8f5a" strokeWidth={12} strokeLinecap="round" />)}
        </g>
      ) : null}
      {/* wall cabinets either side of the window, the wall clock, a pendant lamp's cord */}
      {[{ x: 30, w: 218 }, { x: 832, w: 218 }].map((c, i) => (
        <g key={i}>
          <Block x={c.x} y={250} w={c.w} h={400} fill={CAB} r={6} sw={5} depth={0.1} />
          <rect x={c.x + 20} y={270} width={c.w - 40} height={360} rx={4} fill="none" stroke={shade(CAB, -0.28)} strokeWidth={5} />
          <rect x={i ? c.x + 26 : c.x + c.w - 40} y={560} width={14} height={60} rx={7} fill="#d7dbe0" stroke={INK} strokeWidth={4} />
          <rect x={c.x - 6} y={650} width={c.w + 12} height={14} fill={shade(CAB, -0.4)} />
        </g>
      ))}
      <WallClock x={K.clock.x} y={K.clock.y} r={K.clock.r} hours={hours} />
      <line x1={K.lamp.x} y1={-200} x2={K.lamp.x} y2={150} stroke={INK} strokeWidth={6} />
      <path d={`M${K.lamp.x - 84},230 Q${K.lamp.x - 70},150 ${K.lamp.x},146 Q${K.lamp.x + 70},150 ${K.lamp.x + 84},230 Z`} fill="#2f3a4a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={K.lamp.x} cy={230} rx={84} ry={12} fill="#fbe6b0" stroke={INK} strokeWidth={5} />
      {/* the stove at the right end of the run (it stays when the cabinet wall opens) */}
      <Block x={800} y={880} w={250} h={410} fill="#d9dde2" r={8} sw={5} depth={0.12} />
      <rect x={826} y={990} width={198} height={210} rx={10} fill="#232735" stroke={INK} strokeWidth={5} />
      <rect x={842} y={1006} width={166} height={120} rx={6} fill="#3a4257" /><rect x={840} y={950} width={170} height={16} rx={8} fill="#aeb5bd" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={848 + i * 52} cy={912} r={14} fill="#2b2f3b" stroke={INK} strokeWidth={4} />)}
      <rect x={796} y={862} width={258} height={22} rx={4} fill="#2b2f3b" stroke={INK} strokeWidth={5} />
      {!bare ? (
        <g>
          {/* a pan on the stove */}
          <rect x={884} y={836} width={120} height={28} rx={8} fill="#3b4252" stroke={INK} strokeWidth={5} /><rect x={1000} y={842} width={74} height={12} rx={6} fill="#3b4252" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {/* what is behind the cabinet wall, and the cabinet fronts peeling off it */}
      <WallPeel rect={K.bay} k={peel} front={fronts} behind={behind ?? <SinkBay t={t} {...bay} />} back={shade(CAB, 0.35)} />
      {/* the counter and the sink set in it; the faucet on its deck */}
      <rect x={-200} y={K.counter} width={1000} height={38} fill={COUNTER} stroke={INK} strokeWidth={5} />
      <rect x={-200} y={K.counter + 26} width={1000} height={12} fill={shade(COUNTER, -0.2)} />
      <rect x={K.sink.x} y={K.counter - 6} width={K.sink.w} height={22} rx={6} fill="#aab3bd" stroke={INK} strokeWidth={5} />
      <rect x={K.sink.x + 14} y={K.counter + 2} width={K.sink.w - 28} height={10} rx={3} fill="#5d6672" />
      <Faucet x={K.faucet.x} y={K.faucet.y} t={t} basin={K.counter + 4} {...faucet} />
      {!bare ? (
        <g>
          {/* a dish rack with plates, a soap bottle, a mug */}
          <rect x={64} y={836} width={210} height={24} rx={6} fill="#8d98a5" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={104 + i * 42} cy={800} rx={12} ry={50} fill="#f4f6fa" stroke={INK} strokeWidth={5} />)}
          <rect x={306} y={792} width={38} height={68} rx={8} fill="#58b77c" stroke={INK} strokeWidth={5} /><rect x={318} y={770} width={14} height={24} fill="#f4f6fa" stroke={INK} strokeWidth={4} />
          <rect x={724} y={808} width={50} height={52} rx={6} fill="#f0c24a" stroke={INK} strokeWidth={5} /><path d="M774,820 q24,6 0,30" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        </g>
      ) : null}
      {/* the floor: boards running to the viewer, a mat in front of the sink */}
      <rect x={-400} y={K.floor} width={1880} height={900} fill={FLOORC} />
      {Array.from({ length: 15 }, (_, i) => { const x = -510 + i * 150; return <line key={i} x1={vx + (x - vx) * 0.56} y1={K.floor} x2={vx + (x - vx) * 2.3} y2={2200} stroke={shade(FLOORC, -0.22)} strokeWidth={4} />; })}
      {Array.from({ length: 22 }, (_, i) => { const y = K.floor + 30 + R() * 560, x = R() * 1080; return <line key={i} x1={x} y1={y} x2={x + 60 + R() * 80} y2={y} stroke={shade(FLOORC, i % 2 ? -0.14 : 0.14)} strokeWidth={3} opacity={0.7} />; })}
      <path d={`M320,${K.floor + 50} L760,${K.floor + 50} L800,${K.floor + 150} L280,${K.floor + 150} Z`} fill="#7c4f6a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M340,${K.floor + 72} L740,${K.floor + 72} L764,${K.floor + 128} L316,${K.floor + 128} Z`} fill="none" stroke="#c99bb5" strokeWidth={5} />
      <line x1={-400} y1={K.floor} x2={1480} y2={K.floor} stroke={INK} strokeWidth={6} />
    </g>
  );
};

/**
 * The kitchen's light, drawn after everything in the room: the hour's `Grade` (leave `open` at the kitchen's `peel` so
 * the opened wall stays lit), moonlight through the window thrown across the floor (`moon`), the pendant lamp over the
 * sink (`lamp`), first light (`dawn`). `holes` adds more lit openings (a lens).
 */
export const KitchenLight: React.FC<{ night?: number; moon?: number; lamp?: number; dawn?: number; open?: number; holes?: string[]; hall?: number }> = ({ night = 0.8, moon = 1, lamp = 0, dawn = 0, open = 0, holes = [], hall = 0 }) => {
  const w = K.win;
  const dark = Math.max(0, night * (1 - lamp * 0.72) * (1 - dawn * 0.5));
  return (
    <g data-probe="skip">
      <Grade color={mix(DEEP_NIGHT, "#6a5a86", dawn)} k={dark} holes={[open > 0 ? kitchenOpen(open) : "", ...holes].filter(Boolean)} />
      <Glow x={w.x + w.w / 2} y={w.y + w.h / 2} r={380} color={mix(MOON, DAWN, dawn)} o={0.32 * moon * night} />
      <Shaft from={[[w.x, w.y + w.h], [w.x + w.w, w.y + w.h]]} to={[[w.x - 250, K.floor + 330], [w.x + w.w + 60, K.floor + 330]]} color={mix(MOON, DAWN, dawn)} o={0.14 * moon * night * (1 - lamp)} />
      <Pool pts={[[w.x - 150, K.floor + 150], [w.x + w.w - 60, K.floor + 150], [w.x + w.w + 40, K.floor + 470], [w.x - 330, K.floor + 470]]} color={mix(MOON, DAWN, dawn)} o={0.5 * moon * night * (1 - lamp * 0.8)} bars={1} />
      {hall > 0 ? (
        <g>
          {/* a lit doorway off the right edge: warm light thrown across the floor and up the stove's side */}
          <Pool pts={[[1180, K.floor + 40], [1180, K.floor + 520], [380, K.floor + 430], [560, K.floor + 150]]} color={LAMP} o={0.5 * hall} blur={26} />
          <Glow x={1160} y={1150} r={520} ry={760} color={LAMP} o={0.42 * hall} />
        </g>
      ) : null}
      {lamp > 0 ? (
        <g>
          <Glow x={K.lamp.x} y={250} r={150} color="#fff1c9" o={0.9 * lamp} />
          <Glow x={K.lamp.x} y={640} r={760} ry={620} color={LAMP} o={0.34 * lamp} />
          <Pool pts={[[250, 870], [830, 870], [930, K.floor + 260], [150, K.floor + 260]]} color={LAMP} o={0.22 * lamp} blur={40} />
        </g>
      ) : null}
    </g>
  );
};

/** For a still: the kitchen's key label sizes, so a test sheet can caption it. */
export const KitchenCaption: React.FC<{ text: string }> = ({ text }) => <Txt x={540} y={70} size={44} fill="#ffffff" stroke={INK}>{text}</Txt>;
