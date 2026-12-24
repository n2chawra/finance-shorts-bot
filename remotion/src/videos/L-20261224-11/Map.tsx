// "If Your Country Is Too Low, It's Deleted": the board. The world map between the street-height scenes: every country
// with a Factbook mean elevation stands on it in sand gold with a face; a country under the round's floor takes its
// flag on its name, then drops under the board and leaves a dashed hole of water (the elimination kit's "drop"). Who
// is in and who goes comes from Python's maths (`cut`) through `params.board`; the gauge at the left edge shows which
// of the seven floors the water has reached, its figure from `params.fig`. Nothing here decides or types a number.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, Tag, View, motion } from "../../flat/kit";
import { WorldMap, country, countries, useAt, useMap } from "../../flat/map";
import { Eliminate, SurvivorBoard, SurvivorPlate, fitView, lerpView, mainCentroid, type ElimRound } from "../../flat/eliminate";
import { CountryFace, ShapeFace, faceSpot, type Mood } from "../../flat/faces";
import { FlagArt, hasFlag } from "../../flat/flags";
import { actsOf, clamp01, ease, fOf, frameOf, kAct, on, type Any, type M } from "./props";

type LL = [number, number];
type View2 = { center: LL; scale: number };
const SEA = "#3f8fb5", LAND = "#d8ccb0", GOLD = "#f0c060", BG = "#2f7da3";
const LEAD = 12;   // frames a named country wears its flag before it drops

// the countries the board's lines name: each wears its whole flag inside its outline on its word (flat/flags.tsx)
const FLAGGED: { flag: string }[] = [
  { flag: "Afghanistan" }, { flag: "Angola" }, { flag: "Argentina" }, { flag: "Armenia" }, { flag: "Australia" }, { flag: "Austria" },
  { flag: "Bangladesh" }, { flag: "Belarus" }, { flag: "Belgium" }, { flag: "Bosnia and Herz." }, { flag: "Botswana" }, { flag: "Brazil" },
  { flag: "Burundi" }, { flag: "Canada" }, { flag: "Chile" }, { flag: "China" }, { flag: "Croatia" }, { flag: "Czechia" },
  { flag: "Côte d'Ivoire" }, { flag: "Estonia" }, { flag: "Ethiopia" }, { flag: "France" }, { flag: "Gambia" }, { flag: "Germany" },
  { flag: "Ghana" }, { flag: "Greece" }, { flag: "Guinea-Bissau" }, { flag: "Hungary" }, { flag: "Iran" }, { flag: "Ireland" },
  { flag: "Italy" }, { flag: "Jamaica" }, { flag: "Japan" }, { flag: "Kenya" }, { flag: "Kyrgyzstan" }, { flag: "Latvia" },
  { flag: "Liberia" }, { flag: "Lithuania" }, { flag: "Mexico" }, { flag: "Moldova" }, { flag: "Mongolia" }, { flag: "Namibia" },
  { flag: "Norway" }, { flag: "Peru" }, { flag: "Poland" }, { flag: "Qatar" }, { flag: "Russia" }, { flag: "Rwanda" },
  { flag: "Senegal" }, { flag: "Serbia" }, { flag: "Slovenia" }, { flag: "South Africa" }, { flag: "Spain" }, { flag: "Sweden" },
  { flag: "Tajikistan" }, { flag: "Tanzania" }, { flag: "Togo" }, { flag: "Turkey" }, { flag: "Ukraine" }, { flag: "United Kingdom" },
  { flag: "United States of America" }, { flag: "Zambia" },
];
const FLAGGED_SET = new Set(FLAGGED.map((f) => f.flag));

const names = (v: Any): string[] => (!v ? [] : Array.isArray(v) ? v.flatMap((x) => (typeof x === "string" ? [x] : names(x))) : Array.isArray(v.x) ? v.x.filter((x: Any) => typeof x === "string") : []);

/** The camera: each key eased in over ~0.9 s from its word, then a slow drift so the board never stands still. */
function camAt(m: M, cams: Any[], w: number, h: number): View2 {
  const view = (k: Any): View2 => (k.fit ? fitView(k.fit, w, h, { pad: k.pad ?? 140 }) : { center: k.c as LL, scale: k.s as number });
  if (!cams.length) return { center: [10, 20], scale: 300 };
  let v = view(cams[0]);
  for (const k of cams.slice(1)) {
    const e = (m.t - m.at(String(k.at), 0)) / 27;
    if (e <= 0) continue;
    // straight across the flat board, never the short way round the date line (the board does not wrap)
    const to = view(k), u = ease(e), sc = lerpView(v, to, e).scale;
    v = { center: [v.center[0] + (to.center[0] - v.center[0]) * u, v.center[1] + (to.center[1] - v.center[1]) * u], scale: sc };
  }
  return { center: [v.center[0] + m.wave(260, 0.25), v.center[1] + m.wave(310, 0.15)], scale: v.scale * (1 + m.t * 0.00012) };
}

/** A named country's whole flag inside its outline, from its word until it starts to drop. */
const NamedFlag: React.FC<{ name: string; from: number; to: number; t: number; detail: "110m" | "50m" }> = ({ name, from, to, t, detail }) => {
  const { path } = useMap();
  const c = country(name, detail);
  if (!c || t < from || t > to || !hasFlag(name) || !FLAGGED_SET.has(name)) return null;
  const d = path(c as Any) ?? "";
  const [[x0, y0], [x1, y1]] = path.bounds(c as Any);
  const id = `nf24${name.replace(/[^a-zA-Z]/g, "")}${Math.round(from)}`;
  return (
    <g opacity={clamp01((t - from) / 5)}>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><FlagArt name={name} x={x0} y={y0} w={Math.max(4, x1 - x0)} h={Math.max(4, y1 - y0)} cover /></g>
      <path d={d} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

/** Things drawn in map coordinates on the acts' words: stripes on the countries that sit out, ripples where one sank,
 * a wobble on a country standing on the line, snowy ranges, every country rising back for the loop. */
const OnMap: React.FC<{ m: M; acts: Any[]; field: string[]; sunk: { name: string; at: number }[] }> = ({ m, acts, field, sunk }) => {
  const at = useAt();
  const { path } = useMap();
  const inField = useMemo(() => new Set(field), [field.join("|")]);   // eslint-disable-line react-hooks/exhaustive-deps
  const out: React.ReactNode[] = [];
  if (on(m, acts, "stripes")) {
    const k = kAct(m, acts, "stripes", 16), sit = ease(kAct(m, acts, "sit", 14));
    const d = countries("110m").filter((c: Any) => !inField.has(c.properties.name) && c.properties.name !== "Antarctica").map((c: Any) => path(c) ?? "").join(" ");
    out.push(
      <g key="stripes" opacity={k} transform={`translate(0 ${sit * 5})`} data-probe="skip">
        <defs><pattern id="sitout24" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width={14} height={14} fill="#b9b6ae" /><rect width={6} height={14} fill="#8f8c86" /></pattern></defs>
        <path d={d} fill="url(#sitout24)" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      </g>,
    );
  }
  // ripples spreading where each loser went under
  for (const s of sunk) {
    const age = m.t - s.at - 14;
    if (age < 0 || age > 70) continue;
    const c = country(s.name, "110m");
    const xy = c ? at(mainCentroid(c as Any) as LL) : null;
    if (xy) out.push(<g key={`rp${s.name}`} data-probe="skip">{[0, 14, 28].map((d) => (age > d ? <ellipse key={d} cx={xy[0]} cy={xy[1]} rx={(age - d) * 2.6} ry={(age - d) * 1.3} fill="none" stroke="#eafaff" strokeWidth={5} opacity={Math.max(0, 0.9 - (age - d) / 45)} /> : null))}</g>);
  }
  for (const a of acts) {
    const f = frameOf(m, a);
    if (m.t < f) continue;
    if (a.do === "wobble" || a.do === "underline") {
      const c = country(a.name, "50m");
      if (!c) continue;
      const d = path(c as Any) ?? "";
      const [[x0, y0], [x1, y1]] = path.bounds(c as Any);
      if (a.do === "wobble") {
        const u = (m.t - f) / 30, rock = Math.sin(u * 14) * 7 * Math.max(0, 1 - u);
        const fs = faceSpot(path as never, c as Any, { max: 150 });
        out.push(<g key={`wb${a.name}`} transform={`rotate(${rock} ${(x0 + x1) / 2} ${y1})`}><path d={d} fill={GOLD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />{fs ? <ShapeFace x={fs.x} y={fs.y} s={fs.s} mood={u < 1 ? "worried" : "grin"} seed={`wb${a.name}`} /> : null}</g>);
      } else {
        const k = ease((m.t - f) / 14);
        out.push(<g key={`ul${a.name}`}><line x1={x0 - 30} y1={y1 + 14} x2={x0 - 30 + (x1 - x0 + 60) * k} y2={y1 + 14} stroke={INK} strokeWidth={13} strokeLinecap="round" /><line x1={x0 - 30} y1={y1 + 14} x2={x0 - 30 + (x1 - x0 + 60) * k} y2={y1 + 14} stroke="#e8453c" strokeWidth={7} strokeLinecap="round" /></g>);
      }
    } else if (a.do === "ranges") {
      const k = ease((m.t - f) / 24);
      [[71, 39], [73.5, 41.6], [75, 41], [72.5, 38.4], [74.6, 39.6], [69.6, 39.2]].forEach((ll, i) => {
        const xy = at(ll as LL);
        if (xy && k > i / 8) out.push(<path key={`rg${i}`} d={`M${xy[0] - 26},${xy[1] + 16} L${xy[0]},${xy[1] - 22 * k} L${xy[0] + 26},${xy[1] + 16} Z M${xy[0] - 9},${xy[1] - 8 * k} L${xy[0]},${xy[1] - 22 * k} L${xy[0] + 9},${xy[1] - 8 * k} Z`} fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />);
      });
    } else if (a.do === "back") {
      out.push(
        <g key="back">
          {names(a.field).map((n) => {
            const c = country(n, "110m");
            if (!c) return null;
            const k = clamp01((m.t - f - (((mainCentroid(c as Any) as LL)[0] + 180) / 360) * 40) / 12);
            if (k <= 0) return null;
            const fs = faceSpot(path as never, c as Any, { max: 100 });
            return <g key={n} opacity={k}><path d={path(c as Any) ?? ""} fill={GOLD} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" transform={`translate(0 ${18 * (1 - ease(k))})`} />{fs && k >= 1 ? <ShapeFace x={fs.x} y={fs.y} s={fs.s} mood="happy" seed={`bk${n}`} /> : null}</g>;
          })}
        </g>,
      );
    }
  }
  return <g>{out}</g>;
};

/** The height gauge at the board's edge: a tube with a notch per floor, the water in it up to the floor reached, the
 * red marker on that notch with the floor's figure beside it (from params.fig). */
const Gauge: React.FC<{ m: M; acts: Any[]; g: Any; text?: string }> = ({ m, acts, g, text }) => {
  const n = Number(g?.n) || 7;
  let lvl = Number(g?.i) || 1;
  for (const a of actsOf(acts, "notch")) lvl += (Number(a.i) - lvl) * ease((m.t - frameOf(m, a)) / 16);
  const k = acts.some((a) => a.do === "gaugein") ? m.pop(fOf(m, acts, "gaugein")) : 1;
  if (k <= 0) return null;
  const x = 96, y0 = 250, y1 = 690, yOf = (i: number) => y1 - ((y1 - y0) * i) / n;
  const y = yOf(lvl);
  return (
    <g transform={`translate(${(1 - k) * -260} 0)`}>
      <rect x={x - 26} y={y0 - 24} width={52} height={y1 - y0 + 48} rx={26} fill="#fbf4e2" stroke={INK} strokeWidth={6} />
      <rect x={x - 17} y={y} width={34} height={y1 + 14 - y} rx={14} fill="#3f8fb5" />
      <path d={`M${x - 17},${y} q9,${-6 + m.wave(18, 3)} 17,0 t17,0`} fill="none" stroke="#f4fbfb" strokeWidth={4} />
      {Array.from({ length: n }, (_, i) => <line key={i} x1={x + 8} y1={yOf(i + 1)} x2={x + 26} y2={yOf(i + 1)} stroke={INK} strokeWidth={5} />)}
      <path d={`M${x + 30},${y} l34,-20 l0,40 Z`} fill="#e8453c" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {text ? <Tag x={x + 70} y={y - 36} w={220} h={72} text={text} size={42} bg="#e8453c" fg="#ffffff" hit={fOf(m, acts, "notch")} /> : null}
    </g>
  );
};

const Ledger: React.FC<{ m: M; at: number }> = ({ m, at }) => {
  const k = m.pop(at);
  if (k <= 0) return null;
  const open = clamp01((m.t - at - 6) / 14), x = 520, y = 330;
  return (
    <g transform={`translate(${x} ${y + (1 - k) * -360}) rotate(${-5 + m.wave(60, 1.5)})`} data-probe="skip">
      <rect x={-196} y={-112} width={400} height={240} rx={12} fill={INK} opacity={0.3} />
      <rect x={-200} y={-120} width={400} height={240} rx={12} fill="#2e5f7a" stroke={INK} strokeWidth={6} />
      <g transform={`scale(${open} 1)`}>
        <rect x={-190} y={-110} width={380} height={220} fill="#fbf4e2" stroke={INK} strokeWidth={4} />
        <line x1={0} y1={-110} x2={0} y2={110} stroke={INK} strokeWidth={4} />
        {Array.from({ length: 6 }, (_, i) => <g key={i}><line x1={-172} y1={-80 + i * 34} x2={-60} y2={-80 + i * 34} stroke={INK} strokeWidth={5} opacity={0.5} /><line x1={-44} y1={-80 + i * 34} x2={-18} y2={-80 + i * 34} stroke="#e8453c" strokeWidth={5} /><line x1={18} y1={-80 + i * 34} x2={130} y2={-80 + i * 34} stroke={INK} strokeWidth={5} opacity={0.5} /><line x1={146} y1={-80 + i * 34} x2={172} y2={-80 + i * 34} stroke="#e8453c" strokeWidth={5} /></g>)}
      </g>
    </g>
  );
};

const GameMap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const W = p.tl.width, H = p.tl.height;
  const acts: Any[] = P.acts ?? [];
  const b = P.board ?? {};
  const fine = P.detail === "fine";
  const detail = fine ? "50m" : "110m";
  const cam = camAt(m, P.cams ?? [], W, H);
  // the board: everything gone before this beat is water from the start; `sink` names go on their words (after
  // wearing their flag); a `sweep` takes the rest of this round's losers, less those named here or kept for later
  const board = useMemo(() => {
    const field = names(b.field);
    const gone = new Set<string>([...names(b.gone), ...names(b.done)]);
    const only = acts.find((a) => a.do === "only");
    if (only) for (const n of field) if (!names(only.names).includes(n)) gone.add(n);
    const rounds: ElimRound[] = [{ at: -100000, out: [...gone], dur: 1 }];
    const named = new Set<string>(), sunk: { name: string; at: number }[] = [];
    for (const a of actsOf(acts, "sink")) {
      const out = names(a.names).filter((n) => !gone.has(n) && !named.has(n) && field.includes(n));
      out.forEach((n) => { named.add(n); sunk.push({ name: n, at: frameOf(m, a) + LEAD }); });
      if (out.length) rounds.push({ at: frameOf(m, a) + LEAD, out, dur: Math.min(24, 4 + out.length * 4), order: a.order });
    }
    for (const a of actsOf(acts, "sweep")) {
      const keep = new Set(names(P.keep));
      const out = names(b.out).filter((n) => !gone.has(n) && !named.has(n) && !keep.has(n));
      if (out.length) rounds.push({ at: frameOf(m, a), out, dur: 40, order: "west" });
    }
    return { field, rounds, sunk };
  }, [JSON.stringify(P.board), JSON.stringify(P.acts), JSON.stringify(p.beat.events)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const near = useMemo(() => {
    if (!fine) return undefined;
    const rad = Math.PI / 180;
    const dist = (a: LL, c: LL) => Math.acos(Math.min(1, Math.sin(a[1] * rad) * Math.sin(c[1] * rad) + Math.cos(a[1] * rad) * Math.cos(c[1] * rad) * Math.cos((a[0] - c[0]) * rad))) / rad;
    return countries("110m").filter((c: Any) => dist(mainCentroid(c) as LL, cam.center) < 34).map((c: Any) => c.properties.name as string);
  }, [fine, Math.round(cam.center[0] / 4), Math.round(cam.center[1] / 4)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const hi = actsOf(acts, "hi").filter((a) => m.t >= frameOf(m, a)).flatMap((a) => names(a.names));
  const moods = [
    ...actsOf(acts, "worry").map((a) => ({ names: names(a.names), at: frameOf(m, a), mood: "worried" as Mood })),
    ...actsOf(acts, "relief").map((a) => ({ names: names(a.names), at: frameOf(m, a), mood: "grin" as Mood })),
  ].filter((l) => m.t >= l.at);
  const moodNames = new Set(moods.flatMap((l) => l.names));
  const dropAt = new Map(board.rounds.flatMap((r) => r.out.map((n) => [n, r.at] as const)));
  const field = near ? board.field.filter((n) => near.includes(n)) : board.field;
  const tally = acts.find((a) => a.do === "tally");
  const glass = fOf(m, acts, "glass");
  return (
    <Stage p={p} bg={BG} vignette={0.28}>
      <View zoom={1.01 + m.wave(150, 0.006)}>
        <WorldMap w={W} h={H} kind="world" center={cam.center} scale={cam.scale} lon0={P.lon0 ?? 0} look="vintage" political={0.22} sea={SEA} land={LAND} detail={detail} only={near}>
          <Eliminate field={field} rounds={board.rounds} style={b.style ?? "drop"} fill={GOLD} sea={SEA} ghost={0.4} hi={hi} detail={detail}
            faces={field.filter((n) => !moodNames.has(n))} faceMax={fine ? 150 : 110} />
          {[...actsOf(acts, "sink"), ...actsOf(acts, "flags")].flatMap((a, j) => names(a.names).slice(0, a.do === "sink" ? 1 : 9).map((n) => (
            <NamedFlag key={`nf${j}${n}`} name={n} from={frameOf(m, a)} to={a.do === "sink" ? frameOf(m, a) + LEAD + 1 : (dropAt.get(n) ?? 1e9) + 1} t={m.t} detail={detail} />
          )))}
          {moods.flatMap((l) => l.names.filter((n) => !(dropAt.has(n) && m.t >= (dropAt.get(n) ?? 1e9) - 2)).map((n) => (
            <CountryFace key={`${n}${l.at}`} name={n} mood={l.mood} k={1} hit={l.at} detail={detail} max={120} />
          )))}
          <OnMap m={m} acts={acts} field={board.field} sunk={on(m, acts, "ripples") || board.sunk.length ? board.sunk : []} />
          {actsOf(acts, "plate").map((a, i) => (
            <SurvivorPlate key={`pl${i}`} name={a.name} label={a.label ?? (a.name === "Côte d'Ivoire" ? "Ivory Coast" : a.name === "Bosnia and Herz." ? "Bosnia" : undefined)}
              text={P.fig?.[a.fig]} k={clamp01((m.t - frameOf(m, a)) / 10)} hit={frameOf(m, a)} out={a.out ? m.at(String(a.out), 1e9) : (dropAt.get(a.name) ?? 1e9) - 2} dy={a.dy ?? -150} size={46} />
          ))}
        </WorldMap>
      </View>
      <Gauge m={m} acts={acts} g={P.gauge} text={P.fig?.floor} />
      {tally ? <SurvivorBoard x={330} y={36} w={330} h={176} label="LEFT" steps={[{ at: -1000, value: P.fig?.[tally.from] ?? "" }, { at: frameOf(m, tally), value: P.fig?.[tally.to] ?? "" }]} k={clamp01((m.t - frameOf(m, tally) + 14) / 12)} /> : null}
      {actsOf(acts, "ledger").map((a, i) => <Ledger key={i} m={m} at={frameOf(m, a)} />)}
      {m.t >= glass ? (() => { const u = ease((m.t - glass) / 60); const x = 400 + 1100 * u, y = 430 + Math.sin(u * 6) * 90; return <g data-probe="skip"><circle cx={x} cy={y} r={130} fill="#ffffff" opacity={0.16} stroke={INK} strokeWidth={11} /><line x1={x + 92} y1={y + 92} x2={x + 190} y2={y + 190} stroke={INK} strokeWidth={24} strokeLinecap="round" /></g>; })() : null}
      {P.source ? <SourceLine p={p} /> : null}
    </Stage>
  );
};
export default GameMap;
