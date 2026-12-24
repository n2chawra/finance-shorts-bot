// "If Your Country Is Too Low, It's Deleted": what the number means. A country cut open side on (`params.shape`: its
// high ranges and its lowlands, a picture, not a survey), a surveyor and a staff beside it. A roller shears the peaks
// off, the rubble fills the valleys, and the country settles into one flat slab: its mean elevation. When the beat
// has a floor, the slab's height against the red floor line is Python's ratio (`params.v` / `params.floor`, from the
// maths `cut`) and the water closes over a slab that falls short; the plates carry `params.fig` strings.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion, rng } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Seabird } from "../../flat/nature";
import { Cloud, FlagPole, FloorLine, Sky, Water, actsOf, clamp01, ease, fOf, frameOf, kAct, on, zoomOf, type Any } from "./props";

const BASE = 820, PEAK = 500, X0 = 280, X1 = 1640, LINE = 470;
// each country's side view as shares of the tallest peak, west to east or south to north as the place describes it
const SHAPES: Record<string, number[]> = {
  nepal: [0.05, 0.06, 0.07, 0.1, 0.25, 0.4, 0.62, 0.55, 0.8, 1.0, 0.78, 0.9, 0.6, 0.7, 0.45],
  india: [1.0, 0.8, 0.9, 0.5, 0.14, 0.08, 0.07, 0.07, 0.08, 0.16, 0.2, 0.18, 0.14, 0.08, 0.05],
  usa: [0.7, 1.0, 0.6, 0.75, 0.55, 0.62, 0.4, 0.2, 0.12, 0.1, 0.09, 0.1, 0.2, 0.16, 0.06],
  swiss: [0.25, 0.3, 0.7, 0.35, 0.9, 0.3, 1.0, 0.4, 0.85, 0.3, 0.75, 0.28, 0.2, 0.18, 0.15],
  bolivia: [0.85, 1.0, 0.9, 0.95, 0.82, 0.86, 0.5, 0.2, 0.1, 0.08, 0.07, 0.07, 0.06, 0.06, 0.05],
  china: [0.9, 1.0, 0.86, 0.9, 0.84, 0.8, 0.82, 0.55, 0.5, 0.3, 0.28, 0.1, 0.08, 0.06, 0.05],
};

const Level: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const acts: Any[] = P.acts ?? [];
  const shape = SHAPES[String(P.shape)] ?? SHAPES.nepal!;
  const n = shape.length;
  const hasFloor = typeof P.v === "number" && typeof P.floor === "number" && P.floor > 0;
  // the slab's height: against the floor line when the beat has one (Python's ratio), else the picture's own average
  const slabH = hasFloor ? (P.v / P.floor) * (BASE - LINE) : (shape.reduce((a, b) => a + b, 0) / n) * PEAK;
  const rise = ease(kAct(m, acts, "peaks", 22));
  let flat = 0;
  for (const a of actsOf(acts, "flatten")) flat += ((a.k ?? 1) - flat) * ease((m.t - frameOf(m, a)) / 30);
  const xs = shape.map((_, i) => X0 + ((X1 - X0) * i) / (n - 1));
  const hs = shape.map((s) => (s * PEAK * (1 - flat) + slabH * flat) * rise);
  const ys = hs.map((h) => BASE - h);
  const top = shape.indexOf(Math.max(...shape));
  const d = `M${X0 - 30},${BASE} ` + xs.map((x, i) => `L${x},${ys[i]!.toFixed(1)}`).join(" ") + ` L${X1 + 30},${BASE} Z`;
  const yAt = (x: number) => { const u = clamp01((x - X0) / (X1 - X0)) * (n - 1), i = Math.min(n - 2, Math.floor(u)); return ys[i]! + (ys[i + 1]! - ys[i]!) * (u - i); };
  const flood = ease(kAct(m, acts, "flood", 30));
  const wy = BASE + 14 - flood * (BASE + 14 - (LINE + 6)) - (on(m, acts, "lap") ? 8 : 0);
  const sv = kAct(m, acts, "surveyor", 20), staffK = ease(kAct(m, acts, "staff", 16));
  const staffOn = acts.some((a) => a.do === "staff") ? staffK : 1;
  const mark = kAct(m, acts, "mark", 16);
  const markY = BASE - 600 + (600 - slabH) * ease(mark);
  const roller = acts.find((a) => a.do === "roller" || a.do === "flatten");
  const rollX = roller ? X0 - 120 + (X1 - X0 + 240) * clamp01(Math.max(flat, (m.t - frameOf(m, roller)) / 200)) : 0;
  const r = rng(`rubble${P.shape}`);
  const rubble = Array.from({ length: 16 }, () => ({ u: r(), s: 10 + r() * 16, d: r() }));
  const low = xs.filter((_, i) => shape[i]! < 0.22);
  const lowX0 = Math.min(...low), lowX1 = Math.max(...low);
  const mover = (name: string, from: number, to: number, dur: number) => { const f = fOf(m, acts, name); const u = clamp01((m.t - f) / dur); const x = from + (to - from) * u; return m.t >= f ? { x, y: yAt(x), u } : null; };
  const train = mover("train", xs[Math.min(n - 1, top + 2)]!, xs[Math.min(n - 1, top + 7)]!, 90);
  const flagX = xs[top]! + (960 - xs[top]!) * flat;
  return (
    <Stage p={p} bg="#a9dcef" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(230, 12)} cy={520 + m.wave(180, 5)}>
        <Sky t={m.t} />
        <path d="M-300,820 L60,520 L330,700 L640,470 L960,690 L1280,500 L1620,700 L1900,540 L2300,820 Z" fill="#b7cfd3" opacity={0.8} />
        <path d="M640,470 L590,540 L640,520 L690,560 Z M1280,500 L1230,566 L1284,548 L1330,580 Z M60,520 L20,580 L66,560 L100,590 Z" fill="#ffffff" opacity={0.8} />
        <rect x={-300} y={BASE} width={2600} height={500} fill="#c9b98f" />
        {/* the surveyor's camp: a tent, crates and a fire that flickers */}
        <g data-probe="skip">
          <path d={`M-20,${BASE} L70,${BASE - 130} L160,${BASE} Z`} fill="#e07a3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d={`M70,${BASE - 130} L52,${BASE} L96,${BASE} Z`} fill="#8a4a24" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={1780} y={BASE - 60} width={70} height={60} fill="#b5834a" stroke={INK} strokeWidth={5} /><rect x={1800} y={BASE - 110} width={56} height={50} fill="#c99a5b" stroke={INK} strokeWidth={5} />
          <path d={`M1880,${BASE} q10,-${50 + m.wave(7, 12)} 22,0 q8,-${34 + m.wave(5, 10)} 16,0 Z`} fill="#ffb347" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-200 + i * 190},${BASE + 60 + (i % 3) * 50} q20,-14 40,0`} fill="none" stroke={INK} strokeWidth={4} opacity={0.25} />)}
        </g>
        {/* the country in section */}
        <defs>
          <linearGradient id={`lv${P.shape}`} gradientUnits="userSpaceOnUse" x1="0" y1={BASE - PEAK} x2="0" y2={BASE}><stop offset="0" stopColor="#8d8b93" /><stop offset="0.45" stopColor="#a08a6c" /><stop offset="0.8" stopColor="#8fb35f" /><stop offset="1" stopColor="#6f9c49" /></linearGradient>
          <clipPath id={`lc${P.shape}`}><path d={d} /></clipPath>
        </defs>
        <path d={d} fill={`url(#lv${P.shape})`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <g clipPath={`url(#lc${P.shape})`} data-probe="skip">
          <rect x={X0 - 40} y={BASE - PEAK - 40} width={X1 - X0 + 80} height={PEAK * 0.42 + 40} fill="#ffffff" opacity={(1 - flat) * rise} />
          {Array.from({ length: 5 }, (_, i) => <line key={i} x1={X0 - 40} y1={BASE - 30 - i * 44} x2={X1 + 40} y2={BASE - 30 - i * 44} stroke={INK} strokeWidth={3} opacity={0.12} strokeDasharray="24 16" />)}
        </g>
        {/* the plain stretching out, a river with boats on it */}
        {on(m, acts, "plain") || on(m, acts, "river") ? (
          <g data-probe="skip">
            <rect x={lowX0} y={yAt((lowX0 + lowX1) / 2) - 8} width={(lowX1 - lowX0) * ease(kAct(m, acts, on(m, acts, "plain") ? "plain" : "river", 24))} height={10} rx={5} fill="#b8d977" stroke={INK} strokeWidth={3} />
            {on(m, acts, "river") ? [0, 1].map((i) => { const x = lowX0 + 40 + (((m.t - fOf(m, acts, "river")) * 3 + i * 220) % Math.max(60, lowX1 - lowX0 - 80)); const y = yAt(x) - 14; return <g key={i}><path d={`M${x - 24},${y - 6} L${x + 24},${y - 6} L${x + 14},${y + 6} L${x - 14},${y + 6} Z`} fill="#b5532f" stroke={INK} strokeWidth={4} /><path d={`M${x},${y - 6} L${x},${y - 40} L${x + 22},${y - 10} Z`} fill="#fbf4e2" stroke={INK} strokeWidth={3} /></g>; }) : null}
            {on(m, acts, "river") ? <path d={`M${lowX0},${yAt(lowX0) - 3} L${lowX1},${yAt(lowX1) - 3}`} stroke="#3f8fb5" strokeWidth={8} strokeDasharray="30 14" strokeDashoffset={-m.t * 2} /> : null}
          </g>
        ) : null}
        {on(m, acts, "bunting") ? (() => { const a = xs[top]!, b = xs[Math.min(n - 1, top + 2)]!, k = kAct(m, acts, "bunting", 16); return <g data-probe="skip"><path d={`M${a},${ys[top]! - 10} Q${(a + b) / 2},${ys[top]! + 70} ${a + (b - a) * k},${ys[top]! - 10 + (ys[Math.min(n - 1, top + 2)]! - ys[top]!) * k}`} fill="none" stroke={INK} strokeWidth={4} />{[0.15, 0.3, 0.45, 0.6, 0.75].map((u, i) => (u < k ? <path key={i} d={`M${a + (b - a) * u - 12},${ys[top]! + 34 * Math.sin(u * Math.PI) + 8} l12,${26 + Math.sin(m.t / 4 + i) * 5} l12,-26 Z`} fill={["#e8453c", "#ffd84a", "#2f8f4e", "#2f6fb0", "#ffffff"][i]} stroke={INK} strokeWidth={3} /> : null))}</g>; })() : null}
        {on(m, acts, "city") ? Array.from({ length: 7 }, (_, i) => { const x = xs[1]! - 60 + i * 34, y = yAt(x), k = m.pop(fOf(m, acts, "city") + i * 2); return <g key={i} transform={`translate(0 ${(1 - k) * 30})`} opacity={clamp01(k * 2) * (1 - flat)}><rect x={x - 13} y={y - 34 - (i % 3) * 10} width={26} height={34 + (i % 3) * 10} fill="#f4e9cf" stroke={INK} strokeWidth={3} /><rect x={x - 5} y={y - 24} width={10} height={10} fill={Math.sin(m.t / 6 + i) > 0 ? "#ffd84a" : "#fff3b8"} /></g>; }) : null}
        {on(m, acts, "yaks") ? [0, 1, 2].map((i) => { const x = xs[Math.max(0, top - 1)]! + 30 + i * 70 + ((m.t - fOf(m, acts, "yaks")) * 0.8), y = yAt(x); return <g key={i} opacity={1 - flat}><ellipse cx={x} cy={y - 26} rx={26} ry={17} fill="#5b4636" stroke={INK} strokeWidth={4} /><circle cx={x + 26} cy={y - 34} r={11} fill="#5b4636" stroke={INK} strokeWidth={4} />{[-14, 12].map((dx) => <line key={dx} x1={x + dx} y1={y - 12} x2={x + dx + Math.sin(m.t / 5 + i) * 4} y2={y} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}</g>; }) : null}
        {train ? <g opacity={1 - flood}>{[0, 1, 2].map((i) => { const x = train.x - i * 50, y = yAt(x); return <g key={i}><rect x={x - 22} y={y - 34} width={44} height={26} rx={5} fill={i ? "#fbf4e2" : "#e8453c"} stroke={INK} strokeWidth={4} /><circle cx={x - 12} cy={y - 6} r={6} fill={INK} /><circle cx={x + 12} cy={y - 6} r={6} fill={INK} /></g>; })}</g> : null}
        {on(m, acts, "cable") ? (() => { const a = xs[top - 2] ?? xs[0]!, b = xs[top]!, u = ((m.t - fOf(m, acts, "cable")) / 80) % 1, x = a + (b - a) * u, y0 = ys[top - 2] ?? ys[0]!, y = y0 + (ys[top]! - y0) * u; return <g opacity={1 - flat}><line x1={a} y1={y0 - 6} x2={b} y2={ys[top]! - 6} stroke={INK} strokeWidth={4} /><line x1={x} y1={y - 6} x2={x} y2={y + 14} stroke={INK} strokeWidth={4} /><rect x={x - 20} y={y + 14} width={40} height={30} rx={6} fill="#e8453c" stroke={INK} strokeWidth={4} /></g>; })() : null}
        {on(m, acts, "cloud") ? <Cloud x={xs[1]! - 260 + (m.t - fOf(m, acts, "cloud")) * 2.4} y={ys[1]! + 10} s={1.1} t={0} o={0.9 * (1 - flat)} /> : null}
        {on(m, acts, "eagle") ? <Seabird x={xs[top]! + Math.cos(m.t / 14) * 150} y={ys[top]! - 90 + Math.sin(m.t / 14) * 40} s={50} t={m.t} back="#5b4636" /> : null}
        {on(m, acts, "birds") ? [0, 1, 2].map((i) => { const u = m.t - fOf(m, acts, "birds"); return <Seabird key={i} x={lowX0 + 80 + i * 120 + u * 4} y={BASE - 120 - u * (3 + i)} s={34} t={m.t} phase={i} back={["#e8453c", "#2f8f4e", "#ffd84a"][i]} />; }) : null}
        {on(m, acts, "climber") ? <g opacity={1 - flat}><Char x={xs[top]! - 26} y={ys[top]! + 6} s={34} outfit="tee" face="happy" armR={[160, 10]} /><path d={`M${xs[top]! - 4},${ys[top]! - 96} l40,12 l-40,14 Z`} fill="#e8453c" stroke={INK} strokeWidth={3} /></g> : null}
        {/* rubble tumbling into the valleys while the roller works */}
        {flat > 0.02 && flat < 0.98 ? rubble.map((b, i) => { const x = X0 + b.u * (X1 - X0), fall = (flat * 3 + b.d) % 1; return <rect key={i} x={x} y={yAt(x) - 40 + fall * 60} width={b.s} height={b.s} rx={4} fill="#8d8b93" stroke={INK} strokeWidth={3} transform={`rotate(${fall * 200} ${x} ${yAt(x)})`} />; }) : null}
        {on(m, acts, "settle") ? [X0 - 20, X1 + 20].map((x, i) => { const u = (m.t - fOf(m, acts, "settle")) / 30; return u < 1 ? <circle key={i} cx={x + (i ? 1 : -1) * u * 60} cy={BASE - slabH + 20 - u * 40} r={26 + u * 40} fill="#e9dfc8" opacity={0.7 * (1 - u)} /> : null; }) : null}
        {/* the roller */}
        {roller && m.t >= frameOf(m, roller) && flat < 0.995 ? (
          <g transform={`translate(${rollX} ${Math.min(yAt(rollX), BASE - PEAK * rise * 0.2) - 64})`}>
            <line x1={0} y1={0} x2={-150} y2={-90} stroke={INK} strokeWidth={14} strokeLinecap="round" /><line x1={0} y1={0} x2={-150} y2={-90} stroke="#f2b544" strokeWidth={7} strokeLinecap="round" />
            <circle cx={0} cy={0} r={64} fill="#f2b544" stroke={INK} strokeWidth={7} />
            <g transform={`rotate(${rollX * 0.9})`}>{[0, 60, 120].map((a) => <line key={a} x1={-58} y1={0} x2={58} y2={0} stroke={INK} strokeWidth={5} transform={`rotate(${a})`} />)}</g>
            <circle cx={0} cy={0} r={14} fill={INK} />
          </g>
        ) : null}
        <FlagPole x={flagX} y={yAt(flagX) + 4 + flood * 30} h={170} w={108} name={P.flag ?? "Nepal"} k={rise} down={flood} />
        {/* the surveyor with a tripod, and the staff that reads the slab's height */}
        {sv > 0 ? (
          <g transform={`translate(${(1 - ease(sv)) * -420} 0)`} opacity={1 - flood}>
            <Char x={150} y={BASE + 4} s={86} who="sharma" face={flat > 0.9 ? "happy" : "neutral"} armR={[70 + m.wave(40, 8), -30]} />
            {[-34, 0, 34].map((dx) => <line key={dx} x1={250} y1={BASE - 150} x2={250 + dx} y2={BASE} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
            <rect x={222} y={BASE - 186} width={62} height={38} rx={8} fill="#f2b544" stroke={INK} strokeWidth={5} /><circle cx={288} cy={BASE - 167} r={10} fill="#bfe6f2" stroke={INK} strokeWidth={4} />
          </g>
        ) : null}
        {staffOn > 0 ? (
          <g transform={`translate(0 ${(1 - staffOn) * 700})`}>
            <rect x={1736} y={BASE - 600} width={28} height={600} fill="#fbf4e2" stroke={INK} strokeWidth={5} />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={1736} y={BASE - 600 + i * 50} width={28} height={25} fill={i % 2 ? "#e8453c" : INK} opacity={0.85} />)}
            {mark > 0 ? <g><path d={`M1736,${markY} l-40,-20 l0,40 Z`} fill="#e8453c" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><line x1={X1 + 30} y1={markY} x2={1696} y2={markY} stroke={INK} strokeWidth={4} strokeDasharray="12 10" opacity={ease(mark)} /></g> : null}
          </g>
        ) : null}
        {mark > 0 ? <Tag x={1380} y={markY - 112} w={260} h={80} text={P.fig?.mean ?? ""} size={46} bg="#fbf4e2" k={clamp01(mark * 1.6)} hit={fOf(m, acts, "mark")} /> : null}
        <Water y={wy} t={m.t} amp={on(m, acts, "lap") || flood > 0 ? 9 : 5} />
        {on(m, acts, "rope") ? <FloorLine y={LINE} t={m.t} k={kAct(m, acts, "rope", 20)} text={P.fig?.floor} tagX={470} hit={fOf(m, acts, "rope") + 20} /> : null}
      </View>
    </Stage>
  );
};
export default Level;
