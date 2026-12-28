// The game's own machine: a giant seesaw. The bar is a stack of crates packed with people on the right end; a country (a
// cut-out in its flag, with a face) stands on the left. The crates land, double (each crate splits in two) and tip the
// plank; a country that weighs less is catapulted off. Later the crates go and two countries weigh against each other.
// Which way it tips and who flies comes from the script, whose lines rest on Python's rounds; the bar, the headcounts and
// the gap are strings from `params.fig`. The place round the seesaw changes with `params.set`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion, rng, shade } from "../../flat/kit";
import type { Mood } from "../../flat/faces";
import { Crate, CrateStack, Crowd, Dust, GOLD, Houses, Palm, RED, Sky, Token, Water, actsOf, clamp01, ease, fOf, frameOf, kAct, on, tokenH, zoomOf, type Any, type M } from "./props";

const PX = 960, PY = 628, HALF = 640, GROUND = 800;
type SetDef = { top: string; low: string; ground: string; sun?: [number, number, number]; sunC?: string };
const SETS: Record<string, SetDef> = {
  green: { top: "#7cc6ea", low: "#dff3f7", ground: "#79b85c", sun: [1500, 330, 60] },
  evening: { top: "#5c4a86", low: "#f7a56b", ground: "#6d8f4e", sun: [420, 470, 74], sunC: "#ffd58a" },
  beach: { top: "#58c1e0", low: "#d8f5ef", ground: "#f0d79a", sun: [1080, 210, 60] },
  meadow: { top: "#8ecbe8", low: "#eef7e6", ground: "#8cc06a" },
  dike: { top: "#93a9b8", low: "#dfe6e4", ground: "#5f9a55" },
  floodlit: { top: "#141c3c", low: "#33508a", ground: "#3f9a55" },
  savanna: { top: "#d5573b", low: "#ffd27a", ground: "#c98a3e", sun: [960, 480, 120], sunC: "#fff0b0" },
  skyline: { top: "#2c2f63", low: "#e88a7d", ground: "#5d6378", sun: [1560, 500, 66], sunC: "#ffd58a" },
  plateau: { top: "#6fb4e0", low: "#ffe7b8", ground: "#b7a864", sun: [960, 250, 64] },
};

/** What stands behind the seesaw in each place. */
const Backdrop: React.FC<{ set: string; m: M; cheer: number }> = ({ set, m, cheer }) => {
  const s = SETS[set] ?? SETS.green!, r = rng(`bg${set}`);
  const ridge = (y: number, amp: number, n: number, seed: string) => { const q = rng(seed); return `M-300,${y} ${Array.from({ length: n + 1 }, (_, i) => `L${-300 + (i * 2520) / n},${y - (i % 2 ? amp * (0.55 + q() * 0.45) : amp * q() * 0.25)}`).join(" ")} L2220,1200 L-300,1200 Z`; };
  return (
    <g>
      <Sky t={m.t} top={s.top} low={s.low} sun={s.sun} sunC={s.sunC} clouds={set === "floodlit" ? 0 : 3} />
      <g data-probe="skip">
        {set === "green" || set === "evening" ? <><path d={ridge(700, 160, 7, "hills")} fill={shade(s.ground, 0.22)} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><Houses x={-60} y={730} n={6} seed="vil" lit={set === "evening"} /><Houses x={1290} y={730} n={7} seed="vil2" lit={set === "evening"} />{[640, 780, 1170].map((x, i) => <g key={x}><rect x={x - 9} y={640} width={18} height={100} fill="#7a5130" stroke={INK} strokeWidth={5} /><circle cx={x + m.wave(90, 4, i)} cy={610} r={62} fill={i % 2 ? "#4f9a55" : "#5fae62"} stroke={INK} strokeWidth={6} /></g>)}</> : null}
        {set === "beach" ? <><Water y={600} t={m.t} deep="#2fa7b8" bottom={820} amp={8} o={1} />{[-20, 150, 1740, 1880].map((x, i) => <Palm key={x} x={x} y={800} h={330 + (i % 2) * 70} t={m.t} lean={i < 2 ? 40 : -50} />)}<path d="M1180,610 q90,-70 200,0 Z" fill="#6fb873" stroke={INK} strokeWidth={5} /><path d={`M${520 + m.t * 0.7},600 l46,0 l-12,22 h-70 l-10,-22 Z M${512 + m.t * 0.7},596 v-86 l48,78 Z`} fill="#fffdf6" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></> : null}
        {set === "meadow" ? <><path d={ridge(690, 430, 9, "alps")} fill="#8fa3b8" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d={ridge(710, 260, 13, "alps2")} fill="#6f9a7a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />{Array.from({ length: 26 }, (_, i) => { const x = r() * 1960 - 20, y = 700 + r() * 60; return <path key={i} d={`M${x - 26},${y} L${x + Math.sin(m.t / 20 + i) * 3},${y - 92} L${x + 26},${y} Z`} fill={i % 2 ? "#3f7d55" : "#4c8f62"} stroke={INK} strokeWidth={4} strokeLinejoin="round" />; })}</> : null}
        {set === "dike" ? <><Water y={560} t={m.t} deep="#5b87a0" bottom={800} amp={14} o={1} /><path d="M-300,740 L2300,700 V1200 H-300 Z" fill={shade(s.ground, 0.14)} stroke={INK} strokeWidth={6} />{[140, 520, 1450, 1790].map((x, i) => <g key={x}><path d={`M${x - 44},728 L${x - 26},520 h52 L${x + 44},728 Z`} fill="#c98b62" stroke={INK} strokeWidth={6} /><path d={`M${x - 34},520 q34,-54 68,0 Z`} fill="#6b3f2a" stroke={INK} strokeWidth={6} /><g transform={`translate(${x} 505) rotate(${m.t * 2.2 + i * 40})`}>{[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a})`}><rect x={-6} y={-150} width={12} height={150} fill="#7a5130" stroke={INK} strokeWidth={4} /><rect x={6} y={-146} width={32} height={112} fill="#fffaf0" stroke={INK} strokeWidth={4} /></g>)}</g></g>)}</> : null}
        {set === "floodlit" ? <><path d="M-300,250 L2220,250 L2220,760 L-300,760 Z" fill="#3a3f63" stroke={INK} strokeWidth={6} />{[0, 1, 2, 3].map((k) => <rect key={k} x={-300} y={300 + k * 112} width={2600} height={14} fill="#272b48" />)}<Crowd x={-40} y={385} w={2000} rows={4} per={24} s={104} t={m.t} cheer={0.25 + cheer} seed="stand" dy={112} />{[180, 1740].map((x) => <g key={x}><rect x={x - 9} y={20} width={18} height={360} fill="#8a8fa8" stroke={INK} strokeWidth={5} /><rect x={x - 90} y={-20} width={180} height={84} rx={10} fill="#fff7cf" stroke={INK} strokeWidth={6} /><path d={`M${x - 90},64 L${960 - 420},800 H${960 + 420} L${x + 90},64 Z`} fill="#fff7cf" opacity={0.1} /></g>)}</> : null}
        {set === "savanna" ? <><path d={ridge(720, 110, 6, "sav")} fill="#8f5a34" stroke={INK} strokeWidth={5} strokeLinejoin="round" />{[90, 430, 1500, 1800].map((x, i) => <g key={x}><path d={`M${x - 12},770 L${x - 6},560 L${x - 60},500 M${x},600 L${x + 62},496 M${x - 6},560 h14 L${x + 14},770`} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" /><ellipse cx={x + m.wave(100, 3, i)} cy={480} rx={150} ry={44} fill="#5d6b36" stroke={INK} strokeWidth={6} /><ellipse cx={x + 40} cy={446} rx={96} ry={32} fill="#73833f" stroke={INK} strokeWidth={6} /></g>)}</> : null}
        {set === "skyline" ? <>{Array.from({ length: 19 }, (_, i) => { const w = 84 + r() * 56, h = 190 + r() * 380, x = -60 + i * 108; return <g key={i}><rect x={x} y={740 - h} width={w} height={h} fill={i % 2 ? "#4a4d80" : "#5b5790"} stroke={INK} strokeWidth={5} />{Array.from({ length: Math.floor(h / 46) }, (_, a) => [0, 1, 2].map((b) => (((a * 7 + b * 5 + i * 3) % 4) ? <rect key={`${a}${b}`} x={x + 12 + b * (w / 3.2)} y={740 - h + 16 + a * 44} width={14} height={20} fill={((a + b + i + Math.floor(m.t / 25)) % 7) ? GOLD : "#6d6aa8"} /> : null)))}</g>; })}<rect x={-300} y={732} width={2600} height={22} fill="#8a8fa8" stroke={INK} strokeWidth={5} /></> : null}
        {set === "plateau" ? <><path d={ridge(700, 520, 9, "him")} fill="#9fb3cb" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d={ridge(690, 300, 14, "him2")} fill="#dfe8f0" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={ridge(730, 120, 11, "him3")} fill="#93996a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />{[0, 1].map((j) => <g key={j}><path d={`M${j * 960 - 40},${430 + j * 20} Q${j * 960 + 480},${560} ${j * 960 + 1000},${430}`} fill="none" stroke={INK} strokeWidth={4} />{Array.from({ length: 13 }, (_, i) => { const u = (i + 0.5) / 13, x = j * 960 - 40 + u * 1040, y = 430 + 4 * 62 * u * (1 - u); return <path key={i} d={`M${x - 20},${y} h40 l${m.wave(18, 5, i)},44 h-40 Z`} fill={["#3f8fb5", "#fffdf6", RED, "#4fae72", GOLD][i % 5]} stroke={INK} strokeWidth={3} />; })}</g>)}</> : null}
      </g>
      <g data-probe="skip"><path d={`M-300,${GROUND - 34} Q960,${GROUND - 70} 2220,${GROUND - 34} V1300 H-300 Z`} fill={s.ground} stroke={INK} strokeWidth={7} />
        {Array.from({ length: 34 }, (_, i) => { const x = r() * 2000 - 40, y = GROUND + 10 + r() * 240; return <path key={i} d={`M${x - 12},${y} l5,-20 l6,18 l7,-24 l6,26`} fill="none" stroke={shade(s.ground, -0.3)} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />; })}</g>
      {set === "floodlit" ? null : <><Crowd x={20} y={GROUND + 14} w={300} rows={1} per={4} s={118} t={m.t} cheer={cheer} seed={`${set}l`} /><Crowd x={1610} y={GROUND + 14} w={300} rows={1} per={4} s={118} t={m.t} cheer={cheer} seed={`${set}r`} /></>}
    </g>
  );
};

const Seesaw: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [], fig = P.fig ?? {};
  const f = (a: Any) => frameOf(m, a) + (a.d ?? 0);
  const items: Any[] = P.items ?? [], idOf = (it: Any): string => it.id ?? it.name;
  // the plank's angle: every `tilt` springs it to its new rest, each landing shaking it a little
  const hasLoad = (P.crates ?? 0) > 0, start = typeof P.tilt0 === "number" ? P.tilt0 : items.some((i) => i.on && i.side < 0) ? (hasLoad ? 2 : -9) : hasLoad ? 9 : -5;
  let ang = start, last = -99;
  for (const a of actsOf(acts, "tilt")) { const k = m.pop(f(a), 9, 150); ang += (a.to - ang) * k; if (m.t >= f(a)) last = f(a); }
  const bounce = [...actsOf(acts, "bounce"), ...actsOf(acts, "double"), ...actsOf(acts, "crate")].map(f).filter((x) => m.t >= x);
  for (const b of bounce) { const q = m.t - b; ang += 3.2 * Math.exp(-q / 13) * Math.sin(q / 3); }
  if (on(m, acts, "rock")) { const q = m.t - fOf(m, acts, "rock"); ang += 7 * Math.exp(-q / 40) * Math.sin(q / 8); }
  ang += m.wave(70, 0.35);
  const rad = (ang * Math.PI) / 180, cs = Math.cos(rad), sn = Math.sin(rad);
  const at = (u: number, lift = 0): [number, number] => [PX + u * cs + (lift + 22) * sn, PY + u * sn - (lift + 22) * cs];
  const flings = actsOf(acts, "fling"), cheer = Math.max(0, ...[...flings, ...actsOf(acts, "confetti"), ...actsOf(acts, "throw")].map((a) => (m.t >= f(a) ? 1 - (m.t - f(a)) / 40 : 0)));
  // the crates: how many, and the last doubling's split
  const drop = acts.find((a) => a.do === "crate"), dbl = actsOf(acts, "double"), done = dbl.filter((a) => m.t >= f(a));
  let n = drop ? drop.n : P.crates ?? 0;
  for (const _ of done) n = Math.min(4, n * 2);
  const splitK = done.length ? clamp01((m.t - f(done[done.length - 1])) / 14) : 1;
  const landed = drop ? clamp01((m.t - f(drop) + 9) / 9) : 1, thr = kAct(m, acts, "throw", 34);
  const [cx, cy] = at(HALF - (n >= 2 ? 150 : 120));
  const jump = Math.max(0, ...bounce.map((b) => 1 - (m.t - b) / 26));
  const crane = kAct(m, acts, "crane", 22);
  const ids = new Map(items.map((i) => [idOf(i), i]));
  const slotU = (it: Any) => it.side * (HALF - 130 - it.slot * (it.gap ?? (items.filter((q) => q.side === it.side).length >= 4 ? 168 : 205)));
  const tokens = items.map((it) => {
    const id = idOf(it), hop = acts.find((a) => a.do === "hop" && a.name === id), fl = flings.find((a) => a.name === id), lv = acts.find((a) => a.do === "leave" && a.name === id);
    if (!it.on && !hop && !(P.crates === undefined)) return null;
    const inK = hop ? clamp01((m.t - f(hop) + 7) / 9) : 1;
    if (inK <= 0) return null;
    let [x, y] = at(slotU(it));
    const land = hop ? m.t - f(hop) : 99, sq = land >= 0 && land < 16 ? Math.sin((land / 16) * Math.PI) * 0.16 * Math.exp(-land / 14) : 0;
    y -= (1 - ease(inK)) * 620;
    const j = acts.find((a) => a.do === "jump" && a.name === id);
    if (j && m.t >= f(j)) y -= Math.abs(Math.sin((m.t - f(j)) / 6)) * 60 * Math.exp(-(m.t - f(j)) / 30);
    let rot = ang * 0.9 + m.wave(50, 1.2, it.slot), mood = "neutral" as Mood, o = 1, sc = 1;
    for (const a of actsOf(acts, "mood")) if (a.name === id && m.t >= f(a)) mood = a.mood;
    const heavy = Math.max(-1, Math.min(1, (it.side * ang) / 8));
    if (mood === "neutral" && it.side < 0 && n > 0 && P.crates !== undefined) mood = heavy < -0.5 ? "worried" : "neutral";
    if (lv && m.t >= f(lv)) { const q = m.t - f(lv); x -= q * 26; y -= 30 * q - 1.5 * q * q; rot -= q * 6; o = clamp01(1.4 - q / 26); }
    if (fl) {
      const q = m.t - f(fl), side = it.side;
      if (q < 0 && q > -26) mood = "shock";
      if (q >= 0) { x += side * (9 + it.slot * 2.2) * q; y += -47 * q + 0.62 * q * q; rot += side * q * (9 + it.slot * 2); mood = "cry"; sc = Math.max(0.35, 1 - q / 60); if (y < -500 || q > 60) return null; }
    }
    return { id, it, x, y, rot, mood, o, sc, sq };
  }).filter((x): x is NonNullable<typeof x> => !!x);
  const dots = kAct(m, acts, "dots", 40), conf = m.t - fOf(m, acts, "confetti"), gapA = acts.find((a) => a.do === "gap"), roll = m.t - fOf(m, acts, "roll");
  const pan = P.pan ?? 0;
  return (
    <Stage p={p} bg={SETS[P.set]?.low ?? "#dff3f7"} vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + pan + m.wave(230, 12)} cy={560 + Math.max(0, jump) * Math.sin(m.t * 2.1) * 7}>
        <Backdrop set={P.set ?? "green"} m={m} cheer={clamp01(cheer)} />
        {/* the trestle and the plank */}
        <g data-probe="skip">
          <ellipse cx={PX} cy={GROUND + 14} rx={700} ry={26} fill={INK} opacity={0.2} />
          <path d={`M${PX - 110},${GROUND + 8} L${PX - 26},${PY + 6} h52 L${PX + 110},${GROUND + 8} Z`} fill="#d9533f" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d={`M${PX - 74},${GROUND - 40} h148`} stroke={INK} strokeWidth={8} /><path d={`M${PX + 26},${PY + 6} L${PX + 110},${GROUND + 8} h-46 L${PX + 4},${PY + 6} Z`} fill="#a93a2c" />
          <g transform={`translate(${PX} ${PY}) rotate(${ang})`}><rect x={-HALF - 30} y={-22} width={HALF * 2 + 60} height={40} rx={12} fill="#c98b4a" stroke={INK} strokeWidth={8} /><rect x={-HALF - 26} y={4} width={HALF * 2 + 52} height={11} fill="#a56c34" />{[-560, -380, -200, 200, 380, 560].map((x) => <circle key={x} cx={x} cy={-3} r={6} fill={INK} />)}</g>
          <circle cx={PX} cy={PY} r={25} fill={GOLD} stroke={INK} strokeWidth={8} />
        </g>
        {drop && P.hang && m.t < f(drop) - 9 ? <g data-probe="skip"><rect x={1393} y={-300} width={14} height={470} fill={INK} /><Crate x={1400 + m.wave(50, 8)} y={352} w={230} h={150} t={m.t} /></g> : null}
        {crane > 0 || (drop && !(P.hang && m.t < f(drop) - 9)) ? (() => { const k = crane > 0 ? ease(crane) : 1 - clamp01((m.t - (drop ? f(drop) : 0)) / 20), hx = 1420 + (1 - k) * 700; return k > 0 ? <g data-probe="skip"><rect x={hx - 7} y={-300} width={14} height={crane > 0 ? 440 : 400} fill={INK} /><path d={`M${hx},${crane > 0 ? 140 : 100} q26,16 0,38 q-22,4 -20,-14`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />{crane > 0 && !done.length ? <Crate x={hx} y={330} w={200} h={130} t={m.t} seed={4} /> : null}</g> : null; })() : null}
        {n > 0 && landed > 0 && thr < 1 ? <g transform={thr > 0 ? `translate(${ease(thr) * 760} ${-Math.sin(thr * Math.PI) * 260 + thr * thr * 420}) rotate(${thr * 70} ${cx} ${cy})` : `translate(0 ${(1 - landed) * (1 - landed) * -640}) rotate(${ang * 0.9} ${cx} ${cy})`}>
          <CrateStack x={cx} y={cy} n={n} t={m.t} jump={clamp01(jump)} grow={splitK} text={P.hidebar || thr > 0 ? undefined : fig.bar} hit={done.length ? f(done[done.length - 1]) : undefined} /></g> : null}
        {drop ? <Dust x={cx} y={GROUND} k={clamp01((m.t - f(drop)) / 24)} w={360} /> : null}
        {last > 0 ? <Dust x={ang > 0 ? PX + HALF : PX - HALF} y={GROUND} k={clamp01((m.t - last - 4) / 24)} /> : null}
        {tokens.map((q) => <Token key={q.id} id={`${p.beat.id}${q.id}`} name={q.it.name} x={q.x} y={q.y} size={q.it.size} rot={q.rot} mood={q.mood} o={q.o} sx={(1 + q.sq) * q.sc} sy={(1 - q.sq) * q.sc} />)}
        {flings.map((a) => { const q = m.t - f(a); const it = ids.get(a.name); return q >= 0 && q < 16 && it ? <g key={a.name} data-probe="skip" stroke="#fffdf6" strokeWidth={9} strokeLinecap="round" opacity={1 - q / 16}>{[-60, 0, 60].map((d) => { const [x, y] = at(slotU(it)); return <line key={d} x1={x + d} y1={y - 40 - q * 14} x2={x + d * 1.1} y2={y - 130 - q * 26} />; })}</g> : null; })}
        {dots > 0 ? <g data-probe="skip">{[0, 1, 2, 3].map((i) => <g key={i} opacity={1 - dots * 0.5}><circle cx={760 - i * 170 - dots * 60} cy={330 - Math.sin(dots * Math.PI) * 130 + i * 24} r={26 - 18 * dots} fill={[GOLD, "#4fae72", "#fffdf6", "#2f8f5a"][i]} stroke={INK} strokeWidth={5} /></g>)}</g> : null}
        {/* the headcounts on plates, the gap on a ruler */}
        {actsOf(acts, "plate").map((a) => { const q = tokens.find((z) => z.id === a.name); const k = m.pop(f(a)); const fl = flings.find((z) => z.name === a.name); if (!q || k <= 0 || (fl && m.t >= f(fl))) return null; const h = tokenH(q.it.name, q.it.size), text = fig[a.fig] ?? "", w = Math.max(230, text.length * 42 + 60); return <Tag key={a.name} x={Math.max(90, Math.min(1590, q.x - w / 2))} y={q.it.side > 0 ? at(slotU(q.it))[1] + 78 : Math.max(236, q.y - h - 112)} w={w} h={88} text={text} size={62} bg="#fffaf0" k={k} hit={f(a)} />; })}
        {gapA ? (() => { const k = m.pop(f(gapA)), [lx, ly] = at(-250), [, ry] = at(250); return k > 0 ? <g><g data-probe="skip" transform={`translate(${PX} ${Math.min(ly, ry) - 40}) scale(${Math.min(1, k)} 1)`}><rect x={-150} y={-20} width={300} height={34} fill={GOLD} stroke={INK} strokeWidth={6} />{Array.from({ length: 14 }, (_, i) => <line key={i} x1={-140 + i * 21} x2={-140 + i * 21} y1={-18} y2={i % 2 ? -8 : 0} stroke={INK} strokeWidth={4} />)}</g><Tag x={PX - 175} y={Math.min(ly, ry) - 206} w={350} h={120} text={fig[gapA.fig] ?? ""} size={86} bg={RED} fg="#ffffff" k={k} hit={f(gapA)} /><line x1={lx} y1={ly} x2={lx} y2={ly} stroke={INK} /></g> : null; })() : null}
        {conf >= 0 ? <g data-probe="skip">{Array.from({ length: 46 }, (_, i) => { const q = rng(`cf${i}`), a = q() * Math.PI, v = 14 + q() * 20, x = 420 + Math.cos(a) * v * conf * 0.7, y = 380 - Math.sin(a) * v * conf + 0.42 * conf * conf; return <rect key={i} x={x} y={y} width={18} height={11} fill={[RED, GOLD, "#4fae72", "#ff9933", "#fffdf6"][i % 5]} stroke={INK} strokeWidth={2} transform={`rotate(${conf * (6 + i % 7)} ${x} ${y})`} />; })}</g> : null}
        {roll >= 0 ? <Crate x={-160 + roll * 24} y={GROUND + 84} w={170} h={116} t={m.t} rot={Math.sin(roll / 5) * 7} seed={9} /> : null}
      </View>
    </Stage>
  );
};
export default Seesaw;
