// Every 3D beat of the Schoharie Creek Bridge video: one world (world.tsx). The params pick the camera (`shot`), the
// weather (`time`: calm, clear, flood, dusk), the pier-three scour (`scour`, animated on `scourAt`), the stones left
// (`stones`, washed on `washAt`), the section cut (`cut`/`cutAt`), the collapse (`fall`, `fallAt`, `secondAt`), the
// traffic (`cars`), and what happens on which word. Figures come only from params.fig; the instruments (MissionClock,
// WaterLevel, AltimeterTape, LoadGauge) are the disaster kit's, drawn over the frame.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Camera3D, Crowd3D, cue, DisasterStage, Focus, glow, Label3D, mat, Rescuers, type CamKey, type V3 } from "../../three/index";
import { AltimeterTape, DisasterLookProvider, LoadGauge, MissionClock, WaterLevel } from "../../disaster/index";
import { Alive, ClockCtx } from "../../flat/life";
import { AMBER, ANTON, ChapterCard, ChipColumn, figOf, kitClock, MONO, MonoCaption, moments, num, Overlay, Readout, RECIPE, RED, StampHtml } from "./ui";
import {
  Banks, BED, Board3D, Bed, BLUE, Bridge, Car, DECK, k01, Line3D, P2, P3, PIER_X, RainFall, Semi, Silt, SLAB, SLAB_TOP, smooth, SPAN, Stones, Water, WIDTH,
  type PierState, type SpanState,
} from "./world";

type Lab = { at: string; text: string; anchor?: string };
type ChipP = { at: string; text: string; red?: boolean };
type Range = number | [number, number];
type Params = {
  shot?: string; time?: string; scour?: Range; scourAt?: string; stones?: Range; washAt?: string; cut?: number; cutAt?: string; caption?: string; chapter?: string; tag?: string;
  fall?: string; fallAt?: string; secondAt?: string; cars?: string; semi?: boolean; gapAt?: string; slow?: boolean; hot?: string;
  labels?: Lab[]; chips?: ChipP[]; board?: { at: string; text: string };
  clock?: { at: string; from: number; rate?: number }; gauge?: { at: string }; readout?: { at: string; fig: string; label: string }; timer?: { at: string; fig: string };
  alt?: { at: string; fig: string }; load?: { at: string; fig: string }; measure?: { at: string; fig: string };
  glow?: { at: string; part: string }[]; ghostSink?: string; hotSpans?: string; ghostPiles?: string; crossPiles?: string; soilAt?: string; safeSoil?: string; trickle?: string;
  stonesLit?: string; dropStones?: string; refill?: boolean; whirl?: string; current?: string; pulses?: string; ringsAt?: string; glowPier?: string;
  crane?: string; sheets?: string; van?: boolean; checklist?: { at: string; blank: string }; stamp?: { at: string; text: string }; diver?: string; survey?: string;
  years?: { at: string; run: string }; rise?: string; streams?: string; watchers?: boolean; rescuers?: boolean; memorial?: { veh: string; dead: string };
  quote?: { at: string; text: string }; fixTag?: { at: string; strike: string }; pierb?: boolean;
};

type Shot = { a: V3; la: V3; b: V3; lb?: V3; fov?: number };
const P3X = P3;
const SHOTS: Record<string, Shot> = {
  hookunder: { a: [P3X + 3.2, -0.3, 0.8], la: [P3X, -1.35, -0.9], b: [P3X + 2.9, -0.4, 0.5], lb: [P3X, -1.4, -1.0], fov: 46 },
  section: { a: [P3X + 4.4, 0.4, 3.6], la: [P3X, -0.9, 0], b: [P3X + 3.9, 0.15, 3.0], lb: [P3X, -1.0, -0.2], fov: 42 },
  ring: { a: [P3X + 3.6, 0.7, 2.8], la: [P3X, -1.0, -0.2], b: [P3X + 3.2, 0.45, 2.2], lb: [P3X, -1.05, -0.3], fov: 42 },
  nose: { a: [P3X + 2.4, -0.65, -1.2], la: [P3X, -1.15, -2.0], b: [P3X + 2.1, -0.7, -0.8], lb: [P3X, -1.2, -2.1], fov: 44 },
  riseup: { a: [P3X + 3.4, -0.5, 2.6], la: [P3X, -0.9, 0], b: [P3X + 5.6, 2.4, 5.4], lb: [P3X, 1.4, 0], fov: 44 },
  "upstream-under": { a: [P3X + 1.0, -0.45, -6.0], la: [P3X, -1.1, -0.6], b: [P3X + 1.3, -0.5, -5.2], lb: [P3X, -1.15, -0.4], fov: 44 },
  recapup: { a: [P3X + 3.0, -0.75, 2.6], la: [P3X, -1.1, -0.2], b: [P3X + 3.0, -0.7, 2.6], lb: [P3X, 1.6, -0.2], fov: 46 },
  murk: { a: [P3X + 3.0, -0.35, 1.0], la: [P3X, -1.3, -0.6], b: [P3X + 2.7, -0.45, 0.7], lb: [P3X, -1.35, -0.7], fov: 46 },
  cutfall: { a: [P3X + 6.5, 0.9, 7.5], la: [P3X, 0.2, 0], b: [P3X + 7.5, 1.6, 9], lb: [P3X - 0.5, 0.4, 0], fov: 44 },
  pierbunder: { a: [P2 + 3.2, -0.5, 2.6], la: [P2, -1.15, -0.3], b: [P2 + 2.8, -0.6, 2.1], lb: [P2, -1.2, -0.4], fov: 44 },
  dive: { a: [P3X + 3.4, -0.2, 2.8], la: [P3X, -1.0, -0.2], b: [P3X + 3.0, -0.4, 2.3], lb: [P3X, -0.4, -0.2], fov: 44 },
  bank: { a: [9.6, 3.1, 15], la: [0, 1.0, 0], b: [8.8, 2.9, 13.4], lb: [0.5, 1.0, 0], fov: 46 },
  side: { a: [1.5, 2.2, 19], la: [1.0, 0.8, 0], b: [2.0, 2.3, 17], lb: [1.2, 0.8, 0], fov: 42 },
  gap: { a: [-7, 3.8, 7.5], la: [1.5, 1.8, 0], b: [-6, 3.6, 6.5], lb: [1.5, 1.8, 0], fov: 44 },
  upstream: { a: [-5, 9, -27], la: [0, 0, 0], b: [-1, 8, -23], lb: [0, 0.4, 0], fov: 42 },
  valley: { a: [-34, 28, 34], la: [0, 0, 0], b: [-16, 9, 15], lb: [0, 1.2, 0], fov: 44 },
  pierside: { a: [P3X + 4.0, 0.5, 4.6], la: [P3X, 1.0, 0], b: [P3X + 3.4, 0.7, 3.6], lb: [P3X, 1.2, 0], fov: 44 },
  under: { a: [P3X + 2.8, 0.3, 3.8], la: [P3X - 1, 1.6, 0], b: [P3X + 2.2, 0.4, 3.2], lb: [P3X - 1.2, 1.7, 0], fov: 46 },
  girders: { a: [P3X - 3.4, 1.05, 0.1], la: [P3X + 2, 1.45, 0], b: [P3X - 2.6, 1.05, 0.05], lb: [P3X + 2, 1.5, 0], fov: 50 },
  bend: { a: [-12, 42, -34], la: [0, 0, -9], b: [-8, 34, -27], lb: [0, 0, -8], fov: 44 },
  deck: { a: [-1.2, 3.4, 2.6], la: [3, 2.4, -0.4], b: [-0.6, 3.2, 2.2], lb: [3, 2.3, -0.6], fov: 44 },
  dawn: { a: [21, 5, -17], la: [0, 1.4, 0], b: [19, 4.6, -15], lb: [0, 1.4, 0], fov: 42 },
  hills: { a: [-10, 30, -52], la: [0, 2, -12], b: [-7, 22, -42], lb: [0, 2, -6], fov: 44 },
  deckrain: { a: [-4.4, 2.85, 1.9], la: [3, 2.4, 0], b: [-3.4, 2.75, 1.7], lb: [3, 2.4, 0], fov: 44 },
  decklow: { a: [-3.6, 2.6, 1.8], la: [4, 2.3, -0.2], b: [-1.6, 2.55, 1.7], lb: [5, 2.3, -0.2], fov: 44 },
  pierclose: { a: [P3X + 2.6, 0.35, 2.6], la: [P3X, 0.1, 0], b: [P3X + 2.4, 0.3, 2.3], lb: [P3X, 0.1, 0], fov: 42 },
  deckfall: { a: [P3X + 4.2, 3.7, 3.4], la: [P3X - 0.5, 2.1, 0], b: [P3X + 4.6, 3.9, 3.8], lb: [P3X - 0.5, 1.6, 0], fov: 44 },
  far: { a: [7, 2.6, 52], la: [0, 1.6, 0], b: [6.5, 2.6, 51], lb: [0.5, 1.4, 0], fov: 30 },
  gapclose: { a: [-5.4, 2.95, 1.7], la: [-1.6, 2.2, 0], b: [-4.8, 2.85, 1.5], lb: [-1.6, 2.1, 0], fov: 44 },
  farwide: { a: [25, 8.5, 36], la: [0, 1, 0], b: [23, 7.8, 33], lb: [0, 1, 0], fov: 40 },
  dusk: { a: [15, 5, 17], la: [1.5, 1.2, 0], b: [12, 4.4, 13.5], lb: [2.2, 1.0, 0], fov: 42 },
};

type Sky = { top: string; bottom: string; fog: string; sun: V3; sunI: number; sunC: string; amb: number; ambC: string; level: number; rain: number; clear: boolean; under: string };
const SKY: Record<string, Sky> = {
  calm: { top: "#8fa3b5", bottom: "#d9dfe3", fog: "#b8c2c9", sun: [-40, 60, 30], sunI: 1.3, sunC: "#fff3e0", amb: 0.55, ambC: "#d8e0e8", level: -0.5, rain: 0, clear: true, under: "#41605c" },
  clear: { top: "#5e95cf", bottom: "#dfe8ec", fog: "#c9d6dc", sun: [40, 80, 40], sunI: 1.6, sunC: "#fff1d8", amb: 0.6, ambC: "#dfe8f2", level: -0.5, rain: 0, clear: true, under: "#3e6a66" },
  flood: { top: "#4f5a64", bottom: "#9aa3aa", fog: "#6f7a82", sun: [-30, 40, 20], sunI: 0.8, sunC: "#e8eef2", amb: 0.55, ambC: "#b8c4cf", level: 0, rain: 1, clear: false, under: "#4a3c2a" },
  dusk: { top: "#1d2438", bottom: "#a86a4a", fog: "#4a4448", sun: [-60, 8, 20], sunI: 0.5, sunC: "#ff9a5a", amb: 0.35, ambC: "#8a8aa8", level: 0, rain: 0.3, clear: false, under: "#3a2e20" },
};

const rng = (r: Range | undefined, k: number, d = 0) => (r === undefined ? d : typeof r === "number" ? r : r[0] + (r[1] - r[0]) * k);

export const World3D: React.FC<{ p: SceneProps; hit?: number[] }> = ({ p, hit = [] }) => {
  const m = motion(p);
  const K = kitClock(p, useCurrentFrame());
  const t = m.t;
  const P = p.beat.params as Params;
  const ev = moments(p, m.at, m.end);
  const e = (name?: string) => (name ? (ev[name] !== undefined ? ev[name]! : m.at(name, 1e9)) : 1e9);
  const on = (name?: string, len = 12) => (name ? cue(t, e(name), len) : 0);
  const fig = (n?: string) => figOf(p, n);
  const end = Math.max(m.end, 30);
  const f = K(t);
  const S = SHOTS[P.shot ?? "bank"] ?? SHOTS.bank!;
  const sky = SKY[P.time ?? "calm"] ?? SKY.calm!;
  const slowK = P.slow ? 0.45 : 1;

  // ---------------------------------------------------------------- the water
  const riseK = P.rise ? smooth((t - e(P.rise) + 10) / Math.max(40, end * 0.7)) : 1;
  const level = P.rise ? -0.5 + 0.5 * riseK : sky.level;

  // ---------------------------------------------------------------- scour and stones at pier three
  const scourK = P.scourAt ? smooth((t - e(P.scourAt)) / Math.max(30, end - e(P.scourAt))) : 0;
  const scour = rng(P.scour, scourK, 0);
  const washK = P.washAt ? smooth((t - e(P.washAt)) / 50) : 1;
  const stonesArr = Array.isArray(P.stones) ? P.stones : null;
  const left = P.refill && stonesArr ? stonesArr[0] : stonesArr ? stonesArr[1] : (typeof P.stones === "number" ? P.stones : 0.5);
  const wash = stonesArr && !P.refill ? washK : 1;
  const add = P.dropStones ? smooth((t - e(P.dropStones)) / 30) : P.refill ? smooth((t - e(P.washAt)) / 40) : 0;
  const leftEff = P.dropStones ? 0 : left;
  const cutK = P.cut !== undefined ? P.cut : P.cutAt ? on(P.cutAt, 24) : 0;
  const cut = cutK > 0.5;

  // ---------------------------------------------------------------- the collapse
  const fallF = P.fallAt ? e(P.fallAt) : -1e9;
  const fk = P.fall === "first" ? smooth(((t - fallF) * slowK) / 36) : P.fall === "firstdone" || P.fall === "seconddone" ? 1 : 0;
  const sk2 = P.fall === "seconddone" ? 1 : P.secondAt ? smooth((t - e(P.secondAt)) / 36) : 0;
  const hotK = P.hot ? on(P.hot, 16) : 0;
  const piers: Record<number, PierState> = {
    3: { drop: 0.5 * fk, tilt: 0.42 * fk, hot: P.fall ? Math.max(hotK, fk) : hotK > 0 ? 0.4 + 0.6 * hotK : 0, edge: P.glowPier ? on(P.glowPier, 12) : 0 },
    2: { drop: 0.45 * sk2, tilt: -0.38 * sk2, edge: P.pierb ? 0.5 : 0 },
  };
  const hs = P.hotSpans ? on(P.hotSpans, 10) : 0;
  const glowOf = (part: string) => { const g = (P.glow ?? []).find((x) => x.part === part); return g ? on(g.at, 14) : 0; };
  const riders = (i: number): React.ReactNode => {
    if (P.cars !== "crossing") return null;
    const roll = P.fall === "first" ? Math.min(0.04 * t, 1.2) : 0;
    if (i === 2) return <group position={[1.6 + roll * (fk < 0.05 ? 1 : 0), 0, 0.55]}><Car color="#7d2a24" /></group>;
    if (i === 3 && P.semi) return <group position={[1.4 + roll * (fk < 0.05 ? 1 : 0), 0, 0.3]}><Semi /></group>;
    return null;
  };
  const spans: Record<number, SpanState> = {
    1: { fold: sk2, hinge: "left", hot: 0 },
    2: { fold: fk, hinge: "left", hot: Math.max(hs, fk > 0 && fk < 1 ? 0.6 : 0), riders: riders(2) },
    3: { fold: fk, hinge: "right", hot: Math.max(hs, fk > 0 && fk < 1 ? 0.6 : 0), riders: riders(3) },
  };
  if (glowOf("spans") > 0) [0, 1, 2, 3, 4].forEach((i) => { spans[i] = { ...(spans[i] ?? {}), out: k01(glowOf("spans") * 5 - i) }; });
  const broken = fk > 0.5;

  // ---------------------------------------------------------------- the camera (sizes on words, the move from a to b)
  const cams = ((p.beat.params as { camera?: { sec?: number; at?: string; size?: string }[] }).camera ?? []);
  const FOVK: Record<string, number> = { wide: 1, medium: 0.86, close: 0.72, extreme: 0.6 };
  const fov0 = S.fov ?? 44;
  const baseK = FOVK[cams[0]?.size ?? "medium"] ?? 1;
  const fovAt = (fr: number) => {
    let cur = fov0;
    for (const cm of cams.slice(1)) {
      const at = cm.at ? e(cm.at) : (cm.sec ?? 0) * 30;
      if (at >= 1e8) continue;
      const nf = fov0 * (FOVK[cm.size ?? "medium"] ?? 1) / baseK;
      cur = cur + (nf - cur) * smooth((fr - at + 6) / 20);
    }
    return cur;
  };
  const lb = S.lb ?? S.la;
  const n = 12;
  // a small punch on every moment's word (a 2% kick in, back over a third of a second)
  const punch = (fr: number) => hit.reduce((a, h) => a + (fr >= h && fr < h + 10 ? Math.sin(((fr - h) / 10) * Math.PI) : 0), 0);
  const keys: CamKey[] = [];
  for (let i = 0; i <= n; i++) {
    const fr = (i / n) * (end + 10);
    const v = smooth(fr / (end + 10));
    const pos: V3 = [S.a[0] + (S.b[0] - S.a[0]) * v, S.a[1] + (S.b[1] - S.a[1]) * v, S.a[2] + (S.b[2] - S.a[2]) * v];
    const look: V3 = [S.la[0] + (lb[0] - S.la[0]) * v, S.la[1] + (lb[1] - S.la[1]) * v, S.la[2] + (lb[2] - S.la[2]) * v];
    keys.push({ f: fr, pos, look, fov: fovAt(fr), ease: (x: number) => x });
  }
  const pk = Math.min(1, punch(t));
  const shakeK = P.fall === "first" && fk > 0.05 && fk < 0.95 ? 0.05 : 0;
  const finalKeys0 = shakeK > 0 ? keys.map((k) => ({ ...k, pos: [k.pos[0] + Math.sin(t * 3.1) * shakeK, k.pos[1] + Math.cos(t * 2.7) * shakeK * 0.7, k.pos[2]] as V3 })) : keys;
  const finalKeys = pk > 0 ? finalKeys0.map((k) => ({ ...k, fov: (k.fov ?? 44) * (1 - 0.02 * pk) })) : finalKeys0;
  const u = Math.min(1, t / end);
  const camNow = finalKeys[Math.min(n, Math.round(u * n))]!.pos;
  const lookNow = finalKeys[Math.min(n, Math.round(u * n))]!.look;
  const camD = Math.hypot(camNow[0] - lookNow[0], camNow[1] - lookNow[1], camNow[2] - lookNow[2]);
  const underwater = camNow[1] < level;
  const fog = underwater ? { color: sky.under, near: 2.5, far: 11 } : { color: sky.fog, near: Math.max(14, camD * 1.2), far: Math.max(70, camD * 4 + 40) };
  const backdrop = underwater ? { top: sky.under, bottom: "#14100a" } : { top: sky.top, bottom: sky.bottom };

  // ---------------------------------------------------------------- overlays
  const ck = P.clock;
  const ckK = ck ? on(ck.at, 8) : 0;
  const ckS = ck ? ck.from + Math.max(0, t - e(ck.at)) / 30 * (ck.rate ?? 1) : 0;
  const ga = P.gauge;
  const gaK = ga ? on(ga.at, 8) : 0;
  const al = P.alt;
  const alK = al ? on(al.at, 8) : 0;
  const alV = al ? num(fig(al.fig)) * (1 - smooth((t - e(al.at)) / 26)) : 0;
  const ld = P.load;
  const ldK = ld ? on(ld.at, 8) : 0;
  const ldV = ld ? num(fig(ld.fig)) * smooth((t - e(ld.at)) / 18) : 0;
  const instruments = !!(ck || ga || al || ld);
  const maxChip = Math.max(0, ...(P.chips ?? []).map((c) => c.text.length));
  const chipX = instruments ? 150 : Math.min(1180, 1840 - maxChip * 26);
  const chipY = P.caption ? 250 : P.chapter ? 200 : 150;
  const tagText = P.tag === "slow motion" ? "3D reconstruction · slow motion" : P.tag;
  const year = fig("year");
  const yr = P.years;
  const yFrom = num(fig("from")), yTo = num(fig("to"));
  const yK = yr ? smooth((t - e(yr.at)) / Math.max(20, e(yr.run) - e(yr.at) + 30)) : 0;
  const yNow = yr && fig("from") ? String(Math.round(yFrom + (yTo - yFrom) * yK)) : "";
  const fillText = (s: string) => s.replace(/\{(\w+)\}/g, (_, k) => fig(k) || (k === "fact1" ? year : "") || "");
  const boardAt: V3 = P.shot === "bank" ? [9.5, DECK + 0.7, 7] : P.shot === "dawn" ? [13, DECK + 0.7, -8] : [12, DECK + 0.7, 6];

  // stones, pier three's local frame
  const stonesLit = P.stonesLit ? on(P.stonesLit, 12) : 0;
  const safe = P.safeSoil ? on(P.safeSoil, 12) : 0;
  const soil = P.soilAt ? on(P.soilAt, 12) : 0;
  const whirlK = P.whirl ? on(P.whirl, 20) : 0;
  const pulse = P.pulses && t >= e(P.pulses) ? 0.5 + 0.5 * Math.sin((t - e(P.pulses)) / 6) : 0;
  const trickleF = P.trickle ? e(P.trickle) : 1e9;
  const crane = P.crane ? on(P.crane, 30) : 0;
  const lowerK = ld ? smooth((t - e(ld.at)) / Math.max(20, end - e(ld.at) - 10)) : 0;
  const sheetsK = P.sheets ? smooth((t - e(P.sheets)) / 40) : -1;
  const diverK = P.diver ? smooth((t - e(P.diver) + 10) / 40) : 0;
  const surveyK = P.survey ? smooth((t - e(P.survey)) / 50) : 0;

  // traffic: lanes at z = ±0.3, ±0.9; eastbound (+x) on +z
  const cars: React.ReactNode[] = [];
  if (P.cars === "traffic" && !broken) {
    for (let i = 0; i < 10; i++) {
      const lane = [0.3, 0.9, -0.3, -0.9][i % 4]!;
      const dir = lane > 0 ? 1 : -1;
      const x0 = ((i * 7.3 + f * 0.07 * (0.9 + (i % 3) * 0.1)) % 44) - 22;
      const x = dir * x0;
      if (Math.abs(x) > 20) continue;
      const isSemi = P.semi && i === 1;
      cars.push(<group key={`c${i}`} position={[x, DECK + (Math.abs(x) > 11 ? 0.72 : 0), lane]} rotation={[0, dir > 0 ? 0 : Math.PI, 0]}>{isSemi ? <Semi /> : <Car color={["#7d2a24", "#5b6b82", "#c9c4b8", "#2f4f3a", "#8a7a68"][i % 5]} />}</group>);
    }
  }
  if (P.cars === "trooper") {
    const x = -2 + 14 * smooth((t - e("trooper") + 10) / Math.max(60, end - e("trooper")));
    cars.push(<group key="tr" position={[x, DECK + (Math.abs(x) > 11 ? 0.72 : 0), 0.3]}><Car police f={f} /></group>);
  }
  if (P.cars === "gap") {
    const edgeW = PIER_X[2]! - 0.1, edgeE = PIER_X[4]! + 0.1;
    const plan: { z: number; dir: number; at: number }[] = [{ z: 0.3, dir: 1, at: 0 }, { z: 0.9, dir: 1, at: e(P.gapAt) - 30 }, { z: -0.3, dir: -1, at: e("second") - 30 }, { z: -0.9, dir: -1, at: e("side") - 40 }];
    plan.forEach((c, i) => {
      if (c.at > 1e8) return;
      const travel = (t - c.at) * 0.05;
      const start = c.dir > 0 ? -12 : 14;
      const edge = c.dir > 0 ? edgeW : edgeE;
      let x = start + c.dir * travel;
      let drop = 0, pitch = 0;
      if ((c.dir > 0 && x > edge) || (c.dir < 0 && x < edge)) { const over = Math.abs(x - edge); drop = over * over * 1.6; pitch = -Math.min(1.3, over * 1.4); x = edge + c.dir * Math.min(over, 0.6); }
      if (drop > DECK - BED + 1) return;
      cars.push(<group key={`g${i}`} position={[x, DECK + (Math.abs(x) > 11 ? 0.72 : 0) - drop, c.z]} rotation={[0, c.dir > 0 ? 0 : Math.PI, pitch]}><Car color={["#5b6b82", "#c9c4b8", "#2f4f3a", "#8a7a68"][i]!} /></group>);
    });
  }

  return (
    <DisasterStage look="storm" floor={false} dof={0} shadowBox={camD > 40 ? 60 : 18} light={0.9} keyFrom={sky.sun}
      backdrop={backdrop} fog={fog} vignette={0.4} bloom={0.4}
      overlay={
        <DisasterLookProvider value={RECIPE}>
          <Overlay text={tagText}>
            {P.caption === "date" && <MonoCaption t={t} at={e("killed") - 6} text={`NEW YORK THRUWAY · SCHOHARIE CREEK · APRIL ${year}`} top={104} size={34} />}
            {P.chapter && <ChapterCard t={t} text={P.chapter} top={P.caption ? 230 : 100} />}
            {P.chips && <ChipColumn t={t} chips={P.chips.map((c, i) => ({ at: e(c.at) + i * 3, text: fillText(c.text), red: c.red }))} x={chipX} y={chipY} />}
            {P.readout && <Readout x={1240} y={150} label={P.readout.label} k={on(P.readout.at, 8)} value={countText(fig(P.readout.fig), smooth((t - e(P.readout.at)) / 14))} color={AMBER} />}
            {P.timer && t >= e(P.timer.at) && <Readout x={1240} y={540} label="MINUTES LATER" k={on(P.timer.at, 8)} value={countText(fig(P.timer.fig), smooth((t - e(P.timer.at)) / 16))} color={RED} />}
            {P.quote && t >= e(P.quote.at) - 2 && (
              <div style={{ position: "absolute", left: 150, top: 560, maxWidth: 1100, background: "rgba(250,246,236,0.96)", borderLeft: `12px solid ${RED}`, padding: "14px 22px", opacity: smooth((t - e(P.quote.at) + 2) / 8) }}>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: "#111111" }}>{P.quote.text.slice(0, Math.max(0, Math.floor((t - e(P.quote.at)) * 2.2)))}</div>
              </div>
            )}
            {P.stamp && <StampHtml t={t} at={e(P.stamp.at)} text={P.stamp.text} x={1150} y={200} size={64} />}
            {P.fixTag && t >= e(P.fixTag.at) && (
              <div style={{ position: "absolute", left: 1100, top: 180, background: "rgba(14,18,24,0.9)", border: `3px solid ${AMBER}`, borderRadius: 6, padding: "10px 22px", opacity: smooth((t - e(P.fixTag.at)) / 8) }}>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 3, color: AMBER, position: "relative", whiteSpace: "nowrap" }}>
                  {`RIPRAP REPAIR · ${year}`}
                  <div style={{ position: "absolute", left: -6, top: "50%", height: 7, background: RED, width: `${104 * smooth((t - e(P.fixTag.strike)) / 10)}%` }} />
                </div>
              </div>
            )}
            {yr && t >= e(yr.at) && <Readout x={1300} y={170} label="YEAR" k={on(yr.at, 8)} value={yNow} color={AMBER} />}
            {P.memorial && t >= e("people") - 6 && (
              <div style={{ position: "absolute", left: 1160, top: 170, opacity: k01((t - e("people") + 6) / 10), background: "rgba(14,18,24,0.9)", border: `3px solid ${AMBER}`, borderRadius: 8, padding: "16px 28px", minWidth: 520 }}>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: "rgba(244,241,230,0.85)" }}>SCHOHARIE CREEK · IN MEMORY</div>
                <div style={{ display: "flex", gap: 44, marginTop: 6 }}>
                  <div><div style={{ fontFamily: ANTON, fontSize: 96, color: "#f4f1e6", lineHeight: 1.05 }}>{countText(fig(P.memorial.veh), smooth((t - e("vehicles")) / 14))}</div><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#f4f1e6" }}>VEHICLES</div></div>
                  <div><div style={{ fontFamily: ANTON, fontSize: 96, color: AMBER, lineHeight: 1.05 }}>{t >= e("died") - 8 ? countText(fig(P.memorial.dead), smooth((t - e("died") + 8) / 8)) : ""}</div><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: AMBER }}>DIED</div></div>
                </div>
              </div>
            )}
            {instruments && (
              <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><ClockCtx.Provider value={{ t, fps: 30 }}>
                {ck && ckK > 0 && <Alive x={1650} y={250} hit={e(ck.at)} idle={0.2}><g opacity={Math.min(1, ckK * 2)}>
                  <MissionClock x={1440} y={150} size={400} seconds={ckS} label="local time" t={t} />
                </g></Alive>}
                {ga && gaK > 0 && <Alive x={1640} y={480} hit={e(ga.at)} idle={0.2}><g opacity={Math.min(1, gaK * 2)}>
                  <WaterLevel x={1500} y={170} size={430} value={0.35 + 0.6 * riseK} max={1} unit="" label="creek level" t={t} danger={0.8} />
                </g></Alive>}
                {al && alK > 0 && <Alive x={1660} y={460} hit={e(al.at)} idle={0.2}><g opacity={Math.min(1, alK * 2)}>
                  <AltimeterTape x={1480} y={150} size={440} value={alV} step={10} unit="ft" floor={0} label="height above creek" />
                </g></Alive>}
                {ld && ldK > 0 && <Alive x={1660} y={440} hit={e(ld.at)} idle={0.2}><g opacity={Math.min(1, ldK * 2)}>
                  <LoadGauge x={1460} y={170} size={420} value={ldV} limit={Math.max(1, num(fig(ld.fig)))} unit="lb" label="each stone" limitLabel="as planned" />
                </g></Alive>}
              </ClockCtx.Provider></svg>
            )}
            {(al && alK > 0) && <div style={{ position: "absolute", left: 1490, top: 650, fontFamily: ANTON, fontSize: 80, color: RED, textShadow: "0 4px 16px rgba(0,0,0,0.7)" }}>{countText(fig(al.fig), smooth((t - e(al.at)) / 20))}</div>}
            {(ld && ldK > 0) && <div style={{ position: "absolute", left: 1490, top: 640, fontFamily: ANTON, fontSize: 80, color: AMBER, textShadow: "0 4px 16px rgba(0,0,0,0.7)" }}>{countText(fig(ld.fig), smooth((t - e(ld.at)) / 18))} LB</div>}
            <SourceLine p={p} y={980} />
          </Overlay>
        </DisasterLookProvider>
      }>
      <Camera3D keys={finalKeys} frame={t} drift={0.015} />
      <Focus at={lookNow} range={30} />
      <directionalLight position={sky.sun} intensity={sky.sunI} color={sky.sunC} castShadow />
      <ambientLight intensity={underwater ? 0.6 : sky.amb} color={underwater ? "#c8a27a" : sky.ambC} />
      <hemisphereLight args={[sky.top, "#3d4a2a", 0.35]} />
      <Banks snow={P.time === "flood" || P.shot === "hills" ? 1 : 0} streams={P.streams ? on(P.streams, 30) : 0} f={f} />
      <Bridge piers={piers} spans={spans} lit={{ girders: glowOf("girders"), piers: glowOf("piers"), columns: glowOf("columns"), plinth: glowOf("plinth"), bearings: glowOf("bearings"), spans: glowOf("spans") }} />
      {/* creek beds at each pier; the cut shows pier three's (or pier two's) section */}
      {[1, 2, 3, 4].map((i) => {
        const focus = P.pierb ? 2 : 3;
        if (cut && i > focus) return null;
        const sc = i === 3 ? scour : i === 2 && P.pierb ? scour : i === 2 ? 0.1 * sk2 : 0;
        return <group key={i} position={[PIER_X[i]!, SLAB_TOP, 0]}><Bed scour={sc} open={cut && i === focus} soil={i === focus ? soil : 0} safe={i === 3 ? safe : 0} /></group>;
      })}
      {cut && <mesh position={[(P.pierb ? P2 : P3) + 6, BED - 2.4, 0]} material={mat("clay", "#2a2118", { roughness: 1 })}><boxGeometry args={[7, 0.1, 14]} /></mesh>}
      {[-11, 11].map((x) => <mesh key={x} position={[x, BED - 0.06, 0]} material={mat("clay", "#5a4630", { roughness: 1 })}><boxGeometry args={[2.4, 0.2, 14]} /></mesh>)}
      <group position={[P3, SLAB_TOP, 0]}><Stones left={leftEff} wash={wash} add={add} lit={stonesLit} safe={safe} /></group>
      {P.pierb && <group position={[P2, SLAB_TOP, 0]}><Stones left={0.3} wash={1} seed="rip2" /></group>}
      {[1, 4].map((i) => <group key={i} position={[PIER_X[i]!, SLAB_TOP, 0]}><Stones left={0.8} wash={1} seed={`r${i}`} /></group>)}
      <Water f={f} level={level + 0.04 * pulse} clear={sky.clear} murk={cut || underwater ? 1 : 0} cutX={cut ? (P.pierb ? P2 : P3) + SLAB.w / 2 + 0.6 : undefined} speed={sky.clear ? 0.02 : 0.06} />
      {(cut || underwater) && <group position={[P.pierb ? P2 : P3, 0, 0]}><Silt f={f} swirl={whirlK} nose={[0, BED + 0.1, -SLAB.d / 2 - 0.3]} k={sky.clear ? 0.4 : 1} /></group>}
      <RainFall f={f} k={underwater ? 0 : sky.rain} center={[camNow[0] * 0.5, 4, camNow[2] * 0.5]} />
      {/* pier-three extras */}
      <group position={[P3, SLAB_TOP, 0]}>
        {P.ghostSink && t >= e(P.ghostSink) && <group position={[0, -0.6 * smooth((t - e(P.ghostSink)) / 20), 0]}>
          <mesh position={[0, 1.4, 0]} material={glow(RED, 0.25)}><boxGeometry args={[0.7, 3, 2.6]} /></mesh>
        </group>}
        {P.ghostPiles && t >= e(P.ghostPiles) && [-0.45, 0, 0.45].map((x) => [-1, 0, 1].map((z) => {
          const k = smooth((t - e(P.ghostPiles)) / 20), gone = P.crossPiles ? smooth((t - e(P.crossPiles) - 10) / 20) : 0;
          return <mesh key={`${x}${z}`} position={[x, -0.26 - 1.0 * k, z]} material={glow(t >= e(P.crossPiles) ? RED : BLUE, 0.6 * (1 - gone))}><cylinderGeometry args={[0.08, 0.08, 2 * k + 0.01, 10]} /></mesh>;
        }))}
        {P.crossPiles && t >= e(P.crossPiles) && smooth((t - e(P.crossPiles)) / 8) > 0 && [1, -1].map((s) => <mesh key={s} position={[0.9, -1.0, 0.8]} rotation={[0, 0, s * Math.PI / 4]} material={glow(RED, 0.95 * (1 - smooth((t - e(P.crossPiles) - 20) / 20)))}><boxGeometry args={[1.3, 0.12, 0.05]} /></mesh>)}
        {t >= trickleF && Array.from({ length: 20 }, (_, i) => {
          const k = ((t - trickleF) * 0.03 + i / 20) % 1;
          return <mesh key={`tk${i}`} position={[SLAB.w / 2 - 0.1 - (i % 5) * 0.25, -0.3 - k * 0.8, -SLAB.d / 2 + 0.3 + (i % 4) * 0.25]} material={glow("#c9a070", 0.8 * (1 - k))}><sphereGeometry args={[0.03, 6, 4]} /></mesh>;
        })}
        {crane > 0 && <group position={[0.2 + SLAB.w / 2 + 0.35, 0, -1.2]}>
          <mesh position={[0, 3.2 - 2.9 * lowerK, 0]} material={mat("brushed", "#d0a020", { metalness: 0.6, roughness: 0.4 })}><cylinderGeometry args={[0.02, 0.02, 3.2 * crane, 6]} /></mesh>
          <mesh position={[0, 1.6 - 2.9 * lowerK + (1 - crane) * 2, 0]} material={mat("clay", "#a7a69c", { emissive: AMBER, emissiveIntensity: 0.3, roughness: 0.95 })} castShadow><dodecahedronGeometry args={[0.24, 0]} /></mesh>
        </group>}
        {sheetsK > -1 && Array.from({ length: 28 }, (_, i) => {
          const a = (i / 28) * Math.PI * 2;
          const x = Math.cos(a) * (SLAB.w / 2 + 0.75), z = Math.sin(a) * (SLAB.d / 2 + 0.75);
          const lift = k01(sheetsK * 1.6 - (i % 7) * 0.08);
          if (lift >= 1) return null;
          return <mesh key={`sh${i}`} position={[x, -0.3 + lift * 4, z]} rotation={[0, -a, 0]} material={mat("brushed", "#6d7882", { metalness: 0.7, roughness: 0.4 })} castShadow><boxGeometry args={[0.04, 1.6, 0.36]} /></mesh>;
        })}
        {diverK > 0 && <group position={[SLAB.w / 2 + 0.6, -0.2 - 0.5 * diverK + 0.04 * Math.sin(t / 10), 0.6 - 0.8 * diverK]}>
          <mesh rotation={[0, 0, 1.2]} material={mat("rubber", "#1b1f24")} castShadow><capsuleGeometry args={[0.07, 0.32, 4, 10]} /></mesh>
          <mesh position={[0.1, 0.05, 0]} material={mat("brushed", "#c8b040", { metalness: 0.7 })}><cylinderGeometry args={[0.04, 0.04, 0.22, 10]} /></mesh>
          <mesh position={[-0.22, -0.04, 0]} material={mat("clay", "#2a2f36")}><sphereGeometry args={[0.06, 10, 10]} /></mesh>
          <mesh position={[-0.3, -0.12, 0]} material={glow("#fff6c8", 1)}><sphereGeometry args={[0.035, 8, 8]} /></mesh>
          <pointLight position={[-0.4, -0.2, 0]} intensity={3} distance={2.5} color="#fff6c8" />
        </group>}
        {surveyK > 0 && <mesh position={[0, -0.12, -SLAB.d / 2 - 1.2 + (SLAB.d + 2.4) * surveyK]} material={glow(BLUE, 0.7)}><boxGeometry args={[3.2, 0.01, 0.04]} /></mesh>}
      </group>
      {/* the bend's fastest current (f-bend) or the current turned by the wreckage (c-why2) */}
      {P.current && on(P.current, 40) > 0 && (P.pierb ? [
        <Line3D key="w1" pts={[[P2 - 1.2, BED + 0.3, -4], [P2 + 0.2, BED + 0.3, -2.2], [P2 + 0.4, BED + 0.3, 1]]} to={on(P.current, 40)} color={RED} w={0.08} />,
        <Line3D key="w2" pts={[[P2 + 1.2, BED + 0.5, -4.5], [P2 + 0.8, BED + 0.5, -2], [P2 - 0.2, BED + 0.5, 1.5]]} to={on(P.current, 40)} color={RED} w={0.08} />,
        <mesh key="wr" position={[P2 + 1.6, BED + 0.25, -2.2]} rotation={[0.2, 0.5, 0.3]} material={mat("brushed", "#4f6a7d", { metalness: 0.6 })}><boxGeometry args={[2.6, 0.3, 0.3]} /></mesh>,
      ] : [0, 1, 2, 3].map((i) => (
        <Line3D key={i} pts={[[-14 + i * 1.2, level + 0.05, -26], [-6 + i * 1.0, level + 0.05, -16], [P3 - 1 + i * 0.6, level + 0.05, -6], [P3 - 0.6 + i * 0.4, level + 0.05, -1.5]]} to={on(P.current, 40)} color={i === 2 ? RED : AMBER} w={0.35} opacity={0.9} />
      )))}
      {/* the rings of stones lit round every pier (promise) */}
      {P.ringsAt && on(P.ringsAt, 14) > 0 && [1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[PIER_X[i]!, level + 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1.9, 1]} material={glow(AMBER, 0.75 * on(P.ringsAt, 14))}><ringGeometry args={[1.0, 1.25, 40]} /></mesh>
      ))}
      {cars}
      {/* the inspection van and its checklist plate (w-inspect) */}
      {P.van && <group position={[P3 + 0.6, DECK, 0.85]}>
        <mesh position={[0, 0.22, 0]} material={mat("glossy", "#e8e4da", { roughness: 0.4 })} castShadow><boxGeometry args={[0.8, 0.38, 0.36]} /></mesh>
        <mesh position={[0, 0.43, 0]} material={glow(AMBER, Math.floor(f / 6) % 2 ? 1 : 0.3)}><boxGeometry args={[0.2, 0.05, 0.1]} /></mesh>
        <Board3D at={[1.0, 0, 0.1]} k={P.checklist ? on(P.checklist.at, 10) : 0} w={1.3} color="#f2f0ea" />
      </group>}
      {P.van && P.checklist && on(P.checklist.at) > 0.3 && <>
        <Label3D at={[P3 + 1.6, DECK + 1.75, 1.0]} offset={[0, 0, 0]} text="DECK ✓  GIRDERS ✓" start={K(e(P.checklist.at))} color="#111111" px={36} />
        <Label3D at={[P3 + 1.6, DECK + 1.45, 1.0]} offset={[0, 0, 0]} text="BELOW WATER: —" start={K(e(P.checklist.blank))} color={RED} px={36} />
      </>}
      {P.van && P.checklist && t >= e("bed") && <Line3D pts={[[P3 + 0.4, DECK, 1.3], [P3 + 0.4, BED, 1.3]]} to={on("bed", 20)} color={RED} w={0.06} />}
      {/* watchers on the Route 5S bridge downstream (c-heard) */}
      {P.watchers && <group>
        <mesh position={[0, 0.9, 46]} material={concreteM()} receiveShadow><boxGeometry args={[34, 0.2, 1.6]} /></mesh>
        {[-12, -4, 4, 12].map((x) => <mesh key={x} position={[x, -0.1, 46]} material={concreteM()}><boxGeometry args={[0.4, 2, 1.2]} /></mesh>)}
        <Crowd3D count={4} area={[2.2, 0.4]} height={0.55} position={[5.5, 1.0, 45.6]} mood="lookUp" seed="fire" />
      </group>}
      {P.rescuers && <Rescuers spots={[[13, DECK + 0.72, 4], [14, DECK + 0.72, 5], [15, DECK + 0.72, 3.5]]} height={0.55} lamps enterAt={K(0)} />}
      {/* labels and boards */}
      {(P.labels ?? []).map((l, i) => {
        const A: Record<string, V3> = { deck: [0, DECK + 0.5, 0], slab: [P3 + 0.8, -1.0, 1.4], stones: [P3 + 1.1, -0.9, 1.9], east: [13, DECK + 1.2, 0] };
        return t >= e(l.at) ? <Label3D key={i} at={A[l.anchor ?? "deck"] ?? A.deck!} offset={camD > 15 ? [0.6, 1.2, 0.4] : [0.2, 0.3, 0.2]} text={l.text} start={K(e(l.at))} color="#ffffff" px={42} /> : null;
      })}
      {P.board && <Board3D at={boardAt} k={on(P.board.at, 12)} w={3.4} color="#1f3d5a" yaw={-0.6} />}
      {P.board && on(P.board.at, 12) > 0.3 && <Label3D at={[boardAt[0], boardAt[1] + 1.45, boardAt[2] + 0.06]} offset={[0, 0, 0]} text={fillText(P.board.text)} start={K(e(P.board.at))} color="#ffffff" px={40} />}
      {P.measure && on(P.measure.at, 24) > 0 && <>
        <Line3D pts={[[-11, DECK + 0.4, 1.6], [11, DECK + 0.4, 1.6]]} to={on(P.measure.at, 24)} color={AMBER} w={0.3} />
        {on(P.measure.at, 24) > 0.8 && <Label3D at={[0, DECK + 0.6, 1.6]} offset={[0, 1.2, 0]} text={fig(P.measure.fig)} start={K(e(P.measure.at) + 18)} color={AMBER} px={48} />}
      </>}
    </DisasterStage>
  );
};

const concreteM = () => mat("clay", "#a9a79e", { roughness: 0.85 });

void SPAN; void WIDTH;
export default World3D;
