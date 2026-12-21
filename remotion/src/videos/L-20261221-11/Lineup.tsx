// Mountains side by side at their true heights, the place for every "this peak against that one" line of L-20261221-11
// (Elbrus against Everest, Chimborazo against Alaska's peak, Kilimanjaro on the savanna, Kosciuszko against its
// neighbours). Each mountain is one country's highest point: its height is the script's sourced table value
// (params.data, "@table.peak") drawn to one scale for the beat (the tallest named fills the frame), its plate shows the
// table's own text and its flag. On the words: a mountain pushes up out of the ground ("grow"), a climber walks up it
// and plants the flag ("climb"), a ring marks it ("ring"), a dashed line runs from one summit across to the others
// ("line"), the camera eases between keys (`cams`: x, y, zoom on a word). Nothing here holds a figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Ring } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { shortName, type TableData } from "../../flat/choropleth";
import { Climber, Cloud, Peak, Pine, PoleFlag, Snow, clamp01, ease, type Any } from "./props";

const GROUND = 930;
const TOP = 250;   // the tallest mountain of the beat reaches this line

type Act = { do: string; at: string | null; name?: string; to?: string[]; dur?: number };
const ROCKS: Record<string, string> = { grey: "#8b8f99", brown: "#6f5a4a", red: "#8a6f5a", green: "#7a8a5a" };
const SKIES: Record<string, string> = { day: "#a9d8ee", dusk: "#f2c98a" };
const GROUNDS: Record<string, string> = { grass: "#7fb069", savanna: "#c9a95a", desert: "#c7a86a", scrub: "#b9a35a" };

const Lineup: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const data = P.data as TableData;
  const names: string[] = P.names ?? [];
  const acts: Act[] = P.acts ?? [];
  const at = (a: Act) => (a.at ? m.at(a.at, 0) : 0);
  const val = (n: string) => Number(data?.values?.[n] ?? 0);
  const ref = P.ref ? val(P.ref) : 0;   // a taller mountain the others are measured against (drawn as a dashed ghost)
  const top = Math.max(ref, ...names.map(val), 1);
  const px = (v: number) => (v / top) * (GROUND - TOP);
  const gap = 1920 / (names.length + (P.ref ? 1 : 0) + 0.2);
  const xs = names.map((_, i) => gap * (i + 0.6 + (P.ref ? 1 : 0)));
  const refX = gap * 0.6;
  const growOf = (n: string) => {
    const g = acts.find((a) => a.do === "grow" && a.name === n);
    return g ? m.lerp([at(g), at(g) + (g.dur ?? 30)], [0, 1]) : 1;
  };
  // camera: keys of {at, x, y, z}, eased in from their words, with a slow drift
  const cams: { at: string | null; x: number; y: number; z: number }[] = P.cams ?? [{ at: null, x: 960, y: 600, z: 1 }];
  let cx = cams[0]!.x, cy = cams[0]!.y, z = cams[0]!.z;
  for (const k of cams.slice(1)) {
    const f = k.at ? m.at(k.at, 0) : 0;
    const e = m.lerp([f, f + 24], [0, 1]);
    cx += (k.x - cx) * e; cy += (k.y - cy) * e; z += (k.z - z) * e;
  }
  const sky = SKIES[P.sky ?? "day"] ?? SKIES.day!;
  const ground = GROUNDS[P.ground ?? "grass"] ?? GROUNDS.grass!;
  const snowy = P.snow !== false;
  return (
    <Stage p={p} bg={sky}>
      <View zoom={z + m.wave(140, 0.006)} cx={cx + m.wave(160, 10)} cy={cy + m.wave(130, 6)}>
        <rect x={-600} y={-400} width={3100} height={GROUND + 400} fill={sky} />
        {[0, 1, 2, 3].map((i) => <Cloud key={i} x={-200 + i * 600} y={200 + (i % 2) * 90} s={1.1} t={m.t} speed={0.25 + i * 0.06} o={0.85} />)}
        {/* the reference summit, a dashed ghost of the taller mountain */}
        {P.ref ? (
          <g opacity={0.9}>
            <Peak x={refX} y={GROUND} w={Math.max(260, px(ref) * 0.95)} h={px(ref)} rock="#b9b2a6" seed={`ref${P.ref}`} snow={0.3} />
            <PoleFlag name={P.ref} x={refX + 12} y={GROUND - px(ref)} k={1} s={0.8} />
            <Plate x={refX} y={GROUND - px(ref) - 150} name={P.ref} data={data} k={1} />
          </g>
        ) : null}
        {names.map((n, i) => {
          const h = px(val(n)), g = growOf(n), x = xs[i]!;
          const w = Math.max(260, h * 0.95);
          const peakY = GROUND - h * ease(g);
          const climb = acts.find((a) => a.do === "climb" && a.name === n);
          const ck = climb ? m.lerp([at(climb), at(climb) + (climb.dur ?? 45)], [0, 1]) : 0;
          const ring = acts.find((a) => a.do === "ring" && a.name === n);
          return (
            <g key={n} transform={`translate(0 ${g < 1 ? Math.sin(m.t * 1.7) * 4 * (1 - g) : 0})`}>
              <Peak x={x} y={GROUND} w={w} h={h} grow={g} rock={ROCKS[P.rock?.[n] ?? ""] ?? "#7d7f8c"} snow={snowy && val(n) / top > 0.45 ? 0.3 : 0} seed={n} />
              {climb && ck > 0 ? <Climber from={[x - w * 0.42, GROUND - 10]} to={[x + w * 0.04 - 14, peakY + 8]} k={ck} t={m.t} s={Math.max(40, Math.min(70, h * 0.09))} seed={i} /> : null}
              <PoleFlag name={n} x={x + w * 0.04 + 6} y={peakY} k={climb ? (ck >= 1 ? m.lerp([at(climb) + (climb.dur ?? 45), at(climb) + (climb.dur ?? 45) + 12], [0, 1]) : 0) : clamp01((g - 0.85) * 7)} s={0.8} />
              <Plate x={x} y={Math.max(TOP - 120, peakY - 160)} name={n} data={data} k={clamp01((g - 0.6) * 3)} />
              {ring ? <Ring x={x + w * 0.04} y={peakY + 40} r={120} k={m.pop(at(ring))} hit={at(ring)} seed={n} /> : null}
            </g>
          );
        })}
        {/* a dashed level line from the first summit across */}
        {acts.filter((a) => a.do === "line").map((a, i) => {
          const n = a.name ?? names[0]!;
          const y = GROUND - px(val(n));
          const k = m.lerp([at(a), at(a) + 24], [0, 1]);
          return <line key={`ln${i}`} x1={-200} y1={y} x2={-200 + 2400 * ease(k)} y2={y} stroke="#d8323c" strokeWidth={7} strokeDasharray="26 16" />;
        })}
        <rect x={-600} y={GROUND} width={3100} height={500} fill={ground} stroke={INK} strokeWidth={6} />
        {Array.from({ length: 16 }, (_, i) => <Pine key={i} x={-300 + i * 160} y={GROUND + 60 + (i % 3) * 30} h={110 + (i % 4) * 20} t={m.t} seed={i} />)}
        {snowy && P.blizzard ? <Snow t={m.t} n={50} o={0.7} /> : null}
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};

/** A country's plate above its summit: its flag, its short name and the table's own height text. */
const Plate: React.FC<{ x: number; y: number; name: string; data: TableData; k: number }> = ({ x, y, name, data, k }) => {
  if (k <= 0) return null;
  const label = `${shortName(name)}  ${data?.text?.[name] ?? ""}`.toUpperCase();
  const w = 96 + label.length * 24;
  return (
    <g transform={`translate(${x - w / 2} ${y}) scale(${0.9 + 0.1 * k})`} opacity={clamp01(k * 2)}>
      <rect x={6} y={6} width={w} height={70} rx={14} fill={INK} opacity={0.3} />
      <rect x={0} y={0} width={w} height={70} rx={14} fill="#fff6e6" stroke={INK} strokeWidth={5} />
      <g transform="translate(12 12)"><FlagArt name={name} w={66} h={46} /></g>
      <text x={90} y={50} fontFamily="Poppins" fontWeight={800} fontSize={38} fill={INK}>{label}</text>
    </g>
  );
};

export default Lineup;
