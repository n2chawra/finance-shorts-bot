/**
 * S-20261226-wa-4 (Story, fact): France's longest land border is with Brazil, 730 km round French Guiana (CNES), against
 * 623 km with Spain (Assemblée nationale). A close map of the Guianas and the Amazon's mouth (Mercator, Natural Earth
 * 1:10m), French Guiana wearing the tricolour above a rainforest-green Brazil, their shared line glowing; a small
 * framed map of France and Spain, that border in the same glow. The neighbours stay plain: no names, quiet lines.
 */
import React from "react";
import { geoContains, geoMercator, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import type { Feature, FeatureCollection, Geometry, MultiLineString } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import world10 from "world-atlas/countries-10m.json";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { INK } from "../../flat/kit";
import { RIVERS } from "./art-20261226-wa-4";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "story" as const;
const W = 1080, H = 1920, PX = 165;                       // px per degree at the equator
const BLUE = "#1f4fb4", WHITE = "#fbfaf4", RED = "#e0313c", SEA = "#3fa3cf", GLOW = "#ffd21f";

type Land = Feature<Geometry, { name: string }>;
type Topo = Topology<{ countries: GeometryCollection<{ name: string }> }>;
const topo = world10 as unknown as Topo;
const all = (feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>).features;
const land = (n: string): Land => all.find((c) => c.properties.name === n)!;
const nameOf = (o: unknown) => (o as { properties: { name: string } }).properties.name;
const shared = (a: string, b: string) => mesh(topo as never, topo.objects.countries as never, ((p: unknown, q: unknown) =>
  (nameOf(p) === a && nameOf(q) === b) || (nameOf(p) === b && nameOf(q) === a)) as never) as MultiLineString;
/** the pieces of France inside a box: French Guiana, or the mainland with Corsica */
const france = (x0: number, y0: number, x1: number, y1: number): Land => {
  const f = land("France"), g = f.geometry as unknown as { coordinates: [number, number][][][] };
  return { ...f, geometry: { type: "MultiPolygon", coordinates: g.coordinates.filter((p) => { const [x, y] = p[0]![0]!; return x > x0 && x < x1 && y > y0 && y < y1; }) } };
};
const GUIANE = france(-56, 1, -50, 7), METRO = france(-6, 41, 10, 52);

const proj = geoMercator().center([-53.15, 4.05]).scale(PX * 180 / Math.PI).translate([W / 2, 790]).clipExtent([[-60, -60], [W + 60, H + 60]]);
const path = geoPath(proj);
const d = (g: Parameters<typeof path>[0]) => path(g) ?? "";
const BR = land("Brazil"), SR = land("Suriname"), GY = land("Guyana");

const rnd = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
/** the canopy: tree crowns on a jittered grid, only where Brazil is */
const TREES = (() => {
  const r = rnd(77), out: { x: number; y: number; s: number; c: number; q: boolean }[] = [];
  for (let y = 480; y < H + 40; y += 31) for (let x = -20; x < W + 40; x += 37) {
    const px = x + (r() - 0.5) * 26, py = y + (r() - 0.5) * 20, s = 10 + r() * 10, c = Math.floor(r() * 4), skip = r() < 0.2;
    const ll = proj.invert!([px, py]), foot = proj.invert!([px, py - s * 2]), side = proj.invert!([px + s * 1.8, py]);
    if (!skip && ll && foot && side && [ll, foot, side].every((p) => geoContains(BR, p))) out.push({ x: px, y: py, s, c, q: false });
    else if (!skip && c < 2 && ll && foot && side && [ll, foot, side].every((p) => geoContains(SR, p) || geoContains(GY, p))) out.push({ x: px, y: py, s: s * 0.9, c, q: true });
  }
  return out;
})();
const CROWN = ["#2f8f4a", "#277f42", "#3a9c50", "#227339"];

const Glow: React.FC<{ line: string; w: number }> = ({ line, w }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={line} stroke={GLOW} strokeWidth={w * 4.6} opacity={0.2} />
    <path d={line} stroke={GLOW} strokeWidth={w * 3} opacity={0.36} />
    <path d={line} stroke={INK} strokeWidth={w * 1.7} />
    <path d={line} stroke={GLOW} strokeWidth={w} />
    <path d={line} stroke="#fffbe0" strokeWidth={w * 0.34} />
  </g>
);

const Tricolour: React.FC<{ id: string; g: string; box: [[number, number], [number, number]]; line: number; at?: [number, number] }> = ({ id, g, box: [[x0, y0], [x1, y1]], line, at = [1 / 3, 2 / 3] }) => {
  const w = x1 - x0;
  return (
    <g>
      <defs><clipPath id={id}><path d={g} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect x={x0} y={y0} width={w} height={y1 - y0} fill={WHITE} />
        <rect x={x0} y={y0} width={w * at[0]} height={y1 - y0} fill={BLUE} />
        <rect x={x0 + w * at[1]} y={y0} width={w} height={y1 - y0} fill={RED} />
        <path d={g} fill="none" stroke="#0b1230" strokeOpacity={0.13} strokeWidth={line * 4} strokeLinejoin="round" />
      </g>
      <path d={g} fill="none" stroke={INK} strokeWidth={line} strokeLinejoin="round" />
    </g>
  );
};

/** France and Spain, framed like a photo laid on the map */
const IN = { x: 56, y: 1146, w: 440, h: 378 };
const Inset: React.FC = () => {
  const p = geoPath(geoMercator().center([0.7, 45.1]).scale(20.5 * 180 / Math.PI).translate([IN.w / 2, IN.h / 2]).clipExtent([[-20, -20], [IN.w + 20, IN.h + 20]]));
  const g = (l: Parameters<typeof p>[0]) => p(l) ?? "";
  const es = p.bounds(land("Spain")), eh = 190, ey = es[0][1];
  return (
    <g transform={`translate(${IN.x} ${IN.y})`}>
      <defs>
        <clipPath id="in4"><rect width={IN.w} height={IN.h} rx={20} /></clipPath>
        <clipPath id="es4"><path d={g(land("Spain"))} /></clipPath>
      </defs>
      <rect x={10} y={16} width={IN.w} height={IN.h} rx={24} fill="#0c1c14" opacity={0.45} />
      <rect x={-10} y={-10} width={IN.w + 20} height={IN.h + 20} rx={28} fill={brand.paper} stroke={INK} strokeWidth={5} />
      <g clipPath="url(#in4)">
        <rect width={IN.w} height={IN.h} fill={SEA} />
        {all.filter((c) => ["Portugal", "Italy", "Switzerland", "Germany", "Belgium", "Luxembourg", "Netherlands", "United Kingdom", "Ireland", "Austria", "Algeria", "Morocco", "Tunisia", "Andorra", "Liechtenstein"].includes(c.properties.name))
          .map((c) => <path key={c.properties.name} d={g(c)} fill="#dccfae" stroke="#8d8468" strokeWidth={1.6} />)}
        <g clipPath="url(#es4)">
          <rect y={ey - 5} width={IN.w} height={400} fill="#c8202b" /><rect y={ey + eh * 0.27} width={IN.w} height={eh * 0.5} fill="#f7c325" />
        </g>
        <path d={g(land("Spain"))} fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <Tricolour id="fr4" g={g(METRO)} box={[[p.bounds(METRO)[0][0] + 14, p.bounds(METRO)[0][1]], [p.bounds(METRO)[1][0] - 34, p.bounds(METRO)[1][1]]]} line={3} />
        <Glow line={g(shared("France", "Spain"))} w={6} />
      </g>
      <rect width={IN.w} height={IN.h} rx={20} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

const Art: React.FC = () => {
  const gu = d(GUIANE), brazil = d(BR), r = rnd(5);
  const coast = [brazil, d(SR), d(GY), gu];
  const waves = Array.from({ length: 74 }, () => [r() * W, r() * 1500, 0.7 + r() * 0.6] as const);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <linearGradient id="sea4" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stopColor="#5dbcdc" /><stop offset="50%" stopColor="#2f8dc0" /><stop offset="100%" stopColor="#17578f" /></linearGradient>
        <linearGradient id="br4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5fba62" /><stop offset="100%" stopColor="#3f9c50" /></linearGradient>
        <radialGradient id="sun4" cx="85%" cy="38%" r="80%"><stop offset="0%" stopColor="#fff2c0" stopOpacity={0.3} /><stop offset="60%" stopColor="#fff2c0" stopOpacity={0} /></radialGradient>
        <clipPath id="brc4"><path d={brazil} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#sea4)" />
      {waves.map(([x, y, s], i) => <path key={i} d={`M${x} ${y}q${11 * s} ${-11 * s} ${22 * s} 0q${11 * s} ${-11 * s} ${22 * s} 0`} fill="none" stroke="#d5f0fa" strokeWidth={3.5} strokeLinecap="round" opacity={0.32} />)}
      {/* shallows along the coast, then the land's shadow */}
      {[70, 40, 16].map((w, i) => <g key={w} opacity={[0.16, 0.24, 0.5][i]}>{coast.map((c, j) => <path key={j} d={c} fill="none" stroke="#bfeaf0" strokeWidth={w} strokeLinejoin="round" />)}</g>)}
      <g transform="translate(9 12)" opacity={0.4}>{coast.map((c, j) => <path key={j} d={c} fill="#0c2f45" />)}</g>
      {/* the neighbours: one plain tone, a thin quiet line */}
      {[SR, GY].map((c) => <path key={c.properties.name} d={d(c)} fill="#cfd3a4" stroke="#8f9670" strokeWidth={2.5} strokeLinejoin="round" />)}
      {TREES.filter((t) => t.q).map((t, i) => (
        <g key={i} transform={`translate(${t.x} ${t.y})`} fill={t.c ? "#a9b57d" : "#b3bd88"}>
          <circle cx={-t.s * 0.6} r={t.s * 0.72} /><circle cx={t.s * 0.6} cy={1} r={t.s * 0.7} /><circle cy={-t.s * 0.45} r={t.s * 0.82} />
        </g>
      ))}
      <path d={brazil} fill="url(#br4)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <g clipPath="url(#brc4)">
        {TREES.filter((t) => !t.q).map((t, i) => (
          <g key={i} transform={`translate(${t.x} ${t.y})`}>
            <ellipse cx={4} cy={t.s * 0.75} rx={t.s * 1.25} ry={t.s * 0.5} fill="#175a2e" opacity={0.45} />
            <circle cx={-t.s * 0.6} r={t.s * 0.72} fill={CROWN[t.c]} /><circle cx={t.s * 0.6} cy={1} r={t.s * 0.7} fill={CROWN[t.c]} />
            <circle cy={-t.s * 0.45} r={t.s * 0.82} fill={CROWN[t.c]} /><circle cx={-t.s * 0.25} cy={-t.s * 0.7} r={t.s * 0.34} fill="#7fcf74" opacity={0.75} />
          </g>
        ))}
        {[["#1f6f86", 5], ["#58c0dd", 0]].map(([c, extra]) => RIVERS.map(([w, pts], i) => (
          <path key={`${c}${i}`} d={d({ type: "LineString", coordinates: pts })} fill="none" stroke={c as string} strokeWidth={w + (extra as number)} strokeLinecap="round" strokeLinejoin="round" />
        )))}
      </g>
      {/* French Guiana, lifted off the sheet a little */}
      <path d={gu} fill="#0c2417" opacity={0.42} transform="translate(12 18)" />
      <Tricolour id="gu4" g={gu} box={path.bounds(GUIANE)} line={6} at={[0.31, 0.69]} />
      <Glow line={d(shared("France", "Brazil"))} w={15} />
      <rect width={W} height={H} fill="url(#sun4)" />
      <Inset />
    </svg>
  );
};

const Km: React.FC<{ x: number; y: number; size: number; text: string }> = ({ x, y, size, text }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", background: GLOW, color: INK, fontSize: size, fontWeight: 900, lineHeight: 1.1, padding: "8px 22px", borderRadius: 16,
    border: `5px solid ${INK}`, boxShadow: "0 8px 20px rgba(0,0,0,.4)", whiteSpace: "nowrap" }}>{text}</div>
);

const Story: React.FC = () => (
  <Slide kind={KIND} bg={SEA} art={<Art />}>
    <Scrim top={560} bottom={420} color="10,30,52" />
    <Headline kind={KIND} y={262} size={84} accent={brand.accent}>France’s longest land border is with <b>Brazil</b></Headline>
    <div data-text style={{ position: "absolute", left: 543, top: 690, transform: "translate(-50%,-50%)", background: brand.paper, color: INK, fontSize: 42, fontWeight: 800, lineHeight: 1.12, textAlign: "center", padding: "12px 24px", borderRadius: 16,
      border: `5px solid ${INK}`, boxShadow: "0 6px 18px rgba(0,0,0,.35)", whiteSpace: "nowrap" }}>French Guiana,<br />part of France</div>
    <Km x={820} y={1010} size={76} text="730 km" />
    <div data-text style={{ position: "absolute", left: 790, top: 1270, transform: "translate(-50%,-50%)", color: "#ffffff", fontSize: 92, fontWeight: 900, letterSpacing: "0.08em", lineHeight: 1.1, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>Brazil</div>
    <Km x={IN.x + 300} y={IN.y + 322} size={52} text="623 km" />
    <Foot kind={KIND} brand={brand} source="Data: CNES, Assemblée nationale" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Story] };
export default item;
