/**
 * A bathroom as seen standing in its doorway (owner, 2026-12-29: the room first, then the wall opens): a tiled tub
 * alcove on the left with its showerhead, valve, spout and curtain, a vanity with basin, mirror and light in the middle,
 * a toilet in profile under a small frosted window on the right, a towel on its bar, a checkered floor running to the
 * viewer with a bath mat, a scale and a hamper. Drawn in daylight colours for a 1080 × 1920 frame; light it with
 * `BathroomLight` after the people and the water are drawn.
 *
 *   Bathroom       t (story frame); tub 0..1 water level in the tub; spout 0..1 the tub spout running; shower 0..1 water
 *                  falling from the head with steam; curtain 0 bunched … 1 drawn across; over 0..1 the tub running over
 *                  onto the floor; flush 0..1 one push of the toilet's handle (the bowl empties and refills);
 *                  mirrorFog 0..1; faucet {open, drip, run} the basin's tap; peel 0..1 the tiled wall and the vanity's
 *                  front peeling off the wet wall (`bathroomOpen(k)` is the Grade's hole); wall = BathWall's props;
 *                  behind replaces BathWall; bare leaves the loose things out.
 *   BathWall       what is behind that wall, in the room's coordinates: studs, the white drain stack with its vent
 *                  going up, the basin's trap and trap arm into the stack, hot and cold copper with their stops.
 *                  t; drain 0..1 how far waste water has got (trap, arm, then down the stack); flow its speed;
 *                  supply 0..1 water moving in the copper; hot 0..1 warms the hot line.
 *   BathroomLight  night, moon (the frosted window), lamp (the light over the mirror), dawn, open (= peel), holes.
 *   B / bathroomGeo  the points a beat needs. The toilet's own bend is under the floor, not in this wall.
 */
import React from "react";
import { Block, Glow, INK, rng, shade } from "../kit";
import { Pipe, polyPath } from "../house";
import { COPPER, WATER } from "./pipe";
import { FloorWater, Steam } from "./effects";
import { ContactShadow, DAWN, DEEP_NIGHT, Grade, Grain, LAMP, MOON, Pool, Shaft, mix } from "./light";
import { WallPeel, peelOpen, type Rect } from "./reveal";
import { Faucet } from "./kitchen";

export const B = {
  floor: 1240,            // where the walls meet the floor
  tiles: 720,             // the top of the white wall tiles
  counter: 880,           // the vanity's top
  vanish: [540, 760] as [number, number],
  tub: { x0: -200, x1: 440, back: 904, rim: 984, apron: 1012 },
  head: { x: 200, y: 380 },         // the showerhead's face
  valve: { x: 200, y: 690 },
  spout: { x: 200, y: 850 },        // the tub spout's mouth
  rod: 236,
  vanity: { x: 470, w: 290 },
  basin: { x: 600, y: 884 },
  faucet: { x: 684, y: 880 },
  mirror: { x: 494, y: 300, w: 240, h: 360 } as Rect,
  lamp: { x: 614, y: 262 },
  win: { x: 880, y: 300, w: 170, h: 250 } as Rect,
  towel: { x: 806, y: 470 },
  toilet: { front: 836, handle: { x: 962, y: 842 }, bowl: { x: 896, y: 1000 }, tank: { x: 944, y: 800, w: 126, h: 214 } as Rect },
  wall: { x: 456, y: 720, w: 644, h: 520 } as Rect,     // the wet wall that peels open
  stack: 800,             // the drain stack's centre line; above the tee it is the vent
  tee: 1040,              // where the basin's trap arm joins it
  trap: { x: 600, y: 1070 },
  hot: 770, cold: 812,    // the two copper runs through the studs
  stops: [{ x: 560, y: 962 }, { x: 650, y: 962 }, { x: 890, y: 1000 }],
};
export const bathroomGeo = B;

const PAINT = "#bcd6d2", TILE = "#f1f4f2", AQUA = "#7fb9bd", ENAMEL = "#f6f7f9", CAB = "#4f6d8f", FLOORA = "#d9dfe0", FLOORB = "#7d93a3", STEEL = "#c8d0d8", PVC = "#f1f1ee", CURTAIN = "#e3b04b";
const TRAP: [number, number][] = [[600, 906], [600, 1070], [662, 1070], [662, 1012], [800, 1040]];

/** A copper line along `d` (ink casing, copper, a shine), `flow` moving light dashes along it. */
const Cu: React.FC<{ d: string; w?: number; color?: string; flow?: number; t?: number }> = ({ d, w = 22, color = COPPER, flow = 0, t = 0 }) => (
  <g>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 10} strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#ffe3c4" strokeWidth={4} opacity={0.7} transform="translate(-4 -5)" />
    {flow > 0 ? <path d={d} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="22 38" strokeDashoffset={-t * 5 * flow} opacity={0.8 * Math.min(1, flow)} strokeLinecap="round" /> : null}
  </g>
);

export const BathWall: React.FC<{ t: number; drain?: number; flow?: number; supply?: number; hot?: number }> = ({ t, drain = 0, flow = 1, supply = 0, hot = 0 }) => {
  const r = B.wall, sx = B.stack, c01 = (v: number) => Math.max(0, Math.min(1, v));
  const arm = c01(drain / 0.55), down = c01((drain - 0.5) / 0.5);
  const hotC = mix(COPPER, "#e8553a", hot * 0.7);
  return (
    <g>
      <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="#39324a" />
      <Grain x={r.x} y={r.y} w={r.w} h={r.h} seed="hb-cavity" n={140} color="#ffffff" o={0.08} />
      {/* the back of the next room's drywall, the studs, a block between two of them, the bottom plate */}
      {[0, 1, 2].map((i) => <rect key={i} x={r.x + 34 + i * 200} y={r.y} width={166} height={r.h - 52} fill="#4a4260" opacity={i % 2 ? 0.5 : 0.9} />)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Block x={r.x + i * 200} y={r.y - 20} w={34} h={r.h - 32} fill="#d9b47c" sw={5} depth={0.3} />
          <path d={`M${r.x + i * 200 + 11},${r.y + 10} q7,160 0,${r.h - 90}`} fill="none" stroke="#b98d52" strokeWidth={3} opacity={0.7} />
        </g>
      ))}
      <Block x={r.x + 34} y={896} w={166} h={30} fill="#cfa66b" sw={5} shadow="bottom" />
      <Block x={r.x - 10} y={r.y + r.h - 52} w={r.w + 20} h={52} fill="#cfa66b" sw={5} shadow="bottom" />
      {/* the stack: vent above the tee (dry), drain below it, through the plate into the floor */}
      <Pipe points={[[sx, r.y - 60], [sx, B.tee - 8]]} w={58} color={PVC} round={0} />
      <Pipe points={[[sx, B.tee - 30], [sx, r.y + r.h + 60]]} w={58} color={PVC} k={down} flow={flow} t={t} round={0} />
      {/* the basin's tailpiece, its trap (water always stands in the bend) and the trap arm falling to the stack */}
      <Pipe points={TRAP} w={38} color={PVC} k={arm} flow={flow} t={t} round={26} />
      <path d={polyPath(TRAP, 26)} pathLength={1} fill="none" stroke={WATER} strokeWidth={38 * 0.62} strokeDasharray="0 0.26 0.4 1" />
      <rect x={578} y={944} width={44} height={18} rx={5} fill="#dcdcd6" stroke={INK} strokeWidth={4} />
      <rect x={640} y={1000} width={44} height={18} rx={5} fill="#dcdcd6" stroke={INK} strokeWidth={4} />
      {[B.tee - 52, B.tee + 34].map((y) => <rect key={y} x={sx - 39} y={y} width={78} height={18} rx={5} fill={shade(PVC, -0.12)} stroke={INK} strokeWidth={5} />)}
      <path d={`M${sx - 62},${B.tee - 22} L${sx - 30},${B.tee - 26} L${sx - 30},${B.tee + 26} L${sx - 62},${B.tee + 14} Z`} fill={shade(PVC, -0.12)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={sx - 44} y={r.y + r.h - 58} width={88} height={14} rx={4} fill="#aab3bd" stroke={INK} strokeWidth={4} />
      {/* hot and cold copper through the studs (steel plates guard them), dropping to a stop for each fixture */}
      <Cu d={`M${r.x - 60},${B.hot} L560,${B.hot} L560,948`} color={hotC} flow={supply} t={t} />
      <Cu d={`M${r.x - 60},${B.cold} L${r.x + r.w + 60},${B.cold}`} flow={supply} t={t} />
      <Cu d={`M650,${B.cold} L650,948`} flow={supply} t={t} />
      <Cu d={`M890,${B.cold} L890,986`} flow={supply} t={t} />
      {[656, 856].map((x) => <rect key={x} x={x + 2} y={B.hot - 26} width={30} height={B.cold - B.hot + 52} rx={3} fill="#aab3bd" stroke={INK} strokeWidth={4} />)}
      {[650, 890].map((x) => <rect key={x} x={x - 20} y={B.cold - 20} width={40} height={40} rx={6} fill={shade(COPPER, -0.14)} stroke={INK} strokeWidth={5} />)}
      {B.stops.map((s, i) => (
        <g key={i}>
          <rect x={s.x - 18} y={s.y - 16} width={36} height={32} rx={6} fill="#d7dbe0" stroke={INK} strokeWidth={5} />
          <ellipse cx={s.x + 26} cy={s.y} rx={12} ry={20} fill={i === 0 ? "#e0352b" : "#3f7fd6"} stroke={INK} strokeWidth={5} />
        </g>
      ))}
      {/* braided lines from the stops up to the tap, and to the toilet's tank */}
      {[`M560,946 Q560,912 ${B.faucet.x - 12},902`, `M650,946 Q650,916 ${B.faucet.x + 8},902`, "M890,1016 Q900,1050 960,1016"].map((d, i) => (
        <g key={i}><path d={d} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d={d} fill="none" stroke="#b9c2cc" strokeWidth={8} strokeDasharray="6 4" /></g>
      ))}
    </g>
  );
};

export type BathroomProps = {
  t: number;
  tub?: number; spout?: number; shower?: number; curtain?: number; over?: number;
  flush?: number; mirrorFog?: number;
  faucet?: { open?: number; drip?: number; run?: number };
  /** the tiled wall and the vanity's front peeling off the wet wall, 0..1 (see `bathroomOpen` for the Grade's hole) */
  peel?: number;
  wall?: Partial<React.ComponentProps<typeof BathWall>>;
  behind?: React.ReactNode;
  bare?: boolean;
};

/** The outline of the opened wet wall (a `Grade` hole), for a bathroom peeled to `k`. */
export const bathroomOpen = (k: number): string => peelOpen(B.wall, k);

/** The toilet in profile, facing left, its tank against the right wall: `flush` pushes the handle, drops the bowl's water. */
const Toilet: React.FC<{ t: number; flush: number; bare?: boolean }> = ({ t, flush, bare }) => {
  const k = B.toilet.tank, h = B.toilet.handle, b = B.toilet.bowl, gone = Math.sin(Math.PI * Math.max(0, Math.min(1, flush)));
  return (
    <g>
      <ContactShadow x={960} y={B.floor + 6} rx={150} />
      <Block x={k.x} y={k.y} w={k.w} h={k.h} fill={ENAMEL} r={10} sw={5} depth={0.1} />
      <rect x={k.x - 8} y={k.y - 16} width={k.w + 16} height={28} rx={9} fill={ENAMEL} stroke={INK} strokeWidth={5} />
      <rect x={k.x + 12} y={k.y + 30} width={8} height={k.h - 60} rx={4} fill="#ffffff" opacity={0.9} />
      {/* the lid stood up against the tank, the bowl and its skirt down to the floor, the seat */}
      <rect x={928} y={846} width={20} height={160} rx={9} fill={ENAMEL} stroke={INK} strokeWidth={5} />
      <path d={`M836,1012 L1070,1012 L1070,${B.floor} L880,${B.floor} L880,1222 Q910,1180 900,1128 Q832,1094 836,1012 Z`} fill={ENAMEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M1004,1030 L1070,1030 L1070,1236 L1004,1236 Z" fill={shade(ENAMEL, -0.12)} />
      <path d="M916,1140 Q990,1120 1000,1070 Q1004,1044 980,1036" fill="none" stroke={shade(ENAMEL, -0.2)} strokeWidth={5} strokeLinecap="round" />
      <path d="M850,1030 Q850,1078 886,1100" fill="none" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={b.x} cy={b.y} rx={64} ry={13} fill="#39465a" stroke={INK} strokeWidth={5} />
      <ellipse cx={b.x} cy={b.y + 3 + 5 * gone} rx={52 * (1 - 0.6 * gone)} ry={8 * (1 - 0.6 * gone)} fill={WATER} />
      {gone > 0.05 ? <path d={`M${b.x - 40},${b.y + 2} q20,${8 * Math.sin(t / 3)} 40,0 t40,0`} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.8 * gone} /> : null}
      <path d={`M${b.x - 68},${b.y + 2} A68,15 0 0 0 ${b.x + 68},${b.y + 2} L${b.x + 68},${b.y + 14} A68,15 0 0 1 ${b.x - 68},${b.y + 14} Z`} fill={ENAMEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={930} cy={1222} r={9} fill="#dfe3e8" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${-34 * gone} ${h.x} ${h.y})`}>
        <rect x={h.x - 56} y={h.y - 9} width={62} height={18} rx={9} fill={STEEL} stroke={INK} strokeWidth={5} />
      </g>
      <circle cx={h.x} cy={h.y} r={11} fill={shade(STEEL, -0.15)} stroke={INK} strokeWidth={5} />
      {!bare ? <g><rect x={1004} y={724} width={54} height={60} rx={10} fill="#ffffff" stroke={INK} strokeWidth={5} /><ellipse cx={1031} cy={726} rx={27} ry={8} fill="#ffffff" stroke={INK} strokeWidth={5} /><ellipse cx={1031} cy={726} rx={9} ry={3} fill="#c9b59a" /></g> : null}
    </g>
  );
};

export const Bathroom: React.FC<BathroomProps> = ({ t, tub = 0, spout = 0, shower = 0, curtain = 0, over = 0, flush = 0, mirrorFog = 0, faucet = {}, peel = 0, wall, behind, bare }) => {
  const [vx, vy] = B.vanish, T = B.tub, m = B.mirror, w = B.win, R = rng("bathroom");
  const fx = (x0: number, y: number) => vx + ((x0 - vx) * (y - vy)) / (B.floor - vy);
  const rows = [0, 1, 2, 3, 4, 5].map((j) => vy + (B.floor - vy) * Math.pow(1.27, j));
  const level = T.rim - 74 * Math.max(0, Math.min(1, tub));
  const cw = 104 + 540 * Math.max(0, Math.min(1, curtain)), cx0 = 446 - cw, sway = shower * 6 * Math.sin(t / 13);
  const fronts = (
    <g>
      <rect x={B.wall.x} y={B.wall.y} width={B.wall.w} height={B.wall.h} fill={TILE} />
      {Array.from({ length: 10 }, (_, j) => <line key={j} x1={B.wall.x} y1={B.tiles + 52 * j} x2={B.wall.x + B.wall.w} y2={B.tiles + 52 * j} stroke={shade(TILE, -0.16)} strokeWidth={3} />)}
      {Array.from({ length: 70 }, (_, i) => { const j = i % 10, c = Math.floor(i / 10); return <line key={i} x1={B.wall.x + c * 104 + (j % 2) * 52} y1={B.tiles + 52 * j} x2={B.wall.x + c * 104 + (j % 2) * 52} y2={B.tiles + 52 * (j + 1)} stroke={shade(TILE, -0.16)} strokeWidth={3} />; })}
      <rect x={B.wall.x} y={B.floor - 44} width={B.wall.w} height={44} fill={shade(TILE, -0.1)} stroke={INK} strokeWidth={4} />
      {/* the vanity's front: two framed doors over a toe kick */}
      <rect x={B.vanity.x} y={916} width={B.vanity.w} height={324} fill={shade(CAB, -0.35)} />
      {[0, 1].map((i) => (
        <g key={i}>
          <Block x={482 + i * 136} y={926} w={130} h={266} fill={CAB} r={6} sw={5} depth={0.1} />
          <rect x={500 + i * 136} y={944} width={94} height={230} rx={4} fill="none" stroke={shade(CAB, -0.28)} strokeWidth={5} />
          <circle cx={i ? 634 : 596} cy={1050} r={10} fill="#e8d9a8" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <rect x={B.vanity.x + 10} y={1200} width={B.vanity.w - 20} height={40} fill={shade(CAB, -0.5)} stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <g>
      {/* the painted wall and the ceiling's edge; the floor: a checkerboard running to the viewer */}
      <rect x={-200} y={-200} width={1480} height={B.floor + 200} fill={PAINT} />
      <Grain x={440} y={70} w={640} h={650} seed="hb-wall" n={240} o={0.06} />
      <rect x={-200} y={-200} width={1480} height={262} fill={shade(PAINT, 0.45)} /><line x1={-200} y1={62} x2={1280} y2={62} stroke={INK} strokeWidth={5} />
      <rect x={-600} y={B.floor} width={2280} height={1000} fill={FLOORA} />
      {rows.slice(0, 5).flatMap((ya, j) => Array.from({ length: 9 }, (_, c) => {
        const x0 = -360 + (c * 2 + (j % 2)) * 100, yb = rows[j + 1] ?? ya + 300;
        return <polygon key={`${j}-${c}`} points={`${fx(x0, ya)},${ya} ${fx(x0 + 100, ya)},${ya} ${fx(x0 + 100, yb)},${yb} ${fx(x0, yb)},${yb}`} fill={FLOORB} stroke={shade(FLOORB, -0.3)} strokeWidth={3} />;
      }))}
      {Array.from({ length: 16 }, (_, i) => { const x = R() * 1080, y = B.floor + 40 + R() * 640; return <line key={i} x1={x} y1={y} x2={x + 30 + R() * 50} y2={y} stroke="#ffffff" strokeWidth={4} opacity={0.35} strokeLinecap="round" />; })}

      {/* the tub alcove: aqua tiles to the ceiling, the showerhead on its arm, the valve, the tub spout */}
      <rect x={-200} y={62} width={640} height={T.back - 62} fill={AQUA} />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-200 + i * 80} y1={62} x2={-200 + i * 80} y2={T.back} stroke={shade(AQUA, -0.2)} strokeWidth={3} />)}
      {Array.from({ length: 11 }, (_, j) => <line key={j} x1={-200} y1={T.back - 82 - j * 80} x2={440} y2={T.back - 82 - j * 80} stroke={shade(AQUA, -0.2)} strokeWidth={3} />)}
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-196 + Math.floor(R() * 8) * 80} y={T.back - 78 - Math.floor(R() * 10) * 80} width={72} height={72} fill={i % 2 ? shade(AQUA, 0.22) : shade(AQUA, -0.12)} opacity={0.7} />)}
      <rect x={440} y={62} width={18} height={B.floor - 62} fill={shade(AQUA, -0.25)} stroke={INK} strokeWidth={5} />
      <circle cx={B.head.x} cy={300} r={26} fill={STEEL} stroke={INK} strokeWidth={5} />
      <rect x={B.head.x - 11} y={300} width={22} height={50} fill={STEEL} stroke={INK} strokeWidth={5} />
      <path d={`M${B.head.x - 34},344 L${B.head.x + 34},344 L${B.head.x + 66},${B.head.y} L${B.head.x - 66},${B.head.y} Z`} fill={STEEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={B.head.x} cy={B.head.y} rx={66} ry={13} fill={shade(STEEL, -0.3)} stroke={INK} strokeWidth={5} />
      {[-40, -20, 0, 20, 40].map((d) => <circle key={d} cx={B.head.x + d} cy={B.head.y} r={3.5} fill={INK} />)}
      <circle cx={B.valve.x} cy={B.valve.y} r={46} fill={STEEL} stroke={INK} strokeWidth={5} /><circle cx={B.valve.x - 12} cy={B.valve.y - 14} r={12} fill="#ffffff" opacity={0.7} />
      <g transform={`rotate(${30 - 110 * Math.max(shower, spout)} ${B.valve.x} ${B.valve.y})`}><rect x={B.valve.x - 10} y={B.valve.y - 10} width={76} height={20} rx={10} fill={shade(STEEL, 0.3)} stroke={INK} strokeWidth={5} /></g>
      <circle cx={B.valve.x} cy={B.valve.y} r={13} fill={shade(STEEL, -0.2)} stroke={INK} strokeWidth={5} />
      <path d={`M${B.spout.x - 26},${B.spout.y - 44} L${B.spout.x + 26},${B.spout.y - 44} L${B.spout.x + 20},${B.spout.y} L${B.spout.x - 20},${B.spout.y} Z`} fill={STEEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {!bare ? <g><rect x={250} y={808} width={40} height={78} rx={8} fill="#e07a5f" stroke={INK} strokeWidth={5} /><rect x={261} y={788} width={18} height={22} fill="#f4f6fa" stroke={INK} strokeWidth={4} /><rect x={296} y={828} width={36} height={58} rx={8} fill="#8fd0a6" stroke={INK} strokeWidth={5} /></g> : null}
      {/* the tub: back rim, the inside seen from standing height, the water in it, what falls into it */}
      <rect x={T.x0} y={T.back - 18} width={T.x1 - T.x0} height={22} fill={ENAMEL} stroke={INK} strokeWidth={5} />
      <defs><clipPath id="hb-tub"><path d={`M${T.x0},${T.back} L404,${T.back} L424,${T.rim} L${T.x0},${T.rim} Z`} /></clipPath></defs>
      <path d={`M${T.x0},${T.back} L404,${T.back} L424,${T.rim} L${T.x0},${T.rim} Z`} fill={shade(ENAMEL, -0.2)} stroke={INK} strokeWidth={5} />
      <g clipPath="url(#hb-tub)" data-probe="skip">
        <rect x={T.x0} y={T.back} width={640} height={26} fill="#3d4a66" opacity={0.25} />
        {tub > 0.01 ? <g>
          <rect x={T.x0} y={level} width={640} height={100} fill={WATER} opacity={0.92} />
          <path d={`M${T.x0},${level} ${Array.from({ length: 12 }, (_, i) => `q30,${(4 + 6 * Math.max(shower, spout)) * Math.sin(t / 8 + i)} 60,0`).join(" ")}`} fill="none" stroke="#e6f4ff" strokeWidth={5} />
          <path d={`M40,${level + 24} h90 M220,${level + 40} h70 M-80,${level + 46} h60`} stroke="#bfe2ff" strokeWidth={5} opacity={0.7} strokeLinecap="round" />
        </g> : null}
      </g>
      {spout > 0 ? <rect x={B.spout.x - 12 * spout} y={B.spout.y} width={24 * spout} height={Math.max(0, (tub > 0.01 ? level : T.rim - 8) - B.spout.y)} fill={WATER} opacity={0.9} data-probe="skip" /> : null}
      {shower > 0 ? <g data-probe="skip">
        {Array.from({ length: 13 }, (_, i) => { const x = B.head.x - 54 + i * 9, y1 = (tub > 0.01 ? level : T.rim - 6) - (i % 3) * 8; return <line key={i} x1={x} y1={B.head.y + 10} x2={B.head.x + (x - B.head.x) * 2.3} y2={y1} stroke="#d6eeff" strokeWidth={5} strokeDasharray="46 22" strokeDashoffset={-t * 24 - i * 19} opacity={0.85 * shower} strokeLinecap="round" />; })}
        {[-90, -20, 60].map((d, i) => { const u = ((t + i * 7) % 18) / 18; return <ellipse key={d} cx={B.head.x + d} cy={T.rim - 14} rx={40 * u} ry={10 * u} fill="none" stroke="#ffffff" strokeWidth={4} opacity={(1 - u) * shower} />; })}
        <Steam x={60} y={T.back - 20} t={t} h={560} k={shower} wind={10} s={2.2} /><Steam x={300} y={T.back - 40} t={t + 31} h={620} k={shower} wind={-8} s={2.4} />
      </g> : null}
      {/* the curtain on its rod, hanging inside the tub; then the tub's front rim and apron */}
      <rect x={-200} y={B.rod - 8} width={656} height={16} rx={8} fill={STEEL} stroke={INK} strokeWidth={5} />
      <path d={`M${cx0},${B.rod + 12} L446,${B.rod + 12} L${446 + sway * 0.4},${T.rim + 6} ${Array.from({ length: 8 }, (_, i) => `Q${446 - (cw / 8) * (i + 0.5) + sway},${T.rim + (i % 2 ? 16 : -6)} ${446 - (cw / 8) * (i + 1) + sway},${T.rim + 6}`).join(" ")} Z`} fill={CURTAIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {Array.from({ length: 8 }, (_, i) => { const x = 446 - (cw / 8) * (i + 0.5); return <g key={i}><path d={`M${x},${B.rod + 20} Q${x - 10},${600} ${x + sway},${T.rim - 4}`} fill="none" stroke={shade(CURTAIN, i % 2 ? -0.24 : 0.3)} strokeWidth={i % 2 ? 7 : 5} opacity={0.9} /><circle cx={x} cy={B.rod + 4} r={11} fill="none" stroke={INK} strokeWidth={5} /></g>; })}
      <rect x={cx0} y={700} width={cw} height={34} fill="#ffffff" opacity={0.35} />
      <path d={`M404,${T.back - 18} L440,${T.back - 18} L440,${T.rim} L424,${T.rim} Z`} fill={ENAMEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={T.x0} y={T.rim} width={T.x1 - T.x0 + 4} height={30} rx={10} fill={ENAMEL} stroke={INK} strokeWidth={5} />
      <Block x={T.x0} y={T.apron} w={T.x1 - T.x0} h={B.floor - T.apron} fill={ENAMEL} sw={5} depth={0.1} />
      <rect x={-170} y={T.apron + 28} width={570} height={B.floor - T.apron - 62} rx={12} fill="none" stroke={shade(ENAMEL, -0.18)} strokeWidth={5} />
      <rect x={-150} y={T.apron + 44} width={10} height={130} rx={5} fill="#ffffff" />
      {over > 0 ? <g data-probe="skip">
        <rect x={0} y={T.rim + 4} width={420} height={B.floor - T.rim - 4} fill={WATER} opacity={0.45 * over} />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={20 + i * 46} y1={T.rim + 20} x2={20 + i * 46} y2={B.floor} stroke="#e6f4ff" strokeWidth={5} strokeDasharray="50 30" strokeDashoffset={-t * 14 - i * 23} opacity={0.8 * over} />)}
        <FloorWater x={230} y={B.floor + 110} rx={520} ry={120} k={over} t={t} seed="hb-over" />
      </g> : null}

      {/* what is behind the wet wall, and the tiles and vanity front peeling off it; the vanity's sides stay */}
      <WallPeel rect={B.wall} k={peel} front={fronts} behind={behind ?? <BathWall t={t} {...wall} />} back={shade(TILE, -0.08)} />
      <rect x={456} y={B.tiles - 14} width={644} height={18} rx={4} fill={TILE} stroke={INK} strokeWidth={5} />
      <ContactShadow x={615} y={B.floor + 4} rx={190} />
      <rect x={B.vanity.x} y={916} width={14} height={324} fill={shade(CAB, -0.2)} stroke={INK} strokeWidth={5} /><rect x={B.vanity.x + B.vanity.w - 14} y={916} width={14} height={324} fill={shade(CAB, -0.2)} stroke={INK} strokeWidth={5} />
      {/* the counter, the basin set in it, the tap, the things beside it */}
      <rect x={B.vanity.x - 12} y={B.counter} width={B.vanity.w + 24} height={36} rx={5} fill="#efe8dc" stroke={INK} strokeWidth={5} />
      <rect x={B.vanity.x - 10} y={B.counter + 24} width={B.vanity.w + 20} height={10} fill={shade("#efe8dc", -0.2)} />
      <rect x={B.basin.x - 96} y={B.counter - 8} width={192} height={22} rx={8} fill={ENAMEL} stroke={INK} strokeWidth={5} /><rect x={B.basin.x - 80} y={B.counter} width={160} height={9} rx={3} fill="#93a2b4" />
      <Faucet x={B.faucet.x} y={B.faucet.y} s={0.6} t={t} basin={B.counter + 2} {...faucet} />
      {!bare ? <g>
        <rect x={478} y={826} width={34} height={54} rx={8} fill="#e07a5f" stroke={INK} strokeWidth={5} /><path d="M486,826 L486,806 L512,806" fill="none" stroke={INK} strokeWidth={6} />
        <rect x={722} y={838} width={32} height={42} rx={5} fill="#8fd0a6" stroke={INK} strokeWidth={5} /><line x1={732} y1={838} x2={726} y2={790} stroke="#3f7fd6" strokeWidth={7} strokeLinecap="round" /><line x1={744} y1={838} x2={752} y2={794} stroke="#e0352b" strokeWidth={7} strokeLinecap="round" />
      </g> : null}
      {/* the mirror (it fogs), the light over it */}
      <defs><linearGradient id="hb-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e9f5f7" /><stop offset="1" stopColor="#a9c7d3" /></linearGradient><clipPath id="hb-mirror"><rect x={m.x} y={m.y} width={m.w} height={m.h} rx={14} /></clipPath></defs>
      <rect x={m.x - 14} y={m.y - 14} width={m.w + 28} height={m.h + 28} rx={24} fill="#f6f1e6" stroke={INK} strokeWidth={5} />
      <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={14} fill="url(#hb-glass)" stroke={INK} strokeWidth={5} />
      <g clipPath="url(#hb-mirror)" data-probe="skip">
        <rect x={m.x} y={m.y} width={50} height={m.h} fill={CURTAIN} opacity={0.3} /><rect x={m.x} y={m.y + m.h - 70} width={m.w} height={70} fill={TILE} opacity={0.4} />
        <path d={`M${m.x + 70},${m.y + m.h} L${m.x + 190},${m.y} L${m.x + 236},${m.y} L${m.x + 116},${m.y + m.h} Z M${m.x + 140},${m.y + m.h} L${m.x + 260},${m.y} L${m.x + 274},${m.y} L${m.x + 154},${m.y + m.h} Z`} fill="#ffffff" opacity={0.4} />
        <rect x={m.x} y={m.y} width={m.w} height={m.h} fill="#eef3f6" opacity={0.86 * mirrorFog} />
        {mirrorFog > 0.5 ? [0.2, 0.46, 0.7, 0.86].map((u, i) => <line key={i} x1={m.x + m.w * u} y1={m.y + 40 + i * 30} x2={m.x + m.w * u} y2={m.y + 40 + i * 30 + (mirrorFog - 0.5) * 2 * (150 + i * 40)} stroke="#a9c7d3" strokeWidth={7} strokeLinecap="round" opacity={0.8} />) : null}
      </g>
      <rect x={B.lamp.x - 84} y={B.lamp.y - 50} width={168} height={22} rx={8} fill={STEEL} stroke={INK} strokeWidth={5} />
      {[-52, 0, 52].map((d) => <g key={d}><rect x={B.lamp.x + d - 8} y={B.lamp.y - 30} width={16} height={12} fill={shade(STEEL, -0.2)} stroke={INK} strokeWidth={4} /><circle cx={B.lamp.x + d} cy={B.lamp.y} r={23} fill="#fff6dc" stroke={INK} strokeWidth={5} /></g>)}
      {/* the frosted window over the toilet, the towel on its bar */}
      <defs><linearGradient id="hb-frost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4fbff" /><stop offset="1" stopColor="#c3dcea" /></linearGradient></defs>
      <rect x={w.x} y={w.y} width={w.w} height={w.h} fill="url(#hb-frost)" />
      <Grain x={w.x} y={w.y} w={w.w} h={w.h} seed="hb-frost" n={260} color="#ffffff" o={0.9} />
      <path d={`M${w.x},${w.y + w.h} L${w.x},${w.y + w.h * 0.74} q40,-30 80,-6 t90,-10 L${w.x + w.w},${w.y + w.h} Z`} fill="#9fbccb" opacity={0.35} />
      <rect x={w.x - 18} y={w.y - 18} width={w.w + 36} height={w.h + 36} fill="none" stroke="#f6f1e6" strokeWidth={26} />
      <rect x={w.x - 31} y={w.y - 31} width={w.w + 62} height={w.h + 62} fill="none" stroke={INK} strokeWidth={5} /><rect x={w.x - 5} y={w.y - 5} width={w.w + 10} height={w.h + 10} fill="none" stroke={INK} strokeWidth={5} />
      <line x1={w.x} y1={w.y + w.h / 2} x2={w.x + w.w} y2={w.y + w.h / 2} stroke="#f6f1e6" strokeWidth={16} />
      <rect x={w.x - 44} y={w.y + w.h + 30} width={w.w + 88} height={22} rx={5} fill="#f6f1e6" stroke={INK} strokeWidth={5} />
      <rect x={B.towel.x - 52} y={B.towel.y - 7} width={104} height={14} rx={7} fill={STEEL} stroke={INK} strokeWidth={5} />
      <path d={`M${B.towel.x - 36},${B.towel.y - 10} L${B.towel.x + 36},${B.towel.y - 10} L${B.towel.x + 36},${B.towel.y + 206} L${B.towel.x - 36},${B.towel.y + 206} Z`} fill="#e07a5f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={B.towel.x - 33} y={B.towel.y + 150} width={66} height={12} fill="#f6e3c5" /><rect x={B.towel.x - 33} y={B.towel.y + 172} width={66} height={12} fill="#f6e3c5" /><rect x={B.towel.x + 14} y={B.towel.y - 6} width={19} height={150} fill={shade("#e07a5f", -0.18)} />
      <Toilet t={t} flush={flush} bare={bare} />
      {/* on the floor: the bath mat, a scale, a hamper close to the viewer */}
      <path d={`M40,${B.floor + 44} L410,${B.floor + 44} L446,${B.floor + 164} L-10,${B.floor + 164} Z`} fill="#3f8f8a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M64,${B.floor + 66} L392,${B.floor + 66} L414,${B.floor + 142} L28,${B.floor + 142} Z`} fill="none" stroke="#9fd6cf" strokeWidth={5} strokeDasharray="14 10" />
      {!bare ? <g>
        <ContactShadow x={690} y={B.floor + 258} rx={120} />
        <path d={`M610,${B.floor + 160} L770,${B.floor + 160} L790,${B.floor + 250} L590,${B.floor + 250} Z`} fill="#f4f6fa" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={690} cy={B.floor + 188} rx={38} ry={15} fill="#2b2f3b" stroke={INK} strokeWidth={4} /><line x1={690} y1={B.floor + 188} x2={708} y2={B.floor + 180} stroke="#e0352b" strokeWidth={4} strokeLinecap="round" />
        <ContactShadow x={990} y={1890} rx={200} />
        <path d="M850,1560 L1140,1560 L1110,1900 L880,1900 Z" fill="#c79a5b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${856 + i * 5},${1610 + i * 52} q36,14 72,0 t72,0 t72,0 t72,0`} fill="none" stroke={shade("#c79a5b", -0.28)} strokeWidth={5} />)}
        <rect x={838} y={1540} width={314} height={34} rx={12} fill={shade("#c79a5b", 0.18)} stroke={INK} strokeWidth={6} />
        <path d="M880,1540 Q930,1480 1000,1520 Q1040,1500 1080,1540 L1066,1640 Q980,1610 900,1650 Z" fill="#f6e3c5" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g> : null}
      <line x1={458} y1={B.floor} x2={1480} y2={B.floor} stroke={INK} strokeWidth={6} /><line x1={-400} y1={B.floor} x2={440} y2={B.floor} stroke={INK} strokeWidth={6} />
    </g>
  );
};

/**
 * The bathroom's light, drawn after everything in the room: the hour's `Grade` (leave `open` at the bathroom's `peel` so
 * the opened wall stays lit), the frosted window glowing and its light lying on the floor (`moon`), the light over the
 * mirror (`lamp`), first light (`dawn`). `holes` adds more lit openings (a lens).
 */
export const BathroomLight: React.FC<{ night?: number; moon?: number; lamp?: number; dawn?: number; open?: number; holes?: string[] }> = ({ night = 0.8, moon = 1, lamp = 0, dawn = 0, open = 0, holes = [] }) => {
  const w = B.win, c = mix(MOON, DAWN, dawn);
  const dark = Math.max(0, night * (1 - lamp * 0.72) * (1 - dawn * 0.5));
  return (
    <g data-probe="skip">
      <Grade color={mix(DEEP_NIGHT, "#6a5a86", dawn)} k={dark} holes={[open > 0 ? bathroomOpen(open) : "", ...holes].filter(Boolean)} />
      <Glow x={w.x + w.w / 2} y={w.y + w.h / 2} r={300} color={c} o={0.5 * moon * night} />
      <Shaft from={[[w.x, w.y + w.h], [w.x + w.w, w.y + w.h]]} to={[[w.x - 520, B.floor + 330], [w.x - 120, B.floor + 330]]} color={c} o={0.16 * moon * night * (1 - lamp)} />
      <Pool pts={[[w.x - 420, B.floor + 70], [w.x - 150, B.floor + 70], [w.x - 110, B.floor + 380], [w.x - 600, B.floor + 380]]} color={c} o={0.5 * moon * night * (1 - lamp * 0.8)} bars={1} />
      {lamp > 0 ? (
        <g>
          {[-52, 0, 52].map((d) => <Glow key={d} x={B.lamp.x + d} y={B.lamp.y} r={70} color="#fff1c9" o={0.9 * lamp} />)}
          <Glow x={B.lamp.x} y={620} r={780} ry={640} color={LAMP} o={0.34 * lamp} />
          <Pool pts={[[330, B.floor + 20], [900, B.floor + 20], [1010, B.floor + 330], [220, B.floor + 330]]} color={LAMP} o={0.22 * lamp} blur={40} />
        </g>
      ) : null}
    </g>
  );
};
