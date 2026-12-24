// "If Your Country Is Too Low, It's Deleted": the high villages that still go under. One mountain shelf, three places
// (`params.variant`): a cliff-top town of mud tower houses (Yemen), a stone village with a church and a ski lift in the
// Pyrenees (Andorra), and round thatched huts with a shepherd and ponies above the clouds (Lesotho). The roofs stand
// at the country's own height; the red floor line hangs just over them and the water climbs the cliff on the `rise`
// acts. The country's figure is on a height post, the miss on a measuring stick (`params.fig`).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng, shade } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Bubbles, Cloud, FlagPole, FloorLine, GapStick, HeightPost, Sky, Water, clamp01, ease, fOf, kAct, level, on, zoomOf, type Any, type M } from "./props";

const SHELF = 640, BOTTOM = 1060;
type S = { m: M; acts: Any[]; roof: number; wy: number };

/** Tall mud tower houses with white window trims, lamps on; a goat on the wall, a villager on the top stair. */
const Towers: React.FC<S> = ({ m, acts, roof, wy }) => {
  const r = rng("yemen24");
  const hs = [210, 250, SHELF - roof, 230, 270, 200];
  const crumble = m.t - fOf(m, acts, "crumble");
  const vk = kAct(m, acts, "villager", 12);
  return (
    <g>
      {hs.map((h, i) => {
        const x = 700 + i * 150, k = m.pop(fOf(m, acts, "houses") + i * 3), w = 118;
        if (k <= 0) return null;
        const dark = wy < SHELF - h + 40;
        return (
          <g key={i} transform={`translate(0 ${(1 - k) * 120})`} opacity={clamp01(k * 2)}>
            <rect x={x} y={SHELF - h} width={w} height={h} fill={shade("#b98a5c", (i % 2) * -0.08)} stroke={INK} strokeWidth={6} />
            <path d={`M${x},${SHELF - h} ${Array.from({ length: 6 }, (_, j) => `l${w / 12},-12 l${w / 12},12`).join(" ")}`} fill="#fbf4e2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            {Array.from({ length: Math.floor(h / 62) }, (_, j) => [0, 1].map((c) => (
              <g key={`${j}${c}`}><rect x={x + 18 + c * 54} y={SHELF - h + 30 + j * 60} width={28} height={36} rx={12} fill={dark || r() < 0.2 ? "#3b2f2a" : Math.sin(m.t / 9 + i + j) > -0.6 ? "#ffd84a" : "#f2b544"} stroke="#fbf4e2" strokeWidth={5} /></g>
            )))}
          </g>
        );
      })}
      {on(m, acts, "goat") ? (() => { const x = 640 + (((m.t - fOf(m, acts, "goat")) * 1.6) % 120), y = SHELF - 4; return <g opacity={wy < SHELF - 40 ? 0 : 1}><ellipse cx={x} cy={y - 30} rx={24} ry={15} fill="#f4e9cf" stroke={INK} strokeWidth={4} /><circle cx={x + 24} cy={y - 42} r={10} fill="#f4e9cf" stroke={INK} strokeWidth={4} /><path d={`M${x + 26},${y - 52} l6,-12 M${x + 20},${y - 52} l-2,-12`} stroke={INK} strokeWidth={4} strokeLinecap="round" />{[-12, 12].map((dx) => <line key={dx} x1={x + dx} y1={y - 16} x2={x + dx + Math.sin(m.t / 4) * 4} y2={y} stroke={INK} strokeWidth={5} strokeLinecap="round" />)}</g>; })() : null}
      {/* the stair down the cliff and the villager testing the water from its top step */}
      {[0, 1, 2, 3].map((i) => (crumble > 0 && i === 3 ? <g key={i}>{[0, 1, 2].map((j) => <rect key={j} x={1610 + j * 20} y={SHELF + i * 34 + crumble * (3 + j)} width={18} height={14} fill="#a8977f" stroke={INK} strokeWidth={3} opacity={Math.max(0, 1 - crumble / 30)} />)}</g>
        : <rect key={i} x={1600 + i * 4} y={SHELF + i * 34} width={70} height={34} fill="#a8977f" stroke={INK} strokeWidth={5} />))}
      {vk > 0 ? <Char x={1640 - (crumble > 0 ? Math.min(60, crumble * 4) : 0)} y={SHELF + 2 - (crumble > 0 && crumble < 14 ? Math.sin((crumble / 14) * Math.PI) * 50 : 0)} s={62 * ease(vk)} outfit="kurta" top="#f4e9cf" face={crumble > 0 ? "shock" : "worried"} armL={[30, 10]} armR={[40 + m.wave(20, 10), 0]} /> : null}
    </g>
  );
};

/** Stone houses, a church tower whose top is the country's height, a ski lift and pines. */
const Pyrenees: React.FC<S> = ({ m, acts, roof }) => {
  const k0 = fOf(m, acts, "houses");
  return (
    <g>
      <path d={`M1250,${SHELF} L1900,${SHELF - 330} L2300,${SHELF - 200} L2300,${SHELF} Z`} fill="#eef4f6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {on(m, acts, "lift") ? (
        <g>
          <line x1={1300} y1={SHELF - 90} x2={1900} y2={SHELF - 400} stroke={INK} strokeWidth={5} />
          {[1300, 1600, 1890].map((x) => <line key={x} x1={x} y1={SHELF - 90 - ((x - 1300) / 600) * 310} x2={x} y2={SHELF - ((x - 1300) / 600) * 320} stroke={INK} strokeWidth={8} />)}
          {[0, 1, 2].map((i) => { const u = (((m.t - fOf(m, acts, "lift")) / 120 + i / 3) % 1), x = 1300 + 600 * u, y = SHELF - 90 - 310 * u; return <g key={i}><line x1={x} y1={y} x2={x} y2={y + 34} stroke={INK} strokeWidth={4} /><rect x={x - 20} y={y + 34} width={40} height={10} rx={4} fill="#e8453c" stroke={INK} strokeWidth={4} /><circle cx={x} cy={y + 24} r={8} fill="#ffd84a" stroke={INK} strokeWidth={3} /></g>; })}
        </g>
      ) : null}
      {[620, 760, 1090, 1230].map((x, i) => { const k = m.pop(k0 + i * 3); return k > 0 ? <g key={x} transform={`translate(0 ${(1 - k) * 90})`} opacity={clamp01(k * 2)}><rect x={x} y={SHELF - 110} width={130} height={110} fill="#b3aa9a" stroke={INK} strokeWidth={6} /><path d={`M${x - 14},${SHELF - 110} L${x + 65},${SHELF - 170} L${x + 144},${SHELF - 110} Z`} fill="#5b5f6e" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={x + 22} y={SHELF - 80} width={28} height={30} fill="#ffd84a" stroke={INK} strokeWidth={4} /><rect x={x + 82} y={SHELF - 60} width={28} height={60} fill="#7a4a2a" stroke={INK} strokeWidth={4} /></g> : null; })}
      {m.pop(k0 + 12) > 0 ? (
        <g transform={`translate(0 ${(1 - m.pop(k0 + 12)) * 160})`}>
          <rect x={910} y={roof + 70} width={120} height={SHELF - roof - 70} fill="#c2b9a8" stroke={INK} strokeWidth={6} />
          <path d={`M898,${roof + 70} L970,${roof} L1042,${roof + 70} Z`} fill="#5b5f6e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={950} y={roof + 100} width={40} height={56} rx={20} fill="#3b2f2a" stroke={INK} strokeWidth={4} />
          <circle cx={970} cy={roof + 138 + m.wave(16, 4)} r={12} fill="#ffd84a" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {[540, 1400, 1480].map((x, i) => { const sh = on(m, acts, "pines") ? Math.sin((m.t - fOf(m, acts, "pines")) / 2) * 6 * Math.max(0, 1 - (m.t - fOf(m, acts, "pines")) / 30) : 0; return <g key={x} transform={`rotate(${sh} ${x} ${SHELF})`}><rect x={x - 7} y={SHELF - 30} width={14} height={30} fill="#5b3a24" stroke={INK} strokeWidth={4} />{[0, 1, 2].map((j) => <path key={j} d={`M${x - 46 + j * 8},${SHELF - 30 - j * 44} L${x},${SHELF - 110 - j * 44} L${x + 46 - j * 8},${SHELF - 30 - j * 44} Z`} fill={on(m, acts, "pines") && m.t - fOf(m, acts, "pines") > 20 ? "#2f7a4a" : i % 2 ? "#dfeee9" : "#2f7a4a"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}</g>; })}
    </g>
  );
};

/** Round stone huts with thatched hats, a shepherd in a blanket and two ponies, clouds rolling past below the cliff. */
const Lesotho: React.FC<S> = ({ m, acts, roof, wy }) => {
  const pk = kAct(m, acts, "ponies", 18), swim = wy < SHELF - 20;
  const walk = (m.t - fOf(m, acts, "ponies")) * 0.9;
  return (
    <g>
      {on(m, acts, "clouds") ? [0, 1, 2].map((i) => <Cloud key={i} x={-200 + i * 420 + (m.t - fOf(m, acts, "clouds")) * (1.2 + i * 0.5)} y={SHELF + 190 + i * 40} s={1.5} t={0} o={0.92} />) : null}
      {[700, 880, 1090, 1290].map((x, i) => {
        const k = m.pop(fOf(m, acts, "houses") + i * 3), h = i === 2 ? SHELF - roof - 70 : 84;
        return k > 0 ? (
          <g key={x} transform={`translate(0 ${(1 - k) * 90})`} opacity={clamp01(k * 2)}>
            <rect x={x - 60} y={SHELF - h} width={120} height={h} rx={10} fill="#b9a98f" stroke={INK} strokeWidth={6} />
            {Array.from({ length: 6 }, (_, j) => <rect key={j} x={x - 50 + (j % 3) * 36} y={SHELF - h + 14 + Math.floor(j / 3) * 30} width={28} height={16} rx={5} fill="#a8977f" stroke={INK} strokeWidth={2} opacity={0.7} />)}
            <path d={`M${x - 78},${SHELF - h} L${x},${SHELF - h - 70} L${x + 78},${SHELF - h} Z`} fill="#d9b25a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <circle cx={x} cy={SHELF - h - 72} r={8} fill="#8a6a3a" stroke={INK} strokeWidth={4} />
            <rect x={x - 16} y={SHELF - 54} width={32} height={54} rx={12} fill="#5b3a24" stroke={INK} strokeWidth={4} />
          </g>
        ) : null;
      })}
      {pk > 0 ? (
        <g transform={`translate(${(1 - ease(pk)) * 500} 0)`}>
          {[0, 1].map((i) => { const x = 1470 - i * 120 - Math.min(110, walk), y = swim ? wy + 14 + Math.sin(m.t / 6 + i) * 5 : SHELF; return (
            <g key={i}><ellipse cx={x} cy={y - 46} rx={44} ry={24} fill={i ? "#8a5a3a" : "#5b4636"} stroke={INK} strokeWidth={5} />
              <path d={`M${x - 34},${y - 56} q-14,-16 -22,-26`} fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" /><ellipse cx={x - 64} cy={y - 86} rx={22} ry={14} fill={i ? "#8a5a3a" : "#5b4636"} stroke={INK} strokeWidth={5} />
              {swim ? null : [-28, -10, 14, 30].map((dx, j) => <line key={dx} x1={x + dx} y1={y - 26} x2={x + dx + Math.sin(m.t / 5 + j) * 6} y2={y} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
              {on(m, acts, "lamb") && i === 0 ? <g><ellipse cx={x + 6} cy={y - 78} rx={18} ry={13} fill="#ffffff" stroke={INK} strokeWidth={4} /><circle cx={x - 12} cy={y - 86} r={8} fill="#3b2f2a" /></g> : null}
            </g>); })}
          <Char x={1560 - Math.min(110, walk)} y={swim ? wy + 40 : SHELF + 2} s={78} outfit="kurta" top="#c8553d" hat="#d9b25a" face={swim ? "shock" : "happy"} armL={[40, 0]} armR={on(m, acts, "lamb") ? [110, -40] : [20 + m.wave(30, 10), 8]} />
        </g>
      ) : null}
    </g>
  );
};

const Highland: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const acts: Any[] = P.acts ?? [];
  const variant = String(P.variant);
  const roof = variant === "lesotho" ? 430 : 350;             // the tallest roof: the country's own height
  const LINE = variant === "lesotho" ? 300 : roof - 20;       // the floor line just over it
  const k = level(m, acts, 0, "rise", 40);
  const wy = BOTTOM - (BOTTOM - LINE) * k;
  const S: S = { m, acts, roof, wy };
  return (
    <Stage p={p} bg="#a9dcef" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={1010 + m.wave(210, 12)} cy={540 + m.wave(170, 5)}>
        <Sky t={m.t} high={0.5} />
        <path d="M-200,900 L200,470 L420,640 L700,380 L1000,620 L1300,400 L1700,610 L2200,430 L2200,1300 L-200,1300 Z" fill="#a9c1c9" opacity={0.75} />
        {/* the shelf and its cliff */}
        <path d={`M440,${BOTTOM + 200} L470,${SHELF + 60} L520,${SHELF} L1760,${SHELF} L1840,${SHELF + 90} L1900,${BOTTOM + 200} Z`} fill={variant === "lesotho" ? "#7fa85a" : variant === "pyrenees" ? "#dfe8e6" : "#c9a877"} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M470,${SHELF + 60} L1840,${SHELF + 90} L1900,${BOTTOM + 200} L440,${BOTTOM + 200} Z`} fill="#8f7d66" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={520 + i * 150} y1={SHELF + 110 + (i % 3) * 60} x2={600 + i * 150} y2={SHELF + 120 + (i % 3) * 60} stroke={INK} strokeWidth={4} opacity={0.3} />)}
        {variant === "lesotho" ? <Lesotho {...S} /> : variant === "pyrenees" ? <Pyrenees {...S} /> : <Towers {...S} />}
        {P.flag ? <FlagPole x={variant === "lesotho" ? 1190 : variant === "pyrenees" ? 1130 : 1410} y={SHELF} h={SHELF - roof + 110} w={110} name={P.flag} k={kAct(m, acts, "flag", 18)} down={clamp01((roof + 20 - wy) / 60)} /> : null}
        <HeightPost x={600} y={SHELF} h={150} text={P.fig?.mean ?? ""} k={kAct(m, acts, "post", 12)} hit={fOf(m, acts, "post")} />
        <Water y={wy} t={m.t} amp={9} />
        {on(m, acts, "rope") || on(m, acts, "gap") ? <FloorLine y={LINE} t={m.t} k={Math.max(kAct(m, acts, "rope", 20), kAct(m, acts, "gap", 20))} tagX={-900} /> : null}
        <GapStick x={420} y1={LINE} y2={roof} k={kAct(m, acts, "gap", 12)} text={P.fig?.miss ?? ""} hit={fOf(m, acts, "gap")} />
        {wy < SHELF ? <Bubbles x={980} y={SHELF - 40} t={m.t} from={0} top={wy} n={9} /> : null}
      </View>
    </Stage>
  );
};
export default Highland;
