// The board between the street scenes: the world at night, every country still in the game lit amber with a face. A country
// under the round's bar puts its flag on when it is named, cracks, and drops out, leaving a dark dashed hole. Who plays,
// who is out in which round and every count come from Python's maths (`cut`) through `params.board`; the gauge at the left
// edge has a notch per bar with the bar's figure from `params.fig`. Nothing here decides or types a number.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion } from "../../flat/kit";
import { MapLabel, WorldMap, country, countries, useMap } from "../../flat/map";
import { Eliminate, SurvivorBoard, SurvivorPlate, fitView, lerpView, mainCentroid, type ElimRound } from "../../flat/eliminate";
import { CountryFace, ShapeFace, faceSpot, type Mood } from "../../flat/faces";
import { FlagArt, hasFlag } from "../../flat/flags";
import { SeaMarks } from "../../flat/bordersize";
import { GOLD, LEFT_OUT, RED, actsOf, clamp01, ease, fOf, frameOf, kAct, on, type Any, type M } from "./props";

type LL = [number, number];
type View2 = { center: LL; scale: number };
const SEA = "#27457c", LAND = "#5b6b93", LIT = "#ffb24a", BG = "#1d3563";
// the countries this board's lines name: each wears its whole flag inside its outline on its word (Flagged, below)
const FLAGGED: { flag: string }[] = [
  { flag: "Austria" }, { flag: "Bangladesh" }, { flag: "China" }, { flag: "Croatia" }, { flag: "Cuba" }, { flag: "Denmark" },
  { flag: "Hungary" }, { flag: "India" }, { flag: "Ireland" }, { flag: "Kazakhstan" }, { flag: "Laos" }, { flag: "Libya" },
  { flag: "Malaysia" }, { flag: "New Zealand" }, { flag: "Norway" }, { flag: "Peru" }, { flag: "Poland" }, { flag: "Jamaica" },
  { flag: "Panama" }, { flag: "Ghana" }, { flag: "Switzerland" }, { flag: "Finland" }, { flag: "United States of America" },
];
const FLAGGED_SET = new Set(FLAGGED.map((f) => f.flag));
const LEAD = 11;   // frames a named country wears its flag before it cracks

const names = (v: Any): string[] => (!v ? [] : Array.isArray(v) ? v.flatMap((x) => (typeof x === "string" ? [x] : names(x))) : Array.isArray(v.x) ? v.x.filter((x: Any) => typeof x === "string") : []);

/** The camera: each key eased in over ~0.9 s from its word, then a slow drift. */
function camAt(m: M, cams: Any[], w: number, h: number): View2 {
  const view = (k: Any): View2 => (k.fit ? fitView(k.fit, w, h, { pad: 140 }) : { center: k.c as LL, scale: k.s as number });
  let v = view(cams[0] ?? { c: [10, 20], s: 330 });
  for (const k of cams.slice(1)) {
    const e = (m.t - m.at(String(k.at), 1e9)) / 26;
    if (e <= 0) continue;
    const to = view(k), u = ease(e);
    v = { center: [v.center[0] + (to.center[0] - v.center[0]) * u, v.center[1] + (to.center[1] - v.center[1]) * u], scale: lerpView(v, to, e).scale };
  }
  return { center: [v.center[0] + m.wave(260, 0.3), v.center[1] + m.wave(310, 0.2)], scale: v.scale * (1 + m.t * 0.00012) };
}

/** A named country's whole flag inside its outline, from its word until it cracks. */
const Flagged: React.FC<{ name: string; from: number; to: number; t: number; detail: "110m" | "50m" }> = ({ name, from, to, t, detail }) => {
  const { path } = useMap();
  const c = country(name, detail);
  if (!c || t < from || t > to || !hasFlag(name) || !FLAGGED_SET.has(name)) return null;
  const d = path(c as Any) ?? "", [[x0, y0], [x1, y1]] = path.bounds(c as Any), id = `fl28${name.replace(/[^a-zA-Z]/g, "")}${Math.round(from)}`;
  const spot = faceSpot(path as never, c as Any, { max: 130 });
  // the flag sits on the mainland's box, so a far island never stretches it out of frame
  const bw = Math.min(x1 - x0, 1500), cx = spot ? spot.x : (x0 + x1) / 2, bx = bw < x1 - x0 ? cx - bw / 2 : x0;
  return (
    <g opacity={clamp01((t - from) / 5)}>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={LIT} stroke="#fffdf6" strokeWidth={13} strokeLinejoin="round" />
      <g clipPath={`url(#${id})`}><FlagArt name={name} x={bx} y={y0} w={Math.max(4, bw)} h={Math.max(4, y1 - y0)} cover /></g>
      <path d={d} fill="none" stroke="#fffdf6" strokeWidth={8} strokeLinejoin="round" opacity={0.9 * Math.max(0, 1 - (t - from) / 14)} /><path d={d} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {spot && name !== "India" ? <ShapeFace x={spot.x} y={spot.y} s={spot.s * 0.9} mood={to < 1e8 ? "shock" : "proud"} hit={from} seed={`f${name}`} /> : null}
    </g>
  );
};

/** What the acts do on the map itself: ripples round the holes, a country rocking on the edge, everyone coming back. */
const OnMap: React.FC<{ m: M; acts: Any[]; gone: string[]; sunk: { name: string; at: number }[]; field: string[] }> = ({ m, acts, gone, sunk, field }) => {
  const { path } = useMap();
  const out: React.ReactNode[] = [];
  if (on(m, acts, "ripples")) {
    const q = m.t - fOf(m, acts, "ripples");
    out.push(<g key="rip" data-probe="skip">{gone.filter((_, i) => i % Math.ceil(gone.length / 22) === 0).map((n, i) => { const c = country(n, "110m"); if (!c) return null; const [x, y] = path.centroid(c as Any); const u = ((q + i * 5) % 48) / 48; return isFinite(x) ? <ellipse key={n} cx={x} cy={y} rx={12 + 52 * u} ry={7 + 30 * u} fill="none" stroke="#9fd0ff" strokeWidth={5} opacity={(1 - u) * clamp01(q / 12)} /> : null; })}</g>);
  }
  for (const s of sunk) {
    const age = m.t - s.at - 10, c = age > 0 && age < 44 ? country(s.name, "110m") : undefined;
    if (!c) continue;
    const [[x0, y0], [x1, y1]] = path.bounds(c as Any), r = Math.max(34, Math.min(170, (x1 - x0) / 2));
    out.push(<g key={`d${s.name}`} data-probe="skip">{[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.05 + 0.3; return <circle key={i} cx={(x0 + x1) / 2 + Math.cos(a) * r * (0.5 + age / 40)} cy={(y0 + y1) / 2 + Math.sin(a) * r * (0.4 + age / 50) + age * age * 0.08} r={11 * (1 - age / 50)} fill={i % 2 ? LIT : "#d98a2e"} stroke={INK} strokeWidth={3} />; })}</g>);
  }
  for (const a of actsOf(acts, "wobble")) {
    const f = frameOf(m, a), c = m.t >= f ? country(a.name, "50m") : undefined;
    if (!c) continue;
    const dropped = sunk.find((s) => s.name === a.name);
    if (dropped && m.t >= dropped.at) continue;
    const u = (m.t - f) / 34, [[x0, y0], [x1, y1]] = path.bounds(c as Any), rock = Math.sin(u * 13) * 6 * Math.max(0, 1 - u), fs = faceSpot(path as never, c as Any, { max: 150 });
    out.push(<g key={`w${a.name}`} transform={`rotate(${rock} ${(x0 + x1) / 2} ${y1})`}><path d={path(c as Any) ?? ""} fill={LIT} stroke="#fffdf6" strokeWidth={14} strokeLinejoin="round" />{hasFlag(a.name) ? <><defs><clipPath id={`wb${a.at}`}><path d={path(c as Any) ?? ""} /></clipPath></defs><g clipPath={`url(#wb${a.at})`}><FlagArt name={a.name} x={x1 - x0 > 1500 && fs ? fs.x - 750 : x0} y={y0} w={Math.min(1500, x1 - x0)} h={y1 - y0} cover /></g><path d={path(c as Any) ?? ""} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></> : null}{fs ? <ShapeFace x={fs.x} y={fs.y} s={fs.s} mood={u < 1 || actsOf(acts, "worry").some((z) => m.t >= frameOf(m, z) && names(z.names).includes(a.name)) ? "worried" : a.mood ?? "grin"} seed={`w${a.name}`} /> : null}</g>);
  }
  for (const a of actsOf(acts, "back")) {
    const f = frameOf(m, a);
    if (m.t < f) continue;
    out.push(<g key="back">{field.map((n) => { const c = country(n, "110m"); if (!c) return null; const k = clamp01((m.t - f - (((mainCentroid(c as Any) as LL)[0] + 180) / 360) * 42) / 11); if (k <= 0) return null; const fs = faceSpot(path as never, c as Any, { max: 100 }); return <g key={n} opacity={k}><path d={path(c as Any) ?? ""} fill={k < 1 ? "#ffe0a0" : LIT} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" transform={`translate(0 ${-26 * (1 - ease(k))})`} />{fs && k >= 1 ? <ShapeFace x={fs.x} y={fs.y} s={fs.s} mood="grin" seed={`b${n}`} /> : null}</g>; })}</g>);
  }
  return <g>{out}</g>;
};

/** Areas two states claim (Kashmir's parts, the India-China sectors, Crimea; Natural Earth) belong to no one on this board:
 * a neutral hatch over them with a dashed edge, so no side's line is drawn as the border. */
const Neutral: React.FC = () => {
  const { path } = useMap();
  const d = LEFT_OUT.map((a) => path({ type: "Feature", properties: { name: a.name }, geometry: a.geometry } as Any) ?? "").join(" ");
  return (
    <g data-probe="skip">
      <defs><pattern id="neutral28" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={16} height={16} fill="#c9cede" /><rect width={7} height={16} fill="#98a1bd" /></pattern></defs>
      <path d={d} fill="#c9cede" stroke="#c9cede" strokeWidth={8} strokeLinejoin="round" /><path d={d} fill="url(#neutral28)" stroke="#5b6b93" strokeWidth={3} strokeDasharray="9 7" strokeLinejoin="round" />
    </g>
  );
};

/** The bar's gauge: a brass rail with a notch per bar; the red marker slides up it, the bar's figure on its flag. */
const Gauge: React.FC<{ m: M; acts: Any[]; g: Any; text?: string }> = ({ m, acts, g, text }) => {
  const n = Number(g?.n) || 18;
  let lvl = Number(g?.i) || 1;
  for (const a of actsOf(acts, "notch")) lvl += (Number(a.i) - lvl) * ease((m.t - frameOf(m, a)) / 16);
  const ru = kAct(m, acts, "runup", 44);
  if (ru > 0 && ru < 1) lvl += (n - lvl) * Math.sin(ru * Math.PI);
  const k = acts.some((a) => a.do === "gaugein") ? m.pop(fOf(m, acts, "gaugein")) : 1;
  if (k <= 0) return null;
  const x = 92, y0 = 216, y1 = 716, yOf = (i: number) => y1 - ((y1 - y0) * (i - 1)) / (n - 1), y = yOf(lvl), tw = Math.max(200, (text?.length ?? 0) * 30 + 44);
  return (
    <g transform={`translate(${(1 - k) * -320} 0)`}>
      <rect x={x - 25} y={y0 - 26} width={50} height={y1 - y0 + 52} rx={14} fill="#fbf4e2" stroke={INK} strokeWidth={6} />
      <rect x={x - 15} y={y} width={30} height={y1 + 14 - y} rx={6} fill={RED} />
      {Array.from({ length: n }, (_, i) => <line key={i} x1={x + 4} y1={yOf(i + 1)} x2={x + 25} y2={yOf(i + 1)} stroke={INK} strokeWidth={i % 6 === 0 ? 7 : 4} />)}
      <path d={`M${x + 28},${y} l34,-20 v40 Z`} fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {text && !(ru > 0 && ru < 1) && !(g?.wait && m.t < fOf(m, acts, "notch") + 12) ? <Tag x={x + 66} y={y - 34} w={tw} h={68} text={text} size={42} bg={RED} fg="#ffffff" hit={fOf(m, acts, "notch")} /> : null}
    </g>
  );
};

const Board: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, W = p.tl.width, H = p.tl.height, acts: Any[] = P.acts ?? [], b = P.board ?? {};
  const fine = P.detail === "fine", detail = fine ? "50m" : "110m";
  const cam = camAt(m, P.cams ?? [], W, H);
  const board = useMemo(() => {
    const field = names(b.field), gone = new Set<string>(names(b.gone));
    const rounds: ElimRound[] = [{ at: -100000, out: [...gone], dur: 1 }], named = new Set<string>(), sunk: { name: string; at: number }[] = [];
    for (const a of actsOf(acts, "sink")) {
      const out = names(a.names).filter((n) => !gone.has(n) && !named.has(n) && field.includes(n));
      out.forEach((n) => { named.add(n); sunk.push({ name: n, at: frameOf(m, a) + LEAD }); });
      if (out.length) rounds.push({ at: frameOf(m, a) + LEAD, out, dur: Math.min(24, 2 + out.length * 5) });
    }
    for (const a of actsOf(acts, "sweep")) {
      const keep = new Set(names(P.keep)), out = names(b.out).filter((n) => !gone.has(n) && !named.has(n) && !keep.has(n));
      if (out.length) rounds.push({ at: frameOf(m, a), out, dur: 36, order: "west" });
    }
    return { field, rounds, sunk, gone: [...gone] };
  }, [JSON.stringify(P.board), JSON.stringify(P.acts), JSON.stringify(p.beat.events)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const near = useMemo(() => {
    if (!fine) return undefined;
    const R = Math.PI / 180, dist = (a: LL, c: LL) => Math.acos(Math.max(-1, Math.min(1, Math.sin(a[1] * R) * Math.sin(c[1] * R) + Math.cos(a[1] * R) * Math.cos(c[1] * R) * Math.cos((a[0] - c[0]) * R)))) / R;
    return countries("110m").filter((c: Any) => dist(mainCentroid(c) as LL, cam.center) < 42).map((c: Any) => c.properties.name as string);
  }, [fine, Math.round(cam.center[0] / 4), Math.round(cam.center[1] / 4)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const moods = [
    ...actsOf(acts, "worry").map((a) => ({ names: names(a.names), at: frameOf(m, a), mood: "worried" as Mood })),
    ...actsOf(acts, "relief").map((a) => ({ names: names(a.names), at: frameOf(m, a), mood: "grin" as Mood })),
  ].filter((l) => m.t >= l.at);
  const flagActs = actsOf(acts, "flags").filter((a) => m.t >= frameOf(m, a)), flagged = new Set(flagActs.flatMap((a) => names(a.names)));
  const wob = new Set(actsOf(acts, "wobble").filter((a) => m.t >= frameOf(m, a)).map((a) => a.name));
  const faceOf = new Map<string, { at: number; mood: Mood }>();
  for (const l of [...moods].sort((x, y) => x.at - y.at)) for (const n of l.names) faceOf.set(n, l);
  const dropAt = new Map(board.rounds.flatMap((r) => r.out.map((n) => [n, r.at] as const)));
  const field = near ? board.field.filter((n) => near.includes(n)) : board.field;
  const tally = acts.find((a) => a.do === "tally"), glass = fOf(m, acts, "glass"), qk = m.t - fOf(m, acts, "quake"), shake = qk >= 0 ? Math.sin(qk * 1.9) * 15 * Math.exp(-qk / 10) : 0;
  const quiet = (n: string) => !faceOf.has(n) && !flagged.has(n) && !wob.has(n);
  return (
    <Stage p={p} bg={BG} vignette={0.3}>
      <View zoom={1.015 + m.wave(150, 0.006)} cx={W / 2 + shake} cy={H / 2 + shake * 0.6}>
        <WorldMap key={`${p.beat.id}${near?.length ?? 0}`} w={W} h={H} kind="world" center={cam.center} scale={cam.scale} look="vintage" political={0} sea={SEA} land={LAND} detail={detail} only={near} hide={["Antarctica"]}>
          <SeaMarks gap={175} color="#6f97d6" opacity={0.6} />
          <Eliminate field={field} rounds={board.rounds} style="crack" fill={LIT} fills={Object.fromEntries([...wob].filter((n) => !dropAt.has(n)).map((n) => [n, SEA]))} sea={SEA} ghost={0.6} detail={detail} faces={field.filter(quiet)} faceMax={fine ? 140 : 110} />
          {actsOf(acts, "sink").flatMap((a, j) => names(a.names).slice(0, 1).map((n) => <Flagged key={`s${j}${n}`} name={n} from={frameOf(m, a)} to={frameOf(m, a) + LEAD + 2} t={m.t} detail={detail} />))}
          {flagActs.flatMap((a, j) => names(a.names).filter((n) => !wob.has(n)).map((n) => <Flagged key={`g${j}${n}`} name={n} from={frameOf(m, a)} to={dropAt.has(n) ? dropAt.get(n)! + 1 : 1e9} t={m.t} detail={detail} />))}
          {[...faceOf].filter(([n]) => !wob.has(n) && !(dropAt.has(n) && m.t >= dropAt.get(n)! - 2)).map(([n, l]) => <CountryFace key={n} name={n} mood={l.mood} hit={l.at} detail={detail} max={125} />)}
          {on(m, acts, "back") ? null : <Neutral />}
          <OnMap m={m} acts={acts} gone={board.gone} sunk={board.sunk} field={board.field} />
          {on(m, acts, "back") ? <Neutral /> : null}
          {P.disputed ? <><MapLabel at={[79, 38.6]} text="disputed" size={34} k={m.pop(m.at(String(P.disputed), 0))} /><MapLabel at={[95, 30.6]} text="disputed" size={34} k={m.pop(m.at(String(P.disputed), 0) + 4)} /></> : null}
          {actsOf(acts, "plate").map((a, i) => <SurvivorPlate key={i} name={a.name} label={a.label} text={P.fig?.[a.fig]} k={clamp01((m.t - frameOf(m, a)) / 10)} hit={frameOf(m, a)} out={(dropAt.get(a.name) ?? 1e9) - 2} dy={a.dy ?? -150} size={50} />)}
        </WorldMap>
      </View>
      <Gauge m={m} acts={acts} g={P.gauge} text={P.fig?.bar} />
      {tally ? <SurvivorBoard x={400} y={30} w={330} h={176} label="LEFT" steps={[{ at: -1000, value: P.fig?.[tally.from] ?? "" }, { at: frameOf(m, tally), value: P.fig?.[tally.to] ?? "" }]} k={clamp01((m.t - frameOf(m, tally) + 14) / 12)} /> : null}
      {m.t >= glass ? (() => { const u = ease((m.t - glass) / 62), x = 420 + 1080 * u, y = 440 + Math.sin(u * 6) * 100; return <g data-probe="skip" transform={`translate(${Math.max(0, m.t - glass - 66) ** 2 * 1.2} 0)`}><circle cx={x} cy={y} r={128} fill="#ffffff" opacity={0.16} /><circle cx={x} cy={y} r={128} fill="none" stroke={INK} strokeWidth={26} /><circle cx={x} cy={y} r={128} fill="none" stroke={GOLD} strokeWidth={13} /><line x1={x + 98} y1={y + 98} x2={x + 196} y2={y + 196} stroke={INK} strokeWidth={32} strokeLinecap="round" /><line x1={x + 104} y1={y + 104} x2={x + 192} y2={y + 192} stroke="#8a5a2e" strokeWidth={18} strokeLinecap="round" /></g>; })() : null}
    </Stage>
  );
};
export default Board;
