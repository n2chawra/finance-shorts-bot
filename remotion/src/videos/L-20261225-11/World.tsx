// The map beats: the world with every country at its true size or at the size its land border gives it. What changes and
// when is the beat's `acts`, each on a spoken word: islands with no border shrink out of the sea (`vanish`), countries
// swell or shrink (`grow`), a red rope runs along a country's shared borders (`rope`), a ship sails where a country
// stood, gulls lift off, a country hops. `done` lists what already changed in earlier beats, so the map keeps its
// story. Sizes are the table's (borderFactors, flat/bordersize.tsx); figures are its text or `params.fig`.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, Tag, View, motion } from "../../flat/kit";
import { WorldMap, country, countries, useAt } from "../../flat/map";
import { lerpView, mainCentroid } from "../../flat/eliminate";
import { LandBorder, SeaMarks, SizedWorld, borderFactors, mainPoint } from "../../flat/bordersize";
import { FlagArt, hasFlag } from "../../flat/flags";
import { Ring, Sign, Stamp } from "../../flat/life";
import { Seabird } from "../../flat/nature";
import type { Mood } from "../../flat/faces";
import type { TableData } from "../../flat/choropleth";
import { actsOf, clamp01, ease, frameOf, type Any, type M } from "./props";

type LL = [number, number];
const SEA = "#86bcd6", LAND = "#eadfc2";
const REGION: Record<string, string[]> = {
  OC: ["Australia", "New Zealand", "Fiji", "Solomon Is.", "Vanuatu", "Samoa", "Tonga", "Kiribati", "Marshall Is.", "Micronesia", "Nauru", "Palau", "Papua New Guinea"],
  AS: ["Afghanistan", "Armenia", "Azerbaijan", "Bahrain", "Bangladesh", "Bhutan", "Brunei", "Cambodia", "China", "Georgia", "India", "Indonesia", "Iran", "Iraq", "Japan", "Jordan", "Kazakhstan", "Kuwait", "Kyrgyzstan", "Laos", "Lebanon", "Malaysia", "Maldives", "Mongolia", "Myanmar", "Nepal", "North Korea", "Oman", "Pakistan", "Philippines", "Qatar", "Russia", "Saudi Arabia", "Singapore", "South Korea", "Sri Lanka", "Syria", "Tajikistan", "Thailand", "Timor-Leste", "Turkey", "Turkmenistan", "United Arab Emirates", "Uzbekistan", "Vietnam", "Yemen"],
  EU: ["Albania", "Andorra", "Austria", "Belarus", "Belgium", "Bosnia and Herz.", "Bulgaria", "Croatia", "Czechia", "Denmark", "Estonia", "Finland", "France", "Germany", "Greece", "Hungary", "Iceland", "Ireland", "Italy", "Latvia", "Liechtenstein", "Lithuania", "Luxembourg", "Macedonia", "Malta", "Moldova", "Monaco", "Montenegro", "Netherlands", "Norway", "Poland", "Portugal", "Romania", "San Marino", "Serbia", "Slovakia", "Slovenia", "Spain", "Sweden", "Switzerland", "Ukraine", "United Kingdom", "Vatican"],
  AM: ["Antigua and Barb.", "Argentina", "Bahamas", "Barbados", "Belize", "Bolivia", "Brazil", "Canada", "Chile", "Colombia", "Costa Rica", "Cuba", "Dominica", "Dominican Rep.", "Ecuador", "El Salvador", "Grenada", "Guatemala", "Guyana", "Haiti", "Honduras", "Jamaica", "Mexico", "Nicaragua", "Panama", "Paraguay", "Peru", "Saint Lucia", "St. Kitts and Nevis", "St. Vin. and Gren.", "Suriname", "Trinidad and Tobago", "United States of America", "Uruguay", "Venezuela"],
};
const placed = new Set(Object.values(REGION).flat());
const expand = (list: string[] | undefined, all: string[]): string[] => (list ?? []).flatMap((n) => (n === "ALL" ? all : n === "AF" ? all.filter((x) => !placed.has(x)) : REGION[n] ?? [n]));

/** The countries the map beats name: each wears its flag when its word comes (`flag` acts) and on its plate. */
const FLAGGED: { flag: string }[] = [
  { flag: "Australia" }, { flag: "New Zealand" }, { flag: "Fiji" }, { flag: "Papua New Guinea" }, { flag: "Indonesia" }, { flag: "Japan" }, { flag: "Philippines" },
  { flag: "Sri Lanka" }, { flag: "Mexico" }, { flag: "Bangladesh" }, { flag: "Laos" }, { flag: "France" }, { flag: "Russia" }, { flag: "China" }, { flag: "Canada" },
  { flag: "United Kingdom" }, { flag: "Ireland" }, { flag: "Austria" }, { flag: "Spain" }, { flag: "Switzerland" }, { flag: "Italy" }, { flag: "Germany" },
  { flag: "Madagascar" }, { flag: "Dem. Rep. Congo" }, { flag: "Congo" }, { flag: "Mali" }, { flag: "Algeria" }, { flag: "Gambia" }, { flag: "Lesotho" }, { flag: "South Africa" },
  { flag: "Cuba" }, { flag: "Jamaica" }, { flag: "Brazil" }, { flag: "Chile" }, { flag: "Ecuador" }, { flag: "Kazakhstan" }, { flag: "United States of America" }, { flag: "Mongolia" },
  { flag: "Pakistan" }, { flag: "India" }, { flag: "Iceland" }, { flag: "Malta" }, { flag: "Haiti" }, { flag: "Singapore" }, { flag: "Malaysia" }, { flag: "Vietnam" }, { flag: "Thailand" },
  { flag: "Senegal" }, { flag: "Mauritius" }, { flag: "Seychelles" }, { flag: "Bahamas" }, { flag: "Barbados" }, { flag: "Denmark" }, { flag: "Guinea" },
];
const FLAG_SET = new Set(FLAGGED.map((f) => f.flag));
const SHORT: Record<string, string> = { "United States of America": "USA", "United Kingdom": "UK", "Dem. Rep. Congo": "DR Congo", "Dominican Rep.": "Dominican Rep.", "Papua New Guinea": "Papua New Guinea" };

/** The camera: each key eased in from its word over most of a second, then a slow drift; straight across the flat map. */
function camAt(m: M, cams: Any[]): { center: LL; scale: number } {
  let v = { center: cams[0].c as LL, scale: cams[0].s as number };
  for (const k of cams.slice(1)) {
    const e = (m.t - m.at(String(k.at), 0)) / (k.dur ?? 26);
    if (e <= 0) continue;
    const to = { center: k.c as LL, scale: k.s as number }, u = ease(e);
    v = { center: [v.center[0] + (to.center[0] - v.center[0]) * u, v.center[1] + (to.center[1] - v.center[1]) * u], scale: lerpView(v, to, e).scale };
  }
  const q = 300 / v.scale;
  return { center: [v.center[0] + m.wave(230, 0.9 * q), v.center[1] + m.wave(290, 0.6 * q)], scale: v.scale * (1 + m.t * 0.0002) };
}

const Plate: React.FC<{ m: M; a: Any; data: TableData; fig: Record<string, string> }> = ({ m, a, data, fig }) => {
  const at = useAt();
  const ll = mainPoint(a.name);
  const f = frameOf(m, a), k = f < 0 ? 1 : m.pop(f), xy = ll ? at(ll) : null;
  const gone = a.out ? clamp01((m.t - m.at(String(a.out), 1e9)) / 8) : 0;
  if (!xy || k <= 0 || gone >= 1) return null;
  const text = a.text === false ? "" : a.fig ? fig[a.fig] ?? "" : data.text?.[a.name] ?? "";
  const label = (SHORT[a.name] ?? a.name).toUpperCase(), fl = hasFlag(a.name) && FLAG_SET.has(a.name);
  const w = (fl ? 84 : 28) + Math.max(label.length * 25, text.length * 25) + 16, h = text ? 106 : 66;
  const cx = Math.max(60, Math.min(1860 - w, xy[0] + (a.dx ?? 0) - w / 2)), cy = Math.max(xy[0] > 1000 ? 230 : 90, Math.min(740 - h, xy[1] + (a.dy ?? -190)));
  return (
    <g opacity={Math.min(1, k * 2) * (1 - gone)} transform={`translate(0 ${(1 - Math.min(1.1, k)) * -60 + m.wave(70, 3)})`}>
      <line x1={cx + w / 2} y1={cy + h - 4} x2={xy[0]} y2={xy[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" /><line x1={cx + w / 2} y1={cy + h - 4} x2={xy[0]} y2={xy[1]} stroke="#ffd84a" strokeWidth={4} strokeLinecap="round" />
      <rect x={cx + 6} y={cy + 8} width={w} height={h} rx={14} fill={INK} opacity={0.3} /><rect x={cx} y={cy} width={w} height={h} rx={14} fill="#fffaf0" stroke={INK} strokeWidth={6} />
      {fl ? <FlagArt name={a.name} x={cx + 14} y={cy + 14} w={58} h={39} wave={false} /> : null}
      <text x={cx + (fl ? 84 : 20)} y={cy + 47} fontFamily="Poppins" fontWeight={900} fontSize={36} fill={INK}>{label}</text>
      {text ? <text x={cx + (fl ? 84 : 20)} y={cy + 90} fontFamily="Poppins" fontWeight={800} fontSize={38} fill="#c8322b">{text}</text> : null}
    </g>
  );
};

/** A ship crossing the open water, from the first point to the last. */
const Ship: React.FC<{ m: M; a: Any }> = ({ m, a }) => {
  const at = useAt();
  const u = clamp01((m.t - frameOf(m, a)) / (a.dur ?? 70));
  const p = at(a.via[0]), q = at(a.via[1]);
  if (!p || !q || u <= 0) return null;
  const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u + m.wave(24, 5), s = a.s ?? 1, dir = q[0] >= p[0] ? 1 : -1;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s}) rotate(${m.wave(30, 4)})`} opacity={clamp01(u * 12)} data-probe="skip">
      <path d="M-150,24 q40,-14 80,0 t80,0" fill="none" stroke="#f4fbfb" strokeWidth={7} opacity={0.8} strokeLinecap="round" />
      <path d="M-70,0 L70,0 L52,34 L-58,34 Z" fill="#c8553d" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={-60} y={-28} width={26} height={28} fill="#fbf4e2" stroke={INK} strokeWidth={5} />
      {["#f2b544", "#3fa66b", "#3a7fd5"].map((c, i) => <rect key={c} x={-28 + i * 28} y={-26} width={26} height={26} fill={c} stroke={INK} strokeWidth={5} />)}
    </g>
  );
};

const OnMap: React.FC<{ m: M; acts: Any[]; fig: Record<string, string>; data: TableData }> = ({ m, acts, fig, data }) => {
  const at = useAt();
  return (
    <g>
      {actsOf(acts, "rope").map((a, i) => <LandBorder key={`r${i}`} name={a.name} withName={a.with} k={ease((m.t - frameOf(m, a)) / (a.dur ?? 28)) * (a.out ? 1 - clamp01((m.t - m.at(String(a.out), 1e9)) / 8) : 1)} width={a.w ?? 12} />)}
      {actsOf(acts, "ship").map((a, i) => <Ship key={`s${i}`} m={m} a={a} />)}
      {actsOf(acts, "gulls").map((a, i) => {
        const xy = at(a.ll), f = m.t - frameOf(m, a);
        if (!xy || f < 0) return null;
        return <g key={`g${i}`} data-probe="skip">{[0, 1, 2, 3, 4].map((j) => <Seabird key={j} x={xy[0] + (j - 2) * 70 + f * (j - 1.5) * 1.6} y={xy[1] - f * (2.6 + j * 0.3) + j * 16} s={46} t={m.t} phase={j} dir={j > 1 ? 1 : -1} />)}</g>;
      })}
      {actsOf(acts, "ring").map((a, i) => { const ll = a.ll ?? mainPoint(a.name), xy = ll ? at(ll) : null; return xy ? <Ring key={`o${i}`} x={xy[0]} y={xy[1]} r={a.r ?? 120} k={m.pop(frameOf(m, a))} hit={frameOf(m, a)} seed={`o${i}`} color="#ffd84a" /> : null; })}
      {actsOf(acts, "question").map((a, i) => {
        const xy = at(a.ll), k = frameOf(m, a) < 0 ? 1 : m.pop(frameOf(m, a));
        return xy && k > 0 ? <g key={`q${i}`} transform={`translate(${xy[0]} ${xy[1] + m.wave(34, 9)}) rotate(${m.wave(46, 7)}) scale(${k * (a.s ?? 1)})`}><circle r={96} fill="#fffaf0" stroke={INK} strokeWidth={8} /><text y={52} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={150} fill="#e8453c">?</text></g> : null;
      })}
      {actsOf(acts, "plate").map((a, i) => <Plate key={`p${i}${a.name}`} m={m} a={a} data={data} fig={fig} />)}
      {actsOf(acts, "sign").map((a, i) => { const xy = at(a.ll); return xy ? <Sign key={`n${i}`} x={xy[0]} y={xy[1]} text={a.fig ? fig[a.fig] ?? "" : a.text} h={a.h ?? 100} pole={a.pole ?? 100} k={m.pop(frameOf(m, a))} seed={`n${i}`} /> : null; })}
    </g>
  );
};

const World: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const data = P.data as TableData, acts: Any[] = P.acts ?? [], fig = P.fig ?? {};
  const factors = useMemo(() => borderFactors(data), [data]);
  const all = useMemo(() => Object.keys(data.values), [data]);
  const cam = camAt(m, P.cams ?? [{ c: [10, 20], s: 300 }]);
  const fine = P.detail === "fine", detail = fine ? "50m" : "110m";
  // every country's own clock: done before this beat, or changing on an act's word (a region ripples west to east)
  const plan = useMemo(() => {
    const start = new Set(expand(P.done, all));
    for (const n of expand(P.except, all)) start.delete(n);
    const when: Record<string, { f: number; dur: number }> = {};
    for (const a of acts.filter((x) => x.do === "vanish" || x.do === "grow")) {
      const names = expand(a.names, all).filter((n) => !start.has(n) && !(n in when) && !expand(a.not, all).includes(n) && (a.do === "vanish" ? data.values[n] === 0 : (data.values[n] as number) > 0));
      const xs = names.map((n) => ({ n, x: mainPoint(n)?.[0] ?? 0 })).sort((u, v) => u.x - v.x);
      xs.forEach((q, i) => { when[q.n] = { f: frameOf(m, a) + (names.length > 1 ? (i / names.length) * (a.spread ?? Math.min(34, names.length * 5)) : 0), dur: a.dur ?? (a.do === "vanish" ? 24 : 28) }; });
    }
    return { start, when };
  }, [p.beat.id, data]);   // eslint-disable-line react-hooks/exhaustive-deps
  const home = acts.find((a) => a.do === "home"), hf = home ? frameOf(m, home) : 1e9;
  const prog = (n: string): number => {
    const w = plan.when[n];
    let k = plan.start.has(n) ? 1 : w ? clamp01((m.t - w.f) / w.dur) : 0;
    if (m.t > hf) k *= 1 - ease((m.t - hf - (((mainPoint(n)?.[0] ?? 0) + 180) / 360) * 30) / 26);
    return k;
  };
  const oneOf = (name: string, dur: number) => (n: string): number => { for (const a of actsOf(acts, name)) if (expand(a.names, all).includes(n)) { const u = (m.t - frameOf(m, a)) / dur; if (u > 0 && u < 1) return u; } return 0; };
  const hopOf = oneOf("hop", 18), shakeOf = oneOf("shake", 34);
  const flags: Record<string, number> = {};
  for (const a of actsOf(acts, "flag")) for (const n of a.names as string[]) if (FLAG_SET.has(n)) flags[n] = clamp01((m.t - frameOf(m, a)) / 8);
  const moodOf = (n: string): Mood | undefined => { let r: Mood | undefined; for (const a of actsOf(acts, "mood")) if (m.t >= frameOf(m, a) && (a.names as string[]).includes(n)) r = a.mood; return r; };
  const near = useMemo(() => {
    if (!fine) return undefined;
    const r = Math.PI / 180, [x0, y0] = cam.center;
    return countries("110m").concat(countries("50m")).filter((c: Any) => { const [x, y] = mainCentroid(c) as LL; return Math.acos(Math.min(1, Math.sin(y * r) * Math.sin(y0 * r) + Math.cos(y * r) * Math.cos(y0 * r) * Math.cos((x - x0) * r))) / r < (P.reach ?? 34); }).map((c: Any) => c.properties.name as string);
  }, [fine, Math.round(cam.center[0] / 4), Math.round(cam.center[1] / 4)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const stamp = acts.find((a) => a.do === "stamp"), board = acts.find((a) => a.do === "board");
  const shakeAll = acts.filter((a) => a.do === "vanish").reduce((s, a) => Math.max(s, m.pulse(frameOf(m, a) + 12, 9)), 0);
  if (P.unknown && !country(P.unknown)) return null;
  return (
    <>
      <Stage p={p} bg={SEA} vignette={0.26}>
        <View zoom={1.01 + shakeAll * 0.015} cx={960 + Math.sin(m.t * 2.1) * 7 * shakeAll}>
          {/* a fresh map whenever its set of outlines changes: the 50m data has two shapes under Australia's id, and React keeps a stale one */}
          <WorldMap key={`${p.beat.id}${near ? near.length + near.join("") : ""}`} w={1920} h={1080} kind="world" rim={false} center={cam.center} scale={cam.scale} political={0.55} land={LAND} sea={SEA} border="#5b5140" detail={detail} only={near} hide={["Antarctica"]}>
            <SeaMarks />
            <SizedWorld data={data} factors={factors} detail={detail} k={(n) => (factors[n] ? prog(n) : 0)} gone={(n) => (factors[n] === 0 ? prog(n) : 0)} hop={hopOf} shake={shakeOf} flags={flags} mood={moodOf} faceMax={fine ? 170 : 130} />
            <OnMap m={m} acts={acts} fig={fig} data={data} />
          </WorldMap>
        </View>
        {board ? <Tag x={board.x ?? 90} y={board.y ?? 110} w={board.w ?? 560} h={104} text={board.fig ? fig[board.fig] ?? "" : board.text} size={board.size ?? 56} bg={"#ffd84a"} k={clamp01((m.t - frameOf(m, board)) / 8)} hit={frameOf(m, board) + 8} /> : null}
        {stamp ? <Stamp x={stamp.xy[0]} y={stamp.xy[1]} text={stamp.text} size={58} k={m.pop(frameOf(m, stamp))} hit={frameOf(m, stamp)} /> : null}
      </Stage>
      {P.source ? <SourceLine p={p} /> : null}
    </>
  );
};
export default World;
