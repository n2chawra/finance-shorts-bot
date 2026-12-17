// Seats: "यूपी की {fact1} सीटें, केरलम की {fact4}, उन्नीस सौ इकहत्तर की गिनती से।" Medium on UP (the hook's state): its
// board drops and UP traces on "यूपी", its chairs land on it one after another on "सीटें" (one chair for every ten
// seats, counted from the figure); the camera eases out to all of India on "केरलम", Keralam traces and its board and
// chairs land the same way; an old census register drops onto central India on "इकहत्तर" and its pages turn on "गिनती"
// as the camera closes on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Board, Chair, F, KER, LENS_KER, LENS_UP, Lens, MapView, OnMap, SAND, TEAL, UP, lerpFrame, states } from "./props";

type Params = { fig?: { up?: string; ker?: string } };
const per10 = (s?: string) => Math.max(1, Math.round(parseFloat((s ?? "0").replace(/,/g, "")) / 10) || 1);

const Page: React.FC<{ x: number; seed: number }> = ({ x, seed }) => (
  <g>
    {Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => (
      <g key={`${r}-${c}`} transform={`translate(${x + 28 + c * 32} ${-58 + r * 40})`} opacity={((r * 7 + c * 3 + seed) % 5) ? 1 : 0.35}>
        <circle cy={-10} r={7} fill="#6b5a3a" />
        <path d="M -10 10 Q -10 -2 0 -2 Q 10 -2 10 10 Z" fill="#6b5a3a" />
      </g>
    )))}
  </g>
);

const Register: React.FC<{ x: number; y: number; k: number; flip: number }> = ({ x, y, k, flip }) => {
  if (k <= 0) return null;
  const open = Math.min(1, k);
  const pages = [0, 1, 2].map((i) => Math.max(0, Math.min(1, flip * 3 - i)));
  return (
    <g transform={`translate(${x} ${y})`} data-probe="skip">
      <ellipse cx={0} cy={165} rx={260 * open} ry={22} fill={INK} opacity={0.3} />
      <rect x={-250} y={-150} width={500} height={300} rx={18} fill="#6b3b1f" stroke={INK} strokeWidth={7} />
      <rect x={-232} y={-136} width={226} height={272} fill="#f4ead2" stroke={INK} strokeWidth={4} />
      <rect x={6} y={-136} width={226} height={272} fill="#f4ead2" stroke={INK} strokeWidth={4} />
      <Page x={6} seed={Math.floor(flip * 3)} />
      {/* the cover swings open, then three pages turn over, each a fold that crosses the spine */}
      <g transform={`translate(0 0) scale(${Math.cos(open * Math.PI)} 1)`}><rect x={0} y={-140} width={234} height={280} rx={8} fill="#7a4524" stroke={INK} strokeWidth={5} opacity={open < 1 ? 1 : 0} /></g>
      {pages.map((pg, i) => pg > 0 && pg < 1 ? (
        <g key={i} transform={`scale(${Math.cos(pg * Math.PI)} 1)`}><rect x={0} y={-136} width={226} height={272} fill={pg < 0.5 ? "#efe2c4" : "#e6d6b2"} stroke={INK} strokeWidth={3} /></g>
      ) : null)}
      <rect x={-12} y={-150} width={24} height={150} fill="#c0392b" stroke={INK} strokeWidth={3} />
      <Txt x={-118} y={-80} size={50} fill="#3a2a16" weight={800}>जनगणना</Txt>
      {Array.from({ length: 4 }, (_, i) => <line key={i} x1={-205} x2={-40} y1={-10 + i * 34} y2={-10 + i * 34} stroke="#8a7a5a" strokeWidth={5} strokeLinecap="round" />)}
    </g>
  );
};

const grid = (n: number, cols: number, gap: number) => Array.from({ length: n }, (_, i) => {
  const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols);
  return [(c - (inRow - 1) / 2) * gap, r * gap * 0.85] as const;
});

const Seats: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const up = m.at("sea0", 0), se = m.at("sea1", 14), ke = m.at("sea2", 26), ik = m.at("sea3", 46), gi = m.at("sea4", 56);
  const nUp = per10(f.up), nKer = per10(f.ker);
  const out = m.lerp([ke - 16, ke + 26], [0, 1]);
  const frame = lerpFrame(lerpFrame(F.india, F.up, 0.45), F.india, out);
  const closeK = m.lerp([gi - 4, gi + 18], [0, 1]);
  const reg = m.pop(ik - 2, 12);
  const s = 1.2 - 0.3 * out;   // chairs stay readable as the camera pulls back
  return (
    <Stage p={p} bg="#0f2235" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.01) + 0.16 * closeK} cy={960 - 110 * closeK}>
        <MapView frame={frame} states={states(
          { lift: m.lerp([up, up + 10], [0.3, 0.7]), trace: m.lerp([up, up + 18], [0, 1]) },
          { lift: m.lerp([ke, ke + 10], [0.2, 0.7]), trace: m.lerp([ke, ke + 18], [0, 1]) },
        )}>
          {/* the hook's two lenses fold back into their states as the seat count takes over */}
          <OnMap at={UP}>{(x, y) => <Lens lx={LENS_UP[0]} ly={LENS_UP[1]} sx={x} sy={y} k={1 - m.lerp([0, 12], [0, 1])} crowd={1} n={84} t={m.t} rim={TEAL} seed="hu" label="यूपी" />}</OnMap>
          <OnMap at={KER}>{(x, y) => <Lens lx={LENS_KER[0]} ly={LENS_KER[1]} sx={x} sy={y} k={1 - m.lerp([0, 12], [0, 1])} crowd={1} n={56} t={m.t} rim={SAND} seed="hk" dot="#fff3df" label="केरलम" />}</OnMap>
          <OnMap at={UP}>{(x, y) => (
            <g>{grid(nUp, 4, 150 * s).map(([dx, dy], i) => (
              <Alive key={i} x={x + dx} y={y - 30 + dy + 40 * s} k={m.pop(se - 4 + i * 2, 10)} shadow={70 * s}>
                <Chair x={x + dx} y={y - 30 + dy} s={s} k={1} mp={false} tone={TEAL} />
              </Alive>
            ))}</g>
          )}</OnMap>
          <OnMap at={KER}>{(x, y) => (
            <g>{grid(nKer, 4, 150 * s).map(([dx, dy], i) => (
              <Alive key={i} x={x + 40 + dx} y={y + dy + 40 * s} k={m.pop(ke + 6 + i * 2, 10)} shadow={70 * s}>
                <Chair x={x + 40 + dx} y={y + dy} s={s} k={1} mp={false} tone={SAND} />
              </Alive>
            ))}</g>
          )}</OnMap>
        </MapView>
        <Alive x={300} y={330} hit={se + 6}><Board x={300} y={330} k={m.pop(up, 12)} title="यूपी" value={f.up ?? ""} bg={TEAL} w={420} /></Alive>
        <Alive x={780} y={330} hit={ke + 12}><Board x={780} y={330} k={m.pop(ke, 12)} title="केरलम" value={f.ker ?? ""} bg={SAND} w={420} /></Alive>
        <g transform={`translate(0 ${(1 - Math.min(1, reg)) * -500})`} opacity={Math.min(1, reg * 2)}>
          <Alive x={540} y={1010} hit={gi + 2}><Register x={540} y={880} k={m.lerp([ik + 2, ik + 14], [0, 1])} flip={m.lerp([gi, gi + 24], [0, 1])} /></Alive>
        </g>
      </View>
    </Stage>
  );
};
export default Seats;
