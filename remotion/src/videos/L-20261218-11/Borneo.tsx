// Northern Borneo at street height (Sarawak, Sabah and Brunei): a brown river winding out of the rainforest to the sea,
// a longhouse on stilts on its bank, Mount Kinabalu far behind, an oil platform out at sea. On the beat's words
// (`params.acts`): a longboat runs down the river ("boat"), people come out on the longhouse veranda and wave
// ("house"), the clouds part and the mountain stands up with its height on a sign (`params.fig.peak`, "peak"),
// hornbills cross the canopy ("birds"), an oil platform rises from the sea and its flare lights (`params.rig`, "rig"),
// a hanging sign drops in with a name or year (`params.sign` / `params.fig.sign`, "sign"), a flag runs up the jetty
// pole (`params.flag`, "flag"), and the camera pans down the river to the coast ("pan") or pushes in ("push").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, SourceLine, Stage, View, motion, rng } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Flock } from "../../flat/nature";
import { Char } from "../../flat/cast";
import { Cloud, Palm, Pole, Sky, acts, clamp01, ease, has, type Any } from "./pieces";

const BANK = 760;

const Tree: React.FC<{ x: number; y: number; h: number; t: number; seed: number }> = ({ x, y, h, t, seed }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t / 24 + seed) * 1.5})`}>
    <rect x={-10} y={-h} width={20} height={h} fill="#6b4a2a" />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={(i - 1) * h * 0.18} cy={-h - (i === 1 ? 30 : 0)} rx={h * 0.28} ry={h * 0.2} fill={["#2f7a3a", "#3f9a45", "#2a6a32"][(i + seed) % 3]} stroke={INK} strokeWidth={4} />)}
  </g>
);

const Borneo: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const when = acts(p, m.at);
  const bo = when("boat"), ho = when("house"), pk = when("peak"), bi = when("birds"), ri = when("rig"), sg = when("sign"), fl = when("flag"), pn = when("pan"), pu = when("push");
  // the beat's own view of the set (`params.view`): "river" (the longhouse), "peak" (Kinabalu big over the forest),
  // "coast" (the river mouth and the long shore), "sea" (out at sea by the oil platform)
  const view = String(P.view ?? "river");
  const base = view === "coast" ? 0.75 : view === "sea" ? 1.25 : 0;
  const pan = base + (has(p, "pan") ? ease(m.lerp([pn, pn + 45], [0, 1])) * (view === "river" ? 1 : 0.25) : 0);
  const big = view === "peak" ? 1.35 : 1;
  const push = has(p, "push") ? ease(m.lerp([pu, pu + 30], [0, 1])) : 0;
  const peakK = (has(p, "peak") ? ease(m.lerp([pk, pk + 40], [0, 1])) : 0.35) * big;
  const rigK = has(p, "rig") ? ease(m.lerp([ri, ri + 40], [0, 1])) : 0;
  const boatK = has(p, "boat") ? m.lerp([bo, bo + 120], [0, 1]) : 0;
  const wave = has(p, "house") ? clamp01((m.t - ho) / 10) : 0;
  const r = rng("borneo");
  const trees = React.useMemo(() => Array.from({ length: 26 }, (_, i) => [-400 + i * 120 + r() * 60, 180 + r() * 90] as const), []);   // eslint-disable-line react-hooks/exhaustive-deps
  const signText = P.fig?.sign ?? P.sign ?? "";
  // the river: from the forest at left, curving to the sea at right; the boat rides it
  const riverAt = (u: number): [number, number] => [-200 + 2600 * u, BANK + 70 + Math.sin(u * 5) * 40];
  const [bx, by] = riverAt(clamp01(boatK));
  return (
    <Stage p={p} bg="#8fd0ee">
      <View zoom={1.0 + 0.2 * push + m.wave(130, 0.006)} cx={960 + 900 * pan + m.wave(100, 8)} cy={560 + 40 * push - (view === "peak" ? 120 : 0)}>
        <Sky kind={P.sky ?? "day"} />
        {/* Kinabalu, standing up out of the clouds */}
        <path d={`M 300 640 L 620 ${640 - 420 * peakK} L 700 ${620 - 470 * peakK} L 780 ${640 - 430 * peakK} L 1100 640 Z`} fill="#6a7f8a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {peakK > 0.5 ? <path d={`M 640 ${640 - 400 * peakK} L 700 ${620 - 470 * peakK} L 760 ${640 - 415 * peakK} Z`} fill="#e8eef2" /> : null}
        {[0, 1, 2, 3].map((i) => <Cloud key={i} x={350 + i * 220 - 260 * (has(p, "peak") ? ease(m.lerp([pk, pk + 40], [0, 1])) : 0) * (i < 2 ? 1 : -1)} y={420 + (i % 2) * 40} s={1.2} t={m.t} speed={0.1} />)}
        {/* the forest canopy and the land down to the coast */}
        <rect x={-1000} y={600} width={3300} height={600} fill="#3f8a45" />
        {trees.map(([x, h], i) => <Tree key={i} x={x} y={640 + (i % 3) * 30} h={h} t={m.t} seed={i} />)}
        <rect x={-1000} y={640} width={3200} height={560} fill="#3f8a45" />
        {/* the sea beyond the river mouth on the right */}
        <rect x={2200} y={640} width={2000} height={600} fill="#3a9ec0" />
        <Palm x={2150} y={700} h={240} t={m.t} seed={3} />
        <Palm x={2050} y={720} h={200} t={m.t} seed={4} />
        {/* the river */}
        <path d={Array.from({ length: 41 }, (_, i) => { const [x, y] = riverAt(i / 40); return `${i ? "L" : "M"} ${x} ${y - 50}`; }).join(" ") + " " + Array.from({ length: 41 }, (_, i) => { const [x, y] = riverAt(1 - i / 40); return `L ${x} ${y + 60}`; }).join(" ") + " Z"} fill="#a8875a" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 16 }, (_, i) => { const u = ((i / 16 + m.t * 0.002) % 1); const [x, y] = riverAt(u); return <path key={i} d={`M ${x - 20} ${y} q 20 -8 40 0`} stroke="#c9a77a" strokeWidth={4} fill="none" />; })}
        {/* the longhouse on stilts by the river */}
        <g transform="translate(420 700)">
          {[-260, -140, -20, 100, 220].map((sx) => <rect key={sx} x={sx} y={-20} width={14} height={90} fill="#6b4a2a" stroke={INK} strokeWidth={3} />)}
          <Block x={-290} y={-150} w={560} h={130} fill="#b8864e" />
          <path d="M -320 -150 L -10 -240 L 300 -150 Z" fill="#7a5a3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <rect x={-290} y={-40} width={560} height={20} fill="#8a5a32" stroke={INK} strokeWidth={3} />
          {[-200, -60, 80].map((cx, i) => (
            <Char key={cx} x={cx + 30 * clamp01(wave * 2 - i * 0.3)} y={-40} s={66} face={wave > 0 ? "happy" : "neutral"} outfit="tee" top={["#e0352b", "#f2c230", "#2f7fc4"][i]}
              armR={wave > 0 ? [160, 20 + Math.sin(m.t / 3 + i) * 30] : [14, 8]} />
          ))}
        </g>
        {/* the longboat running down the river */}
        {boatK > 0 ? (
          <g transform={`translate(${bx} ${by})`}>
            <path d="M -110 -10 L 110 -10 L 90 14 L -90 14 Z" fill="#7a4a26" stroke={INK} strokeWidth={5} />
            <Char x={-40} y={-6} s={48} face="happy" outfit="tee" top="#2e9e5b" armR={[100 + Math.sin(m.t / 2) * 30, 40]} />
            <Char x={40} y={-6} s={48} face="neutral" outfit="tee" top="#e07a1f" armR={[100 + Math.sin(m.t / 2 + 1) * 30, 40]} />
            <path d={`M -120 4 q -30 ${6 + Math.sin(m.t / 3) * 3} -70 0`} stroke="#ffffff" strokeWidth={4} fill="none" />
          </g>
        ) : null}
        {/* the oil platform out at sea */}
        {rigK > 0 ? (
          <g transform={`translate(${view === "sea" ? 2250 : 2700} ${700 + 260 * (1 - rigK)}) scale(${view === "sea" ? 1.7 : 1})`}>
            {[-80, 80].map((lx) => <rect key={lx} x={lx - 8} y={-20} width={16} height={120} fill="#8a8a9a" stroke={INK} strokeWidth={3} />)}
            <Block x={-130} y={-80} w={260} h={60} fill="#e0a030" />
            <path d="M -20 -80 L 0 -260 L 20 -80 Z" fill="none" stroke={INK} strokeWidth={6} />
            <line x1={110} y1={-80} x2={170} y2={-200} stroke={INK} strokeWidth={8} />
            {rigK >= 1 ? <path d={`M 170 -200 q ${-12 + Math.sin(m.t / 2) * 6} -40 0 ${-70 - Math.sin(m.t / 3) * 10} q 12 30 0 70`} fill="#ff8a2a" stroke="#e0352b" strokeWidth={3} /> : null}
          </g>
        ) : null}
        {P.flag ? <Pole x={1860} y={720} h={460} name={P.flag} up={has(p, "flag") ? m.lerp([fl, fl + 50], [0, 1]) : 0} w={170} /> : null}
        {has(p, "birds") ? <Flock x0={-100} y0={360} x1={1900} y1={220} k={m.lerp([bi, bi + 80], [0, 1])} t={m.t} n={5} s={56} /> : null}
      </View>
      {P.fig?.peak && has(p, "peak") ? <Sign x={640} y={230} text={P.fig.peak} w={Math.max(260, String(P.fig.peak).length * 40 + 70)} size={64} pole={0} k={m.pop(pk + 20)} hit={pk + 20} seed="peak" /> : null}
      {P.rig && rigK > 0 ? <Sign x={980} y={230} text={P.rig} w={Math.max(240, String(P.rig).length * 36 + 60)} size={46} pole={0} k={m.pop(ri + 20)} hit={ri + 20} seed="rig" /> : null}
      {signText ? <Sign x={640} y={230} text={signText} w={Math.max(260, signText.length * 40 + 80)} size={P.fig?.sign ? 72 : 52} pole={0} k={m.pop(sg < 100000 ? sg : 0)} hit={sg < 100000 ? sg : undefined} seed="bsign" /> : null}
      <SourceLine p={p} />
    </Stage>
  );
};
export default Borneo;
