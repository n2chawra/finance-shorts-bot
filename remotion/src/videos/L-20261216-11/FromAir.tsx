// What the Factbook counts: "every airfield you can recognise from the air". Inside a small plane's cockpit, the pilot
// on the left with the Factbook open on her knee ("book"), the big side window on the right showing the ground slide
// past below. Each "strip" act slides a strip of its kind (paved, grass, dirt, sand, gravel, closed) under the window
// on its word and a ring snaps round it; she looks down ("look"), points ("point"), the plane banks ("bank"), a rusting
// hangar appears beside the closed strip ("rust"), a ring snaps round it anyway ("ring") and she shrugs and ticks
// her list ("shrug").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive, Ring } from "../../flat/life";
import { Hangar, Bush, acts } from "./props";

type Strip = { do: string; at: string | null; kind?: string };
const COL: Record<string, string> = { paved: "#5d6168", grass: "#7fbf55", dirt: "#b5653a", sand: "#e8cf8d", gravel: "#a9a59c", closed: "#6f7175" };
const GROUND: Record<string, string> = { paved: "#9cc46a", grass: "#a9cf72", dirt: "#c9b07a", sand: "#f0dca8", gravel: "#b9b6a8", closed: "#a3b07a" };

/** A strip from above, centred on (x, y), long and thin, with its marks. */
const TopStrip: React.FC<{ x: number; y: number; kind: string; t: number }> = ({ x, y, kind, t }) => {
  const c = COL[kind] ?? COL.grass!;
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`}>
      <rect x={-300} y={-40} width={600} height={80} rx={kind === "paved" ? 4 : 30} fill={c} stroke={INK} strokeWidth={5} />
      {kind === "paved" ? Array.from({ length: 8 }, (_, i) => <rect key={i} x={-260 + i * 68} y={-5} width={36} height={10} fill="#f4f1ea" />) : null}
      {kind === "paved" ? [-282, 270].map((sx) => <g key={sx}>{[0, 1, 2, 3].map((i) => <rect key={i} x={sx} y={-30 + i * 16} width={14} height={8} fill="#f4f1ea" />)}</g>) : null}
      {kind === "grass" ? Array.from({ length: 10 }, (_, i) => <line key={i} x1={-270 + i * 60} y1={-38} x2={-270 + i * 60} y2={38} stroke="#6aa845" strokeWidth={4} />) : null}
      {kind === "sand" ? <path d="M -300 -40 Q -150 -60 0 -40 Q 150 -20 300 -40" fill="none" stroke="#d9b870" strokeWidth={6} /> : null}
      {kind === "closed" ? <g>{[-160, 160].map((sx) => <g key={sx}><line x1={sx - 40} y1={-30} x2={sx + 40} y2={30} stroke="#f2c230" strokeWidth={14} /><line x1={sx + 40} y1={-30} x2={sx - 40} y2={30} stroke="#f2c230" strokeWidth={14} /></g>)}
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-280 + i * 50} cy={((i * 37) % 60) - 30} r={9 + Math.sin(t / 15 + i) * 1.5} fill="#5f8a3a" />)}</g> : null}
    </g>
  );
};

const FromAir: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const list = (((p.beat.params ?? {}) as { acts?: Strip[] }).acts ?? []).filter((a) => a.do === "strip");
  const times = list.map((a) => (a.at ? m.at(a.at, 0) : 0));
  const bk = when("book", -100), lk = when("look", 100000), pt = when("point", 100000), bn = when("bank", 100000);
  const rs = when("rust", 100000), rg = when("ring", 100000), sh = when("shrug", 100000);
  // which strip is under the window now, and how far it has slid
  const cur = times.reduce((acc, f, i) => (m.t >= f ? i : acc), -1);
  const kind = cur >= 0 ? list[cur]!.kind ?? "grass" : "grass";
  const bank = m.lerp([bn, bn + 20], [0, -7]);
  const r = rng("fields");
  const fields = Array.from({ length: 14 }, (_, i) => ({ x: i * 260, y: 180 + r() * 520, w: 200 + r() * 160, h: 120 + r() * 140, c: ["#a9cf72", "#c9d98a", "#9cc46a", "#d8cf8a"][i % 4]! }));
  const scroll = (m.t * 6) % 3640;
  const look = m.t > lk ? 1 : 0;
  return (
    <Stage p={p} bg="#2b2f36">
      <View zoom={1.0 + m.lerp([times[1] ?? 100000, (times[1] ?? 100000) + 18], [0, 0.12]) + m.wave(110, 0.006)} cx={1060 + m.lerp([times[0] ?? 0, (times[0] ?? 0) + 20], [0, 80])} cy={520}>
        {/* the window onto the ground below */}
        <g transform={`rotate(${bank} 1240 450)`}>
          <clipPath id="win"><rect x={700} y={90} width={1120} height={720} rx={60} /></clipPath>
          <g clipPath="url(#win)">
            <rect x={600} y={0} width={1400} height={900} fill={GROUND[kind] ?? "#a9cf72"} />
            {fields.map((f, i) => <rect key={i} x={((f.x - scroll + 3640) % 3640) - 300} y={f.y} width={f.w} height={f.h} fill={f.c} stroke="#7a9a4a" strokeWidth={3} opacity={0.8} />)}
            {Array.from({ length: 8 }, (_, i) => <Bush key={i} x={((i * 470 - scroll * 1.0 + 3760) % 3760) - 200} y={300 + (i % 3) * 170} h={90} t={m.t} seed={i} />)}
            {list.map((a, i) => {
              const f = times[i]!;
              if (m.t < f - 2 || (i < list.length - 1 && m.t > times[i + 1]! + 24)) return null;
              const x = 1260 + 900 * (1 - m.lerp([f, f + 16], [0, 1])) - 900 * m.lerp([times[i + 1] ?? 100000, (times[i + 1] ?? 100000) + 24], [0, 1]) - (m.t - f) * 1.5;
              return (
                <g key={i}>
                  <Alive x={x} y={450} hit={f + 16} seed={`s${i}`}><TopStrip x={x} y={450} kind={a.kind ?? "grass"} t={m.t} /></Alive>
                  <Ring x={x} y={450} r={330} ry={140} k={m.pop(f + 14)} hit={a.kind === "closed" ? rg : f + 16} color="#ffd84a" width={12} seed={`r${i}`} rot={-12} />
                </g>
              );
            })}
            {rs < 100000 ? <Alive x={1450} y={640} k={m.pop(rs)} hit={rg}><Hangar x={1340} y={680} w={220} h={150} color="#9a6a4a" open={0.15} /></Alive> : null}
          </g>
          <rect x={700} y={90} width={1120} height={720} rx={60} fill="none" stroke="#c9ced6" strokeWidth={40} />
          <rect x={700} y={90} width={1120} height={720} rx={60} fill="none" stroke={INK} strokeWidth={6} />
          <rect x={1240} y={70} width={30} height={760} fill="#c9ced6" stroke={INK} strokeWidth={5} opacity={0.0} />
        </g>
        {/* the cockpit around it: panel, yoke, seat */}
        <rect x={-200} y={760} width={2400} height={400} fill="#3a3f48" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3].map((i) => <g key={i}><circle cx={140 + i * 130} cy={850} r={44} fill="#111" stroke="#c9ced6" strokeWidth={6} /><line x1={140 + i * 130} y1={850} x2={140 + i * 130 + Math.cos(m.t / (12 + i * 3) + i) * 34} y2={850 + Math.sin(m.t / (12 + i * 3) + i) * 34} stroke="#ffd84a" strokeWidth={5} /></g>)}
        <rect x={-120} y={260} width={260} height={560} rx={50} fill="#5a4a3a" stroke={INK} strokeWidth={6} />
        <Char x={250} y={760} s={150} sit top="#2a6fdb" hair="bun" hairColor="#3a2a1a" face={m.t > sh ? "smirk" : look ? "happy" : "neutral"}
          look={look ? [1, 0.4] : [0.2, 0]} armR={m.t > pt ? [100, 10] : m.t > sh ? [60, 120] : [30, 90]} armL={m.t > sh ? [60, -100] : [20, 80]}
          holdL={(h) => (m.t > bk ? <g transform={`translate(${h[0]} ${h[1]}) rotate(-10)`}><rect x={-60} y={-40} width={120} height={80} rx={6} fill="#2f5f8a" stroke={INK} strokeWidth={4} /><rect x={-54} y={-34} width={52} height={68} fill="#fff6e6" /><rect x={2} y={-34} width={52} height={68} fill="#fff6e6" /></g> : null)} />
      </View>
    </Stage>
  );
};
export default FromAir;
