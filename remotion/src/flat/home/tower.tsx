/**
 * The town's water, as people see it from their street (How Your House Works, the water tower Short, 2026-12-30): the
 * town on its streets with a water tower on four legs on the hill, the pump house by the river, the main under the
 * street feeding each house, and the tower's tank opened up. Flat 2D for a 1080 × 1920 frame, light built in (dawn,
 * day, night), no labels; a figure only from params.fig (`plate`).
 *
 *   TownHill   the town from above its roofs: sky (`dawn` 0..1 sunrise, `night` 0..1 dark with stars), two rows of
 *              houses and their streets, "our" two-story house (`T.house`) in front, the hill on the right with the
 *              tower (`T.tower`) on four steel legs, its ladder and catwalk, the pump house by the river (`T.plant`).
 *              Props: t; lights 0..1 windows lit; outGo 0..1 the windows going out one by one; tankOpen 0..1 the
 *              tank's shell slides away on the water inside; level 0..1 the water in the tank; drain 0..1 water
 *              pouring down the tower's riser; xray 0..1 the buried main seen through the ground, tower → down the
 *              hill → under the street → up into our house; flow 0..1 water moving along it; levelLine 0..1 a band of
 *              light from the tank's water level out across the town; shower 0..1 our house's upstairs window lit and
 *              steaming; steam 0..1 vents steaming on every roof; pumps 0..1 the pump house lit and working; climb 0..1
 *              water moving up the pipe from the plant to the tower.
 *   TankCut    the tank on its riser, close, opened up: the steel shell, the water inside at `level`, the riser down
 *              the middle with a maker's plate (`plate` text from params.fig, `sub` fine print), one cubic foot of the
 *              water lit (`cube` 0..1), `press` 0..1 water pushed down the riser, `open` 0..1 the shell sliding off.
 *   StreetMain the ground cut along the service line, front lawn to street: our basement wall on the left, the lawn,
 *              the sidewalk with the curb-stop box, the street with a car, and under them the service pipe from the
 *              house to the curb stop and on to the big main under the street (seen end on), more service lines
 *              branching off it toward the next houses. Props: t; lift 0..1 the lawn rising off like a lid; service
 *              0..1 water along the service line; main 0..1 the main's water turning; branch 0..1 the neighbours'
 *              lines; car 0..1 a car rolling over the main.
 *   T          the points a beat needs (tower, house, plant, river, ground line).
 */
import React from "react";
import { Block, Glow, INK, rng, shade } from "../kit";
import { Pipe, Soil } from "../house";
import { COPPER, WATER } from "./pipe";
import { Steam } from "./effects";
import { clamp01, mix } from "./light";

export const T = {
  ground: 1180,
  tower: { x: 800, base: 900, tankY: 440, rx: 175, ry: 120 },
  house: { x: 300, y: 1330, w: 250, h: 240 },
  plant: { x: 40, y: 1500, w: 230, h: 150 },
  river: 1580,
  hill: [[430, 1180], [600, 1000], [760, 905], [900, 900], [1080, 960], [1300, 1060]] as [number, number][],
};
export const townGeo = T;

const SKY_DAY = ["#8fc5ef", "#d4ecfb"], SKY_DAWN = ["#5a6aa8", "#f3a986"], SKY_NIGHT = ["#0d1430", "#24305c"];
const STEEL = "#9aa7b4", STEEL_D = "#6d7a88";
const ROOFS = ["#6b4a3a", "#3f4a5c", "#7c3b33", "#4d5a4a", "#5b5470"], SIDING = ["#e7dcc6", "#c9d6e3", "#e9c9a6", "#d8e3cf", "#efe7da"];
const c01 = clamp01;

const hillPath = (): string => `M-400,${T.ground} L${T.hill.map((p) => p.join(",")).join(" L")} L1480,${T.ground + 40} L1480,2400 L-400,2400 Z`;

/** One house seen from the street: siding, a roof, a door, windows (`lit`), a roof vent that can steam. */
const House: React.FC<{ x: number; y: number; w: number; h: number; i: number; lit: number; t: number; steam?: number; two?: boolean; glowWin?: number }> = ({ x, y, w, h, i, lit, t, steam = 0, two = false, glowWin = 0 }) => {
  const roofH = h * 0.42, wall = SIDING[i % SIDING.length]!, roof = ROOFS[i % ROOFS.length]!;
  const winW = w * 0.2, winH = h * (two ? 0.17 : 0.24), rows = two ? [y - h * 0.82, y - h * 0.46] : [y - h * 0.55];
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={wall} stroke={INK} strokeWidth={5} />
      <path d={`M${x - 16},${y - h + 2} L${x + w / 2},${y - h - roofH} L${x + w + 16},${y - h + 2} Z`} fill={roof} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={x + w * 0.66} y={y - h - roofH * 0.62} width={w * 0.08} height={roofH * 0.34} fill="#7b7f86" stroke={INK} strokeWidth={4} />
      {steam > 0 ? <Steam x={x + w * 0.7} y={y - h - roofH * 0.62} t={t + i * 13} h={110 + 40 * steam} k={steam} s={0.7} /> : null}
      {rows.map((ry, r) => [0, 1].map((c) => {
        const wx = x + w * (c ? 0.66 : 0.14), g = r === 0 && c === 0 ? Math.max(lit, glowWin) : lit;
        return <rect key={`${r}${c}`} x={wx} y={ry} width={winW} height={winH} fill={mix("#3a4a66", "#ffd98a", g)} stroke={INK} strokeWidth={4} />;
      }))}
      {glowWin > 0 ? <Glow x={x + w * 0.24} y={rows[0]! + winH / 2} r={70} color="#ffe2a0" o={0.6 * glowWin} /> : null}
      <rect x={x + w * 0.42} y={y - h * 0.34} width={w * 0.16} height={h * 0.34} fill={shade(roof, 0.1)} stroke={INK} strokeWidth={4} />
      <rect x={x} y={y} width={w} height={8} fill="#000" opacity={0.18} />
    </g>
  );
};

/** The water tower: four legs with cross bracing, a ladder, the riser, the tank with its catwalk and roof. */
const Tower: React.FC<{ t: number; open: number; level: number; drain: number; climb: number }> = ({ t, open, level, drain, climb }) => {
  const W = T.tower, top = W.tankY + W.ry * 0.55, legX = [W.x - 150, W.x - 60, W.x + 60, W.x + 150];
  const wl = W.tankY + W.ry - 2 * W.ry * c01(level) * 0.92, run = Math.max(drain, climb);
  const footX = (lx: number) => lx + (lx - W.x) * 0.25, topX = (lx: number) => W.x + (lx - W.x) * 0.72;
  return (
    <g>
      {legX.map((lx, i) => <path key={i} d={`M${footX(lx)},${W.base} L${topX(lx)},${top}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />)}
      {legX.map((lx, i) => <path key={`s${i}`} d={`M${footX(lx)},${W.base} L${topX(lx)},${top}`} stroke={i % 3 ? STEEL_D : STEEL} strokeWidth={12} strokeLinecap="round" />)}
      {[0.3, 0.62].map((k) => {
        const y = W.base - (W.base - top) * k, half = 150 * (1.25 - 0.53 * k), y2 = W.base - (W.base - top) * (k + 0.32), half2 = 150 * (1.25 - 0.53 * (k + 0.32));
        return <g key={k}><line x1={W.x - half} y1={y} x2={W.x + half} y2={y} stroke={STEEL_D} strokeWidth={7} /><line x1={W.x - half} y1={y} x2={W.x + half2} y2={y2} stroke={STEEL_D} strokeWidth={4} /><line x1={W.x + half} y1={y} x2={W.x - half2} y2={y2} stroke={STEEL_D} strokeWidth={4} /></g>;
      })}
      <rect x={W.x - 22} y={top} width={44} height={W.base - top} fill={STEEL} stroke={INK} strokeWidth={5} />
      {run > 0 ? <g data-probe="skip">
        <rect x={W.x - 12} y={top} width={24} height={W.base - top} fill={WATER} opacity={0.4 + 0.5 * run} />
        {Array.from({ length: 6 }, (_, i) => { const u = ((((drain >= climb ? 1 : -1) * t) / 26 + i / 6) % 1 + 1) % 1; return <rect key={i} x={W.x - 7} y={top + u * (W.base - top - 40)} width={14} height={34} rx={7} fill="#dff0ff" opacity={0.85 * run} />; })}
      </g> : null}
      <line x1={W.x + 40} y1={W.base} x2={W.x + 40} y2={top} stroke={INK} strokeWidth={4} /><line x1={W.x + 58} y1={W.base} x2={W.x + 58} y2={top} stroke={INK} strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => { const y = top + 20 + i * ((W.base - top - 30) / 12); return <line key={i} x1={W.x + 40} x2={W.x + 58} y1={y} y2={y} stroke={INK} strokeWidth={3} />; })}
      <defs>
        <clipPath id="tw-tank"><ellipse cx={W.x} cy={W.tankY} rx={W.rx} ry={W.ry} /></clipPath>
        <linearGradient id="tw-shell" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c7d2dc" /><stop offset="0.45" stopColor="#eef3f7" /><stop offset="1" stopColor="#8e9cab" /></linearGradient>
      </defs>
      <ellipse cx={W.x} cy={W.tankY} rx={W.rx} ry={W.ry} fill="#2d3846" stroke={INK} strokeWidth={6} />
      <g clipPath="url(#tw-tank)" data-probe="skip">
        <rect x={W.x - W.rx} y={wl} width={W.rx * 2} height={W.ry * 2 + 20} fill={WATER} opacity={0.9} />
        <path d={`M${W.x - W.rx},${wl} ${Array.from({ length: 8 }, (_, i) => `L${W.x - W.rx + i * 50},${(wl + 4 * Math.sin(i + t / 8)).toFixed(1)}`).join(" ")}`} fill="none" stroke="#dff0ff" strokeWidth={5} />
        <g transform={`translate(${W.rx * 2.2 * c01(open)} 0)`}>
          <ellipse cx={W.x} cy={W.tankY} rx={W.rx} ry={W.ry} fill="url(#tw-shell)" />
          {[-0.5, 0, 0.5].map((k) => <line key={k} x1={W.x - W.rx} y1={W.tankY + k * W.ry} x2={W.x + W.rx} y2={W.tankY + k * W.ry} stroke="#9aa6b3" strokeWidth={3} />)}
        </g>
      </g>
      <ellipse cx={W.x} cy={W.tankY} rx={W.rx} ry={W.ry} fill="none" stroke={INK} strokeWidth={6} />
      <rect x={W.x - W.rx - 20} y={W.tankY + 8} width={W.rx * 2 + 40} height={10} fill={STEEL_D} stroke={INK} strokeWidth={4} />
      {Array.from({ length: 9 }, (_, i) => { const x = W.x - W.rx - 18 + i * ((W.rx * 2 + 36) / 8); return <line key={i} x1={x} y1={W.tankY + 8} x2={x} y2={W.tankY - 30} stroke={INK} strokeWidth={3} />; })}
      <line x1={W.x - W.rx - 20} y1={W.tankY - 30} x2={W.x + W.rx + 20} y2={W.tankY - 30} stroke={INK} strokeWidth={4} />
      <path d={`M${W.x - W.rx * 0.82},${W.tankY - W.ry * 0.58} Q${W.x},${W.tankY - W.ry * 1.55} ${W.x + W.rx * 0.82},${W.tankY - W.ry * 0.58}`} fill="#b9c4cf" stroke={INK} strokeWidth={5} />
      <rect x={W.x - 8} y={W.tankY - W.ry * 1.2} width={16} height={26} fill={STEEL_D} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** The pump house by the river: brick, lit windows, its pumps' wheels turning. */
const PumpHouse: React.FC<{ t: number; pumps: number; night: number }> = ({ t, pumps, night }) => {
  const P = T.plant, win = mix("#30384a", "#ffd27a", Math.max(pumps, 0.15 * (1 - night)));
  return (
    <g>
      <Block x={P.x} y={P.y - P.h} w={P.w} h={P.h} fill="#9c5a44" sw={5} depth={0.12} />
      {Array.from({ length: 6 }, (_, r) => <line key={r} x1={P.x} y1={P.y - P.h + 18 + r * 22} x2={P.x + P.w} y2={P.y - P.h + 18 + r * 22} stroke="#7d4434" strokeWidth={3} />)}
      <path d={`M${P.x - 14},${P.y - P.h} L${P.x + P.w / 2},${P.y - P.h - 60} L${P.x + P.w + 14},${P.y - P.h} Z`} fill="#4a4f5a" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <rect key={i} x={P.x + 24 + i * 66} y={P.y - P.h + 34} width={44} height={56} rx={6} fill={win} stroke={INK} strokeWidth={4} />)}
      {pumps > 0 ? <g data-probe="skip">
        {[0, 1, 2].map((i) => { const cx = P.x + 46 + i * 66, cy = P.y - P.h + 62; return <g key={i} transform={`rotate(${(t * 9 * pumps + i * 40) % 360} ${cx} ${cy})`}><line x1={cx - 16} y1={cy} x2={cx + 16} y2={cy} stroke="#6a4a20" strokeWidth={5} /><line x1={cx} y1={cy - 16} x2={cx} y2={cy + 16} stroke="#6a4a20" strokeWidth={5} /></g>; })}
        <Glow x={P.x + P.w / 2} y={P.y - P.h + 62} r={150} color="#ffcf7a" o={0.45 * pumps} />
      </g> : null}
      <rect x={P.x + P.w / 2 - 30} y={P.y - 70} width={60} height={70} fill="#5a3a2c" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** where the buried main runs: from the tower's foot down the hill, under the street, into our house and up it */
export const townMain = (): [number, number][] => {
  const H = T.house;
  return [[T.tower.x, T.tower.base + 40], [T.tower.x - 70, T.ground + 30], [620, T.ground + 210], [H.x + H.w * 0.75, T.ground + 220], [H.x + H.w * 0.75, H.y - H.h * 0.72]];
};

export type TownHillProps = {
  t: number; dawn?: number; night?: number; lights?: number; outGo?: number; tankOpen?: number; level?: number; drain?: number; xray?: number;
  flow?: number; levelLine?: number; shower?: number; steam?: number; pumps?: number; climb?: number;
};

export const TownHill: React.FC<TownHillProps> = ({ t, dawn = 0, night = 0, lights = 0, outGo = 0, tankOpen = 0, level = 0.85, drain = 0, xray = 0, flow = 0, levelLine = 0, shower = 0, steam = 0, pumps = 0, climb = 0 }) => {
  const R = rng("town"), nightK = c01(night), dawnK = c01(dawn) * (1 - nightK);
  const top = mix(mix(SKY_DAY[0]!, SKY_DAWN[0]!, dawnK), SKY_NIGHT[0]!, nightK), bot = mix(mix(SKY_DAY[1]!, SKY_DAWN[1]!, dawnK), SKY_NIGHT[1]!, nightK);
  const back = Array.from({ length: 9 }, (_, i) => ({ x: -300 + i * 150 + R() * 30, y: 1160 + R() * 14, w: 120 + R() * 30, h: 90 + R() * 30 }));
  const front = Array.from({ length: 6 }, (_, i) => ({ x: -320 + i * 270 + R() * 20, y: 1330 + R() * 10, w: 200 + R() * 30, h: 170 + R() * 40 }));
  const stars = Array.from({ length: 40 }, () => ({ x: -200 + R() * 1480, y: -200 + R() * 900, r: 2 + R() * 3 }));
  const lit = (i: number, n: number) => c01(lights) * (1 - c01(outGo * (n + 1) - i));
  const wl = T.tower.tankY + T.tower.ry - 2 * T.tower.ry * c01(level) * 0.92;
  const groundC = mix(mix("#7fae5a", "#6f8a6a", dawnK), "#1f2b33", nightK * 0.8), lawnC = mix("#93b36c", "#24312c", nightK * 0.85);
  return (
    <g>
      <defs><linearGradient id="tw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
      <rect x={-400} y={-400} width={1880} height={1700} fill="url(#tw-sky)" />
      {dawnK > 0 ? <Glow x={180} y={1060} r={420} color="#ffcf8a" o={0.55 * dawnK} /> : null}
      {nightK > 0 ? stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#ffffff" opacity={nightK * (0.4 + 0.5 * Math.abs(Math.sin(t / 20 + i)))} />) : null}
      {nightK > 0 ? <circle cx={180} cy={180} r={60} fill="#f2f0dc" opacity={nightK} /> : null}
      <path d="M-400,1060 Q 0,960 400,1040 T 1480,1000 L1480,1300 L-400,1300 Z" fill={mix("#8fb2a0", "#2a3644", nightK)} opacity={0.8} />
      <path d={hillPath()} fill={groundC} stroke={INK} strokeWidth={5} />
      {Array.from({ length: 7 }, (_, i) => { const x = 540 + i * 100, y = 1010 + Math.abs(i - 3) * 22; return <g key={i}><rect x={x - 5} y={y - 10} width={10} height={36} fill="#5a3f2c" /><circle cx={x} cy={y - 30} r={34} fill={mix("#4f8a4a", "#1b3226", nightK)} stroke={INK} strokeWidth={4} /></g>; })}
      <Tower t={t} open={tankOpen} level={level} drain={drain} climb={climb} />
      {levelLine > 0 ? <g data-probe="skip" opacity={c01(levelLine)}>
        <rect x={T.tower.x - T.tower.rx - (T.tower.x - T.tower.rx + 400) * c01(levelLine * 1.3)} y={wl - 30} width={(T.tower.x - T.tower.rx + 400) * c01(levelLine * 1.3)} height={60} fill="#bfe6ff" opacity={0.18} />
        <rect x={T.tower.x - T.tower.rx - (T.tower.x - T.tower.rx + 400) * c01(levelLine * 1.3)} y={wl - 7} width={(T.tower.x - T.tower.rx + 400) * c01(levelLine * 1.3)} height={14} fill="#e6f6ff" opacity={0.9} />
      </g> : null}
      <rect x={-400} y={T.ground} width={1880} height={1200} fill={lawnC} />
      <path d={hillPath()} fill={groundC} />
      <rect x={-400} y={1196} width={1000} height={26} fill={mix("#7b7f86", "#2a2e36", nightK)} />
      {back.map((h, i) => <House key={`b${i}`} {...h} i={i + 3} lit={lit(i, 9)} t={t} steam={steam} />)}
      <rect x={-400} y={1352} width={1880} height={70} fill={mix("#6f737a", "#22262d", nightK)} stroke={INK} strokeWidth={4} />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-380 + i * 190} y={1384} width={80} height={6} fill="#f2e7b8" opacity={0.8} />)}
      {front.map((h, i) => i === 2 ? null : <House key={`f${i}`} {...h} i={i} lit={lit(i, 6)} t={t} steam={steam} />)}
      <House x={T.house.x} y={T.house.y} w={T.house.w} h={T.house.h} i={1} lit={lit(2, 6)} t={t} steam={Math.max(steam, shower)} two glowWin={shower} />
      {xray > 0 ? <g data-probe="skip" opacity={c01(xray)}><Pipe points={townMain()} w={26} color="#8fa3b5" k={flow > 0 ? 1 : 0} flow={flow} t={t} round={30} glow={1} /></g> : null}
      <rect x={-400} y={T.river - 40} width={1880} height={600} fill={mix("#4f8fbf", "#18273d", nightK)} />
      {Array.from({ length: 8 }, (_, i) => { const x = -300 + ((i * 190 + t * 2) % 1600); return <line key={i} x1={x} y1={T.river + (i % 3) * 40} x2={x + 70} y2={T.river + (i % 3) * 40} stroke="#cfe6ff" strokeWidth={4} opacity={0.6} />; })}
      <rect x={-400} y={T.river - 70} width={1880} height={34} fill={groundC} />
      <PumpHouse t={t} pumps={pumps} night={nightK} />
      {climb > 0 || pumps > 0 ? <Pipe points={[[T.plant.x + T.plant.w, T.plant.y - 50], [470, T.ground + 90], [T.tower.x - 40, T.tower.base + 10]]} w={24} color="#8fa3b5" k={climb > 0 ? 1 : 0} flow={climb > 0 ? 1 : 0} t={t} round={40} opacity={0.9} /> : null}
      {nightK > 0 ? <rect x={-400} y={-400} width={1880} height={2800} fill="#0b1230" opacity={0.22 * nightK} /> : null}
    </g>
  );
};

/** The maker's plate on the tank's riser, centred at (x, y): `text` from params.fig, `sub` fine print. */
export const TankPlate: React.FC<{ x: number; y: number; text: string; sub?: string }> = ({ x, y, text, sub }) => (
  <g>
    <rect x={x - 200} y={y - 90} width={400} height={180} rx={14} fill="#d9c27a" stroke={INK} strokeWidth={6} />
    <rect x={x - 186} y={y - 76} width={372} height={152} rx={10} fill="none" stroke="#a88c3e" strokeWidth={4} />
    {[[-170, -60], [170, -60], [-170, 62], [170, 62]].map(([dx, dy], i) => <circle key={i} cx={x + dx!} cy={y + dy!} r={7} fill="#8c7432" />)}
    <text x={x} y={y - 4} fontFamily="Poppins" fontWeight={800} fontSize={64} textAnchor="middle" fill={INK}>{text}</text>
    {sub ? <text x={x} y={y + 50} fontFamily="Poppins" fontWeight={600} fontSize={30} textAnchor="middle" fill="#4a3d1c" data-probe="skip">{sub}</text> : null}
  </g>
);

export const TankCut: React.FC<{ t: number; open?: number; level?: number; cube?: number; press?: number; plate?: string; sub?: string }> = ({ t, open = 1, level = 0.85, cube = 0, press = 0, plate, sub }) => {
  const cx = 540, cy = 600, rx = 420, ry = 320, wl = cy + ry - 2 * ry * c01(level) * 0.92, top = cy + ry * 0.7;
  return (
    <g>
      <defs>
        <linearGradient id="tc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7c86b8" /><stop offset="1" stopColor="#f2b08e" /></linearGradient>
        <clipPath id="tc-in"><ellipse cx={cx} cy={cy} rx={rx - 14} ry={ry - 14} /></clipPath>
        <linearGradient id="tc-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#62c3ff" /><stop offset="1" stopColor="#1d5d97" /></linearGradient>
        <linearGradient id="tc-shell" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c7d2dc" /><stop offset="0.45" stopColor="#eef3f7" /><stop offset="1" stopColor="#8e9cab" /></linearGradient>
      </defs>
      <rect x={-400} y={-400} width={1880} height={2800} fill="url(#tc-sky)" />
      {Array.from({ length: 12 }, (_, i) => <g key={i}><rect x={-300 + i * 140} y={1600 + (i % 3) * 24} width={110} height={70} fill="#5d6a86" opacity={0.75} /><path d={`M${-310 + i * 140},${1602 + (i % 3) * 24} L${-245 + i * 140},${1560 + (i % 3) * 24} L${-180 + i * 140},${1602 + (i % 3) * 24} Z`} fill="#46506a" opacity={0.75} /></g>)}
      {[-300, -110, 110, 300].map((d) => <line key={d} x1={cx + d * 0.8} y1={top} x2={cx + d * 1.3} y2={2300} stroke={INK} strokeWidth={30} />)}
      {[-300, -110, 110, 300].map((d) => <line key={`s${d}`} x1={cx + d * 0.8} y1={top} x2={cx + d * 1.3} y2={2300} stroke={STEEL} strokeWidth={18} />)}
      <line x1={cx - 350} y1={1480} x2={cx + 350} y2={1480} stroke={STEEL_D} strokeWidth={10} />
      <rect x={cx - 50} y={top - 40} width={100} height={2300} fill={STEEL} stroke={INK} strokeWidth={6} />
      <rect x={cx - 30} y={top - 40} width={60} height={2300} fill={WATER} opacity={0.35 + 0.5 * c01(press)} />
      {press > 0 ? <g data-probe="skip">{Array.from({ length: 8 }, (_, i) => { const u = (t / 22 + i / 8) % 1; return <rect key={i} x={cx - 16} y={top + u * 1100} width={32} height={70} rx={16} fill="#dff0ff" opacity={0.9 * c01(press)} />; })}</g> : null}
      {plate ? <TankPlate x={cx} y={top + 300} text={plate} sub={sub} /> : null}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#2d3846" stroke={INK} strokeWidth={8} />
      <g clipPath="url(#tc-in)" data-probe="skip">
        <rect x={cx - rx} y={wl} width={rx * 2} height={ry * 2 + 40} fill="url(#tc-w)" />
        <path d={`M${cx - rx},${wl} ${Array.from({ length: 18 }, (_, i) => `L${cx - rx + i * 50},${(wl + 7 * Math.sin(i * 0.9 + t / 7)).toFixed(1)}`).join(" ")}`} fill="none" stroke="#e6f6ff" strokeWidth={6} />
        {Array.from({ length: 14 }, (_, i) => { const x = cx - rx + 40 + ((i * 97) % (rx * 2 - 80)), y = wl + 40 + ((i * 61 + t * 1.5) % Math.max(20, cy + ry - wl - 60)); return <circle key={i} cx={x} cy={y} r={5} fill="#dff0ff" opacity={0.35} />; })}
        {cube > 0 ? <g opacity={c01(cube * 1.5)} transform={`translate(${cx - 75} ${wl + 70 + 18 * Math.sin(t / 12)})`}>
          <path d="M0,30 L30,0 L150,0 L150,120 L120,150 L0,150 Z" fill="#bfe9ff" opacity={0.4} stroke="#ffffff" strokeWidth={5} />
          <path d="M0,30 L120,30 L150,0 M120,30 L120,150" fill="none" stroke="#ffffff" strokeWidth={5} />
          <Glow x={75} y={75} r={130} color="#bfe9ff" o={0.5 * cube} />
        </g> : null}
        <g transform={`translate(${-rx * 2.3 * c01(open)} 0)`}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#tc-shell)" />
          {[-0.6, -0.2, 0.2, 0.6].map((k) => <line key={k} x1={cx - rx} y1={cy + k * ry} x2={cx + rx} y2={cy + k * ry} stroke="#9aa6b3" strokeWidth={4} />)}
          {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={cx - rx + 60 + i * 80} cy={cy - 0.2 * ry} r={5} fill="#7d8996" />)}
        </g>
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={8} />
      <rect x={cx - rx - 40} y={cy + 20} width={rx * 2 + 80} height={20} fill={STEEL_D} stroke={INK} strokeWidth={5} />
      {Array.from({ length: 15 }, (_, i) => { const x = cx - rx - 36 + i * ((rx * 2 + 72) / 14); return <line key={i} x1={x} y1={cy + 20} x2={x} y2={cy - 60} stroke={INK} strokeWidth={5} />; })}
      <line x1={cx - rx - 40} y1={cy - 60} x2={cx + rx + 40} y2={cy - 60} stroke={INK} strokeWidth={6} />
      <path d={`M${cx - rx * 0.82},${cy - ry * 0.58} Q${cx},${cy - ry * 1.5} ${cx + rx * 0.82},${cy - ry * 0.58}`} fill="#b9c4cf" stroke={INK} strokeWidth={7} />
    </g>
  );
};

export const StreetMain: React.FC<{ t: number; lift?: number; service?: number; main?: number; branch?: number; car?: number }> = ({ t, lift = 0, service = 0, main = 0, branch = 0, car = 0 }) => {
  const G = 620, wallX = 140, curb = 640, mc: [number, number] = [860, 1120];
  return (
    <g>
      <defs><linearGradient id="sm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d7fb6" /><stop offset="1" stopColor="#f5b78f" /></linearGradient></defs>
      <rect x={-400} y={-400} width={1880} height={G + 400} fill="url(#sm-sky)" />
      {Array.from({ length: 5 }, (_, i) => <g key={i}>
        <rect x={380 + i * 220} y={G - 190} width={170} height={150} fill={SIDING[(i + 2) % 5]} stroke={INK} strokeWidth={4} />
        <path d={`M${366 + i * 220},${G - 188} L${465 + i * 220},${G - 260} L${564 + i * 220},${G - 188} Z`} fill={ROOFS[(i + 1) % 5]} stroke={INK} strokeWidth={4} />
        <rect x={400 + i * 220} y={G - 160} width={40} height={40} fill="#ffd98a" stroke={INK} strokeWidth={3} />
      </g>)}
      <rect x={-400} y={-300} width={wallX + 400} height={G + 300} fill="#e7dcc6" stroke={INK} strokeWidth={5} />
      <rect x={-60} y={G - 330} width={130} height={170} fill="#ffd98a" stroke={INK} strokeWidth={5} />
      <Soil x={-400} y={G} w={1880} h={1500} t={t} seed="street-soil" roots={false} grass={false} />
      <rect x={wallX - 70} y={G} width={70} height={720} fill="#bdb6ab" stroke={INK} strokeWidth={5} />
      <rect x={-400} y={G} width={wallX - 70 + 400} height={720} fill="#3c3a40" />
      <Pipe points={[[wallX - 90, 900], [curb, 930], [mc[0] - 70, 1060]]} w={30} color={COPPER} k={service > 0 ? 1 : 0} flow={service} t={t} round={50} glow={0.8} />
      <rect x={curb - 22} y={G} width={44} height={300} fill="#5d6470" stroke={INK} strokeWidth={5} />
      <rect x={curb - 30} y={900} width={60} height={60} rx={8} fill="#c9a24a" stroke={INK} strokeWidth={5} />
      {branch > 0 ? <g opacity={c01(branch)}>{[0, 1, 2].map((i) => { const hx = 905 + (i - 1) * 220 + 110; return <Pipe key={i} points={[[mc[0] + 80, mc[1] - 40 - i * 26], [hx, mc[1] - 40 - i * 26], [hx, G + 6]]} w={20 - i * 2} color={COPPER} k={c01(branch * 1.4 - i * 0.2)} flow={1} t={t + i * 9} round={30} />; })}</g> : null}
      <circle cx={mc[0]} cy={mc[1]} r={110} fill="#5b6470" stroke={INK} strokeWidth={7} />
      <circle cx={mc[0]} cy={mc[1]} r={86} fill={main > 0 ? WATER : "#2b2f3b"} />
      {main > 0 ? <g data-probe="skip">{[0, 1, 2].map((i) => { const u = (t / 20 + i / 3) % 1; return <circle key={i} cx={mc[0]} cy={mc[1]} r={10 + 70 * u} fill="none" stroke="#dff0ff" strokeWidth={5} opacity={(1 - u) * main} />; })}</g> : null}
      <g transform={`translate(0 ${-220 * c01(lift)}) rotate(${-6 * c01(lift)} ${wallX} ${G})`}>
        <rect x={wallX} y={G - 34} width={curb - wallX - 60} height={110} fill="#6b4a32" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 9 }, (_, i) => <path key={`r${i}`} d={`M${wallX + 30 + i * 46},${G + 10} q ${6 - (i % 3) * 6},30 ${-4 + (i % 2) * 8},${50 + (i % 3) * 10}`} fill="none" stroke="#d9c79a" strokeWidth={3} />)}
        <rect x={wallX} y={G - 34} width={curb - wallX - 60} height={44} fill="#5f9a46" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${wallX + 10 + i * 28},${G - 34} l6,-18 l6,18`} fill="#7cbf5a" stroke={INK} strokeWidth={2} />)}
      </g>
      <rect x={curb - 60} y={G - 22} width={130} height={32} fill="#c9c5bc" stroke={INK} strokeWidth={5} />
      <rect x={curb + 70} y={G - 10} width={900} height={24} fill="#4a4e56" stroke={INK} strokeWidth={5} />
      {car > 0 ? <g transform={`translate(${1300 - 1250 * c01(car)} ${G - 100})`}>
        <rect x={0} y={20} width={260} height={70} rx={20} fill="#c94a3a" stroke={INK} strokeWidth={5} />
        <path d="M50,20 L90,-30 L190,-30 L220,20 Z" fill="#e2675a" stroke={INK} strokeWidth={5} />
        <rect x={100} y={-20} width={70} height={36} fill="#bfe0ff" stroke={INK} strokeWidth={3} />
        {[60, 200].map((x) => <circle key={x} cx={x} cy={92} r={26} fill="#22262d" stroke={INK} strokeWidth={4} />)}
      </g> : null}
    </g>
  );
};
