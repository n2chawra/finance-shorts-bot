// Every 3D beat of the West Fertilizer video: one world (world.tsx). The params pick the camera (`shot`), the light
// (`time`: day, evening, dusk, night), what had been built (`era`), the fire (`fire`: none, smoke, dark, flare), the
// cutaway (`cut`), the blast (`blastAt` on a word, or `blast: "done"` after it) and what happens on which word.
// Figures come only from params.fig; the instruments (MissionClock, WaterLevel) are the disaster kit's, over the frame.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Camera3D, Crowd3D, cue, DisasterStage, Focus, glow, Label3D, Rescuers, Smoke, type CamKey, type V3 } from "../../three/index";
import { DisasterLookProvider, MissionClock, WaterLevel } from "../../disaster/index";
import { Alive, ClockCtx } from "../../flat/life";
import { AMBER, ChapterCard, Chip, ChipColumn, figOf, kitClock, MONO, MonoCaption, moments, num, Overlay, Readout, RECIPE, RED, StampHtml } from "./ui";
import {
  AT, Blast, Board3D, Car, clamp01, Crew, dist, FireEngine, Flames, Ground, HOSE, Houses, Line3D, pathPoint, Plant, Railcar, Railway, Roads, Rubble, Shed, ShedSmoke,
  smooth, TownBuildings, Trees, Truck,
} from "./world";

type Lab = { at: string; text: string; anchor?: string };
type ChipP = { at: string; text: string; red?: boolean };
type Params = {
  shot?: string; time?: string; era?: number; eraAt?: string; fire?: string; engines?: boolean | string; cut?: number; cutAt?: string; caption?: string; chapter?: string; tag?: string;
  blastAt?: string; blast?: string; blastAge?: number; slow?: boolean; waveAt?: string; damageAt?: string;
  labels?: Lab[]; chips?: ChipP[]; board?: { at: string; text: string }; pickAt?: string;
  clock?: { at: string; from: number; rate?: number }; gauge?: { at: string; fig: string; label: string }; readout?: { at: string; fig: string; label: string };
  measure?: { at: string; to: string; fig: string }; ringAt?: string; hitRing?: string;
  truck?: boolean; zoning?: string; ammoniaCloud?: string; spark?: string; knock?: string; glowBins?: string; glowFrame?: string; fuel?: string[];
  shingle?: string; ghostSprinklers?: string; crossAt?: string; crossAt2?: string; letter?: unknown; bars?: { small: string; big: string; at: string; bigAt: string };
  ringTanks?: string; crossShed?: string; stationBoard?: string; police?: string; policeStop?: string; policeAt?: string; crowdLeave?: string; hoses?: string; spray?: string;
  runners?: string; emsSign?: string; darkAt?: string; sootAt?: string; dripAt?: string; dirtyAt?: string; dirty?: number; heatAt?: string; hotAt?: string;
  hoseAt?: string; gapAt?: string; tank?: string; arrows?: string; watchers?: boolean; flareAt?: string; airAt?: string; flashAt?: string;
  stamps?: string; craterW?: { at: string; fig: string }; craterD?: { at: string; fig: string }; rescuers?: boolean; ambulance?: boolean; memorial?: { dead: string; resp: string; pct: string };
  kids?: string; clearRing?: { at: string; fig: string }; moveOut?: string; glowShed?: string;
};

type Shot = { a: V3; la: V3; b: V3; lb?: V3; fov?: number };
const SHOTS: Record<string, Shot> = {
  hook: { a: [16, 5, 14], la: [0, 3.5, -3], b: [12, 4.4, 10], lb: [0, 3.8, -4], fov: 40 },
  cutfire: { a: [12, 12, 8], la: [0, 2, -3], b: [9, 10, 5], lb: [0, 1.6, -3], fov: 40 },
  nearby: { a: [12, 30, 40], la: [-16, 0, 8], b: [22, 56, 62], lb: [-20, 0, 14], fov: 46 },
  blastfar: { a: [70, 6, 60], la: [0, 4, -2], b: [66, 6, 57], lb: [0, 4.5, -2], fov: 30 },
  plantaerial: { a: [40, 60, 70], la: [-6, 0, 2], b: [32, 52, 58], lb: [-9, 0, 4], fov: 44 },
  satellite: { a: [-20, 330, 170], la: [-20, 0, 40], b: [-14, 260, 140], lb: [-14, 0, 32], fov: 44 },
  dive: { a: [30, 110, 110], la: [0, 0, 0], b: [18, 30, 34], lb: [0, 2, -1], fov: 44 },
  loading: { a: [14, 4, 10], la: [5, 1, 2], b: [12, 3.6, 8], lb: [5, 1.2, 1], fov: 42 },
  fields: { a: [60, 70, 90], la: [0, 0, 0], b: [50, 60, 80], lb: [0, 0, -2], fov: 44 },
  grow: { a: [-8, 95, 110], la: [-25, 0, 10], b: [-12, 80, 95], lb: [-28, 0, 12], fov: 44 },
  close: { a: [10, 110, 120], la: [-20, 0, 20], b: [5, 95, 105], lb: [-22, 0, 22], fov: 44 },
  zoning: { a: [0, 140, 90], la: [-15, 0, 15], b: [5, 120, 80], lb: [-15, 0, 15], fov: 44 },
  tanks: { a: [9, 3, 19], la: [2.5, 1.2, 11], b: [9, 3.6, 14], lb: [0, 2, 2], fov: 40 },
  tease: { a: [10, 5, 8], la: [1, 2.5, -2], b: [5, 4.5, 2], lb: [0, 1.4, -3], fov: 42 },
  binclose: { a: [4.5, 4.2, 0.5], la: [0, 1.4, -3.2], b: [3.8, 3.6, -0.5], lb: [0, 1.3, -3.2], fov: 40 },
  cutaway: { a: [13, 12, 10], la: [0, 1.5, -1], b: [11, 14, 4], lb: [0, 1.5, -1.5], fov: 42 },
  mainbin: { a: [6, 3.5, 1], la: [0, 1.6, -3.2], b: [5, 6, 0], lb: [0, 3, -3.2], fov: 42 },
  interior: { a: [9, 8, 3], la: [-0.5, 1.5, -3], b: [10, 9, 6], lb: [-0.5, 1.5, -2], fov: 44 },
  roof: { a: [10, 8, -12], la: [0, 4.4, -6.5], b: [7, 7, -11], lb: [0, 4.2, -6.5], fov: 40 },
  rafters: { a: [5, 5, 4], la: [0, 3.6, -3], b: [4.5, 4.6, 0], lb: [0, 3.8, -4], fov: 44 },
  office: { a: [-1, 3, 14], la: [-8, 1.2, 6], b: [-2, 3.2, 12], lb: [-8, 1.4, 6], fov: 40 },
  plantlow: { a: [26, 22, 30], la: [2, 4, 0], b: [22, 20, 26], lb: [4, 7, 0], fov: 44 },
  recap: { a: [30, 70, 80], la: [-15, 0, 10], b: [30, 110, 110], lb: [-15, 0, 15], fov: 46 },
  tankshed: { a: [14, 7, 22], la: [2, 1, 10], b: [13, 7, 14], lb: [0, 2, -1], fov: 42 },
  station: { a: [-14, 4, 64], la: [-22, 1.2, 71], b: [-15, 4, 66], lb: [-22, 1.4, 71], fov: 42 },
  dusk: { a: [30, 14, 36], la: [0, 4, -2], b: [26, 13, 30], lb: [0, 5, -3], fov: 42 },
  cupola: { a: [10, 9, 4], la: [0, 6.5, -5], b: [8, 8.5, 2], lb: [0, 7, -5], fov: 40 },
  park: { a: [40, 10, -30], la: [22, 0.5, -14], b: [36, 9, -26], lb: [12, 2, -8], fov: 44 },
  parkroad: { a: [34, 5, -8], la: [24, 0.5, -14], b: [33, 5, -10], lb: [24, 0.5, -14], fov: 44 },
  engines: { a: [18, 6, 4], la: [3, 1, -6], b: [12, 4, -2], lb: [3, 1.2, -7], fov: 42 },
  ems: { a: [-18, 7, 34], la: [-26, 1, 24], b: [-16, 8, 30], lb: [-14, 1, 14], fov: 44 },
  shedside: { a: [16, 7, -14], la: [0, 4, -4], b: [14, 7, -10], lb: [0, 5, -4], fov: 42 },
  binfire: { a: [8, 8, 2], la: [0, 2, -3.2], b: [6, 6.5, 0], lb: [0, 1.5, -3.2], fov: 42 },
  hose: { a: [60, 70, 120], la: [32, 0, 50], b: [50, 80, 110], lb: [25, 0, 35], fov: 46 },
  enginetank: { a: [14, 4, -2], la: [5, 1, -6], b: [13, 3.8, -1], lb: [4, 1.5, -6], fov: 42 },
  hs: { a: [74, 6, 94], la: [56, 1, 100], b: [72, 6, 92], lb: [30, 6, 40], fov: 44 },
  flare: { a: [18, 6, 10], la: [0, 5, -4], b: [15, 6, 8], lb: [0, 6, -4], fov: 42 },
  binheat: { a: [7, 7, -1], la: [0, 1.6, -3.2], b: [5, 5, -1.5], lb: [0, 1.4, -3.2], fov: 42 },
  last: { a: [15, 5, 4], la: [1, 3, -5], b: [12, 4.5, 2], lb: [1, 3.5, -5], fov: 40 },
  blastnear: { a: [24, 8, 24], la: [0, 4, -3], b: [26, 9, 26], lb: [0, 5, -3], fov: 44 },
  cloud: { a: [40, 14, 50], la: [0, 10, -3], b: [38, 14, 48], lb: [0, 14, -3], fov: 46 },
  wave: { a: [0, 180, 170], la: [-15, 0, 20], b: [0, 170, 160], lb: [-15, 0, 20], fov: 46 },
  wreck: { a: [-28, 10, 16], la: [-46, 1.5, -2], b: [-30, 12, 24], lb: [-50, 1.5, 12], fov: 46 },
  rail: { a: [18, 4, 4], la: [12, 0.8, -4], b: [17, 3.5, 2], lb: [12, 0.8, -4], fov: 42 },
  crater: { a: [12, 12, 10], la: [0, -0.5, -3], b: [10, 10, 8], lb: [0, -0.5, -3], fov: 42 },
  far: { a: [110, 30, 140], la: [0, 6, -2], b: [108, 30, 138], lb: [0, 8, -2], fov: 30 },
  toll: { a: [10, 5, 12], la: [0, 0.5, -1], b: [8, 4.5, 10], lb: [-1, 0.6, -1], fov: 42 },
  hurt: { a: [-32, 6, 10], la: [-46, 1, -2], b: [-33, 6, 12], lb: [-50, 1, 8], fov: 44 },
  schoolday: { a: [-26, 12, 64], la: [-42, 1, 44], b: [-25, 14, 66], lb: [-36, 1, 30], fov: 44 },
  recapnight: { a: [20, 90, 100], la: [-10, 0, 10], b: [25, 120, 130], lb: [-10, 0, 10], fov: 46 },
  ringtown: { a: [0, 200, 150], la: [-15, 0, 15], b: [0, 180, 135], lb: [-15, 0, 15], fov: 44 },
  site: { a: [12, 8, 10], la: [0, 0, -3], b: [11, 7, 9], lb: [0, 0, -3], fov: 42 },
  rule: { a: [9, 11, 6], la: [0, 1, -3], b: [8, 10, 4], lb: [0, 1, -3], fov: 44 },
  payoff: { a: [-10, 70, 90], la: [-20, 0, 20], b: [-4, 30, 32], lb: [-6, 2, 6], fov: 44 },
};

type Sky = { top: string; bottom: string; fog: string; sun: V3; sunI: number; sunC: string; amb: number; ambC: string; lit: number };
const SKY: Record<string, Sky> = {
  day: { top: "#5e95cf", bottom: "#e9dcbf", fog: "#c9cfc9", sun: [90, 120, 70], sunI: 1.7, sunC: "#fff1d8", amb: 0.55, ambC: "#cfdcea", lit: 0 },
  evening: { top: "#4b6592", bottom: "#f0b46e", fog: "#b99f86", sun: [-150, 40, 30], sunI: 1.5, sunC: "#ffc98a", amb: 0.45, ambC: "#c8b8b0", lit: 0.2 },
  dusk: { top: "#18203a", bottom: "#b8643a", fog: "#4a3a3a", sun: [-160, 10, 20], sunI: 0.45, sunC: "#ff9a5a", amb: 0.32, ambC: "#8a8aa8", lit: 1 },
  night: { top: "#060a14", bottom: "#18203a", fog: "#141a28", sun: [60, 80, -40], sunI: 0.22, sunC: "#9fb4e0", amb: 0.22, ambC: "#6a7aa0", lit: 0.6 },
};

const Town: React.FC<SceneProps> = (p) => {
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
  const S = SHOTS[P.shot ?? "hook"] ?? SHOTS.hook!;
  const sky = SKY[P.time ?? "day"] ?? SKY.day!;

  // ---------------------------------------------------------------- the blast
  const blastF = P.blastAt ? e(P.blastAt) : P.blast === "go" ? e(P.waveAt) : -1e9;
  const slowK = P.slow ? 0.35 : 1;
  const age = P.blast === "done" ? (P.blastAge ?? 2000) + t : (t - blastF) * slowK;
  const blasted = P.blast === "done" || (blastF > -1e8 && blastF < 1e8 && age >= 0);
  const gone = blasted ? 1 : 0;
  const waveR = P.blast === "done" ? 999 : blasted ? 2 + age * 2.2 : 0;
  const wreckK = P.blast === "done" ? 1 : 0;
  const craterK = P.blast === "done" ? 1 : 0;

  // ---------------------------------------------------------------- the fire
  const fireKind = P.fire ?? "none";
  const flareK = P.flareAt ? on(P.flareAt, 30) : 0;
  const darkK = P.darkAt ? on(P.darkAt, 30) : 1;
  let flameLevel = fireKind === "smoke" ? 0.25 : fireKind === "dark" ? 0.6 + 0.3 * darkK : fireKind === "flare" ? 1.5 : 0;
  if (P.flareAt) flameLevel = 0.7 + 0.9 * flareK;
  const burn = fireKind === "smoke" ? 0.15 : fireKind === "dark" ? 0.45 + 0.3 * darkK : fireKind === "flare" ? 0.9 : 0;
  const smokeKind = fireKind === "smoke" ? "smoke" : fireKind === "dark" ? (P.darkAt && darkK < 0.5 ? "smoke" : "dark") : fireKind === "flare" ? (P.flareAt && flareK < 0.5 ? "dark" : "flare") : null;
  const flashF = P.flashAt ? e(P.flashAt) : 1e9;
  const flashed = t >= flashF;

  // ---------------------------------------------------------------- the camera
  const cams = ((p.beat.params as { camera?: { sec?: number; at?: string; size?: string }[] }).camera ?? []);
  const FOVK: Record<string, number> = { wide: 1, medium: 0.86, close: 0.72, extreme: 0.58 };
  const fov0 = S.fov ?? 44;
  const baseK = FOVK[cams[0]?.size ?? "wide"] ?? 1;
  const fovAt = (fr: number) => {
    let cur = fov0;
    for (const cm of cams.slice(1)) {
      const at = cm.at ? e(cm.at) : (cm.sec ?? 0) * 30;
      if (at >= 1e8) continue;
      const nf = fov0 * (FOVK[cm.size ?? "wide"] ?? 1) / baseK;
      cur = cur + (nf - cur) * smooth((fr - at + 8) / 22);
    }
    return cur;
  };
  const lb = S.lb ?? S.la;
  const n = 12;
  const keys: CamKey[] = [];
  for (let i = 0; i <= n; i++) {
    const fr = (i / n) * (end + 10);
    const v = smooth(fr / (end + 10));
    const pos: V3 = [S.a[0] + (S.b[0] - S.a[0]) * v, S.a[1] + (S.b[1] - S.a[1]) * v, S.a[2] + (S.b[2] - S.a[2]) * v];
    const look: V3 = [S.la[0] + (lb[0] - S.la[0]) * v, S.la[1] + (lb[1] - S.la[1]) * v, S.la[2] + (lb[2] - S.la[2]) * v];
    keys.push({ f: fr, pos, look, fov: fovAt(fr), ease: (x: number) => x });
  }
  const shakeK = blasted && age < 45 && P.blast !== "done" ? (1 - age / 45) * (S.a[1] > 40 ? 0.6 : 0.25) : 0;
  const finalKeys = shakeK > 0 ? keys.map((k) => ({ ...k, pos: [k.pos[0] + Math.sin(t * 3.1) * shakeK, k.pos[1] + Math.cos(t * 2.7) * shakeK * 0.7, k.pos[2]] as V3 })) : keys;
  const u = Math.min(1, t / end);
  const lookNow = finalKeys[Math.min(n, Math.round(u * n))]!.look;
  const camNow = finalKeys[Math.min(n, Math.round(u * n))]!.pos;
  const camD = Math.hypot(camNow[0] - lookNow[0], camNow[1] - lookNow[1], camNow[2] - lookNow[2]);

  // ---------------------------------------------------------------- the town's growth
  const era = P.era ?? 2013;
  const growK = P.eraAt ? on(P.eraAt, Math.max(40, end * 0.6)) : 1;
  const from = P.eraAt ? (era === 1972 ? 1961 : 1972) : era;

  // ---------------------------------------------------------------- overlays
  const ga = P.gauge;
  const gaK = ga ? on(ga.at, 10) : 0;
  const gaV = ga ? num(fig(ga.fig)) * smooth((t - e(ga.at)) / 24) : 0;
  const tankK = P.tank ? on(P.tank, 10) : 0;
  const ck = P.clock;
  const ckK = ck ? on(ck.at, 8) : 0;
  const ckS = ck ? ck.from + Math.max(0, t - e(ck.at)) / 30 * (ck.rate ?? 1) : 0;
  const rd = P.readout;
  const instruments = !!(ga || ck || P.tank);
  const maxChip = Math.max(0, ...(P.chips ?? []).map((c) => c.text.length));
  const chipX = instruments ? 150 : Math.min(1180, 1860 - maxChip * 26);
  const chipY = P.caption ? 250 : P.chapter ? 200 : 150;
  const flash = blasted && age < 12 && P.blast !== "done" ? 0.9 * (1 - age / 12) : flashed && t < flashF + 10 ? 0.9 * (1 - (t - flashF) / 10) : 0;
  const tagText = P.tag ?? (P.slow ? "3D reconstruction · slow motion" : undefined);
  const year = fig("year");

  // the measured line and its label
  const ms = P.measure;
  const msK = ms ? on(ms.at, 24) : 0;
  const msTo = ms ? AT[ms.to] ?? AT.school! : AT.school!;
  const msPts: V3[] = [[0, 0, -2], [msTo[0], 0, msTo[2]]];
  // the hose (f-hose): laid on its word, then the gap lit red
  const hoseK = P.hoseAt ? on(P.hoseAt, 40) : 0;
  const gapK = P.gapAt ? on(P.gapAt, 14) : 0;
  const laid = 0.57;

  return (
    <DisasterStage look="nightGrid" floor={false} dof={0} shadowBox={camD > 80 ? 160 : 50} light={0.9} keyFrom={sky.sun}
      backdrop={{ top: sky.top, bottom: sky.bottom }} fog={{ color: sky.fog, near: Math.max(30, camD * 1.3), far: Math.max(260, camD * 5 + 200) }} vignette={0.45} bloom={0.5}
      overlay={
        <DisasterLookProvider value={RECIPE}>
          <Overlay text={tagText}>
            {P.caption === "date" && <MonoCaption t={t} at={-60} text={`WEST, TEXAS · APRIL ${year} · EVENING`} top={104} size={34} />}
            {P.chapter && <ChapterCard t={t} text={P.chapter} top={P.caption ? 230 : 100} />}
            {P.chips && <ChipColumn t={t} chips={P.chips.map((c, i) => ({ at: e(c.at) + (P.pickAt ? i * 6 : 0), text: c.text.replace(/\{(\w+)\}/g, (_, k) => fig(k) || k), red: c.red }))} x={chipX} y={chipY} />}
            {P.pickAt && t >= e(P.pickAt) && <div style={{ position: "absolute", left: chipX - 20, top: chipY + 4 * 84 - 6, width: 560, height: 72, border: `4px solid ${RED}`, borderRadius: 8, opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 0.2)) }} />}
            {rd && <Readout x={1240} y={instruments ? 520 : 150} label={rd.label} k={on(rd.at, 8)} value={countText(fig(rd.fig), smooth((t - e(rd.at)) / 14))} color={RED} />}
            {P.crossAt && <StampHtml t={t} at={e(P.crossAt)} text={P.shot === "rafters" ? "NO SPRINKLERS" : "NOT REQUIRED"} x={1180} y={P.shot === "rafters" ? 180 : 420} size={58} />}
            {P.crossAt2 && <StampHtml t={t} at={e(P.crossAt2)} text="NO FIRE DETECTION" x={1180} y={320} size={58} />}
            {P.stamps && ["APARTMENTS", "NURSING HOME", "SCHOOL"].map((s, i) => <StampHtml key={s} t={t} at={e(P.stamps) + i * 6} text={`${s} · DEMOLISHED`} x={1100} y={170 + i * 110} size={46} />)}
            {P.craterW && t >= e(P.craterW.at) && <Readout x={1240} y={150} label="CRATER · FEET ACROSS" k={on(P.craterW.at, 8)} value={countText(fig(P.craterW.fig), smooth((t - e(P.craterW.at)) / 14))} color={AMBER} />}
            {P.craterD && t >= e(P.craterD.at) && <Readout x={1240} y={360} label="FEET DEEP" k={on(P.craterD.at, 8)} value={countText(fig(P.craterD.fig), smooth((t - e(P.craterD.at)) / 14))} color={RED} />}
            {P.memorial && t >= e("responders") - 4 && <Memorial t={t} at={e("responders")} help={e("help")} dead={fig(P.memorial.dead)} resp={fig(P.memorial.resp)} pct={fig(P.memorial.pct)} pctAt={e("dead")} />}
            {P.ghostSprinklers && t >= e(P.ghostSprinklers) && <Chip t={t} at={e(P.ghostSprinklers)} text="WHERE SPRINKLERS WOULD BE" x={150} y={180} />}
            {P.bars && <Bars t={t} at={e(P.bars.at)} bigAt={e(P.bars.bigAt)} small={fig(P.bars.small)} big={fig(P.bars.big)} />}
            {instruments && (
              <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><ClockCtx.Provider value={{ t, fps: 30 }}>
                {ga && gaK > 0 && <Alive x={1640} y={420} hit={e(ga.at)} idle={0.2}><g opacity={Math.min(1, gaK * 2)}>
                  <WaterLevel x={1560} y={200} size={430} value={gaV} max={Math.max(1, num(fig(ga.fig)) * 1.5)} unit="" label="" t={t} />
                  <text x={1560} y={690} fontFamily={MONO} fontWeight={700} fontSize={34} fill="#f4f1e6">{ga.label}</text>
                  <text x={1560} y={180} fontFamily={MONO} fontWeight={700} fontSize={56} fill={AMBER}>{countText(fig(ga.fig), smooth((t - e(ga.at)) / 24))}</text>
                </g></Alive>}
                {P.tank && tankK > 0 && <Alive x={1640} y={420} hit={e(P.tank)} idle={0.2}><g opacity={Math.min(1, tankK * 2)}>
                  <WaterLevel x={1560} y={200} size={430} value={Math.max(0.05, 1 - 0.9 * smooth((t - e(P.tank)) / Math.max(30, end - e(P.tank))))} max={1} unit="" label="" t={t} danger={0.3} />
                  <text x={1560} y={690} fontFamily={MONO} fontWeight={700} fontSize={34} fill="#f4f1e6">ENGINE'S WATER</text>
                </g></Alive>}
                {ck && ckK > 0 && <Alive x={ga ? 1210 : 1650} y={ga ? 220 : 250} hit={e(ck.at)} idle={0.2}><g opacity={Math.min(1, ckK * 2)}>
                  <MissionClock x={ga ? 1000 : 1440} y={ga ? 160 : 190} size={420} seconds={ckS} label="local time" t={t} />
                </g></Alive>}
              </ClockCtx.Provider></svg>
            )}
            {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,246,228,${flash})` }} />}
            <SourceLine p={p} y={980} />
          </Overlay>
        </DisasterLookProvider>
      }>
      <Camera3D keys={finalKeys} frame={t} drift={0.02} />
      <Focus at={lookNow} range={60} />
      <directionalLight position={sky.sun} intensity={sky.sunI} color={sky.sunC} castShadow />
      <ambientLight intensity={sky.amb} color={sky.ambC} />
      <hemisphereLight args={[sky.top, "#3d4a2a", 0.35]} />
      <Ground crater={craterK} />
      <Roads />
      <Railway />
      <Trees era={era} />
      <Houses era={era} from={from} grow={growK} wave={waveR} dmg={wreckK || blasted ? 70 : 0} />
      <TownBuildings era={era} lit={sky.lit * (blasted ? 0.25 : 1)} wreck={wreckK ? 1 : blasted && waveR > 45 ? 1 : 0} f={f}
        glow={{ apts: P.labels?.some((l) => l.anchor === "apts") ? on(P.labels.find((l) => l.anchor === "apts")!.at, 10) * (P.blast ? 0 : 1) : 0,
          nursing: P.labels?.some((l) => l.anchor === "nursing") ? on(P.labels.find((l) => l.anchor === "nursing")!.at, 10) * (P.blast ? 0 : 1) : 0,
          school: P.labels?.some((l) => l.anchor === "school") ? on(P.labels.find((l) => l.anchor === "school")!.at, 10) * (P.blast ? 0 : 1) : on(P.glowShed ? "school" : undefined, 10) }} />
      {gone < 1 && <Shed f={f} cut={P.cut !== undefined ? P.cut * (P.cutAt ? on(P.cutAt, 30) : 1) : P.cutAt ? on(P.cutAt, 30) : 0} burn={burn}
        dirty={P.dirty ?? (P.dirtyAt ? on(P.dirtyAt, 40) * 0.8 : P.sootAt ? on(P.sootAt, 80) * 0.4 : 0)} hot={P.hotAt ? on(P.hotAt, 30) : 0}
        glowBins={on(P.glowBins, 12)} glowFrame={on(P.glowFrame, 12) + on(P.glowShed, 12)} shingle={on(P.shingle, 14)}
        fuel={Object.fromEntries((P.fuel ?? []).map((k) => [k, on(k, 10)]))} clearRing={P.clearRing ? on(P.clearRing.at, 30) : 0} moveOut={on(P.moveOut, 30)}
        loader={P.knock ? clamp01((t - e(P.knock)) / 40) : 0} />}
      <Plant f={f} gone={gone} ringTanks={on(P.ringTanks, 20)} cloud={P.ammoniaCloud ? on(P.ammoniaCloud, 20) : 0} />
      <Railcar over={P.blast === "done" ? 1 : blasted ? clamp01(age / 20) : 0} />
      {/* the fire */}
      {gone < 1 && fireKind !== "none" && <Flames f={f} level={flameLevel} at={flameLevel > 1.2 ? [[0, 7.2, -5], [0, 4.6, -7]] : [[0, 4.4, -7], [1.6, 3.6, -6]]} scale={flameLevel > 1.2 ? 1.3 : 1} />}
      {gone < 1 && smokeKind && <ShedSmoke f={f} kind={smokeKind as "smoke" | "dark" | "flare"} />}
      {blasted && P.blast !== "done" && <Blast age={age} f={f} />}
      {P.blast === "done" && <Rubble f={f} />}
      {P.blast === "done" && <ShedSmoke f={f} kind="after" k={P.shot === "far" || P.shot === "recapnight" ? 1 : 0.6} />}
      {/* responders */}
      {P.engines && gone < 1 && <FireEngine at={P.engines === "arrive" ? [6.5, 0, -6 + 40 * (1 - smooth((t - e("volunteer") + 10) / 60))] : [6.5, 0, -6]} f={f} />}
      {P.engines === "arrive" && <Truck at={[7, 0, -10.5 + 40 * (1 - smooth((t - e("arrived") + 6) / 60))]} f={f} lights />}
      {(P.engines === true || P.engines === "arrive") && gone < 1 && <Crew f={f} spots={P.engines === "arrive" && t < e("Firefighters") ? [] : [[4.4, 0.3, -7.2], [4.9, 0.3, -6.6], [5.6, 0.3, -8.0], [5.2, 0.3, -9.0]]} />}
      {(P.engines === true || P.engines === "arrive") && gone < 1 && (P.engines === true || t > e(P.hoses ?? "hoses")) && <>
        <Line3D pts={[[5.8, 0, -6.2], [4.4, 0, -7.2], [3.3, 0, -7.6]]} to={P.engines === "arrive" ? on(P.hoses, 24) : 1} color="#d8c070" w={0.12} y={0.08} opacity={0.9} />
        <Line3D pts={[[5.8, 0, -5.6], [5.0, 0, -8.6], [3.3, 0, -7.2]]} to={P.engines === "arrive" ? on(P.hoses, 30) : 1} color="#d8c070" w={0.12} y={0.08} opacity={0.9} />
      </>}
      {(P.spray || P.engines === true) && gone < 1 && (P.engines === true || t > e(P.spray)) && Array.from({ length: 18 }, (_, i) => {
        const k = ((t * 0.04 + i / 18) % 1);
        return <mesh key={`w${i}`} position={[4.2 - 1.2 * k, 0.9 + 0.9 * Math.sin(Math.PI * k), -7.4 - 0.1 * k]} material={glow("#cfe6ff", 0.7)}><sphereGeometry args={[0.07, 6, 4]} /></mesh>;
      })}
      {P.blast === "done" && P.shot !== "schoolday" && <FireEngine at={[6.5, 0, -8]} yaw={0.4} f={f} wreck={1} />}
      {P.police && <Car kind="police" f={f} lights at={P.police === "drive" ? [30 - 10 * smooth(t / Math.max(1, e(P.policeStop))), 0, -6] : [30, 0, -8.5]} yaw={P.police === "drive" ? Math.PI / 2 : Math.PI / 2 + Math.PI / 2 * on(P.policeAt, 20)} />}
      {P.police === "block" && <group>{Array.from({ length: 3 }, (_, i) => <mesh key={i} position={[30, 1.2 + i * 0.4 * ((t / 6 + i) % 3), -8.5]} rotation={[-Math.PI / 2, 0, 0]} material={glow(AMBER, Math.max(0, 0.6 - ((t / 6 + i) % 3) * 0.2))}><ringGeometry args={[0.6 + ((t / 6 + i) % 3) * 1.2, 0.75 + ((t / 6 + i) % 3) * 1.2, 32]} /></mesh>)}</group>}
      {P.crowdLeave && <Crowd3D count={9} area={[5, 3]} height={0.55} position={[26, 0, -16]} scatterAt={e(P.crowdLeave)} from={[-8, 0, 4]} scatterDist={9} seed="park" />}
      {P.runners && <Crowd3D count={7} area={[3, 2]} height={0.55} position={[-24, 0, 22]} scatterAt={e(P.runners) - 20} from={[-6, 0, 6]} scatterDist={7} seed="ems" />}
      {P.emsSign && <Board3D at={[-23, 0, 26.5]} k={on(P.emsSign, 10)} w={3.4} color="#7b1f1a" />}
      {P.emsSign && on(P.emsSign) > 0.3 && <Label3D at={[-23, 2.3, 26.6]} offset={[0, 0, 0.1]} text="EMT CLASS" start={K(e(P.emsSign))} color="#ffffff" px={40} />}
      {(P.runners || P.emsSign) && Array.from({ length: 3 }, (_, i) => { const r = ((t / 10 + i) % 3) * 8 + 2; return <mesh key={`sr${i}`} position={[6.5, 3, -6]} rotation={[-Math.PI / 2, 0, 0]} material={glow(RED, Math.max(0, 0.5 - r / 50))}><ringGeometry args={[r, r + 0.5, 48]} /></mesh>; })}
      {P.truck && <Truck at={[5.4, 0, 3.8 - 2 * (1 - on("Farmers", 30))]} color="#3a5f8a" bed="#6b5c47" f={f} />}
      {P.truck && t > e("loaded") && Array.from({ length: 10 }, (_, i) => { const k = ((t * 0.05 + i / 10) % 1); return <mesh key={`fz${i}`} position={[5.4, 1.6 - 1.0 * k, 3.8]} material={glow("#f4efe0", 0.8)}><sphereGeometry args={[0.06, 6, 4]} /></mesh>; })}
      {P.truck && <group position={[8.2, 0, 6.2]}><mesh position={[0, 1.0, 0]} rotation={[0, (t / 8) % (Math.PI * 2), 0.5]} castShadow><cylinderGeometry args={[0.5, 0.38, 1.1, 14]} /><meshStandardMaterial color="#b8bcc0" metalness={0.6} roughness={0.4} /></mesh></group>}
      {P.watchers && <>
        {Array.from({ length: 10 }, (_, i) => <Car key={`c${i}`} f={f} at={[46 + (i % 5) * 2.4, 0, 98 + Math.floor(i / 5) * 3 + 6 * (1 - on("parked", 20)) * (i % 2)]} yaw={Math.PI} color={["#5b6b82", "#8a7a68", "#4f6b5c", "#a3927d", "#6e5b7a"][i % 5]} />)}
        <Crowd3D count={14} area={[12, 3]} height={0.55} position={[52, 0, 95]} mood="lookUp" seed="hsw" />
      </>}
      {P.watchers && <ShedSmoke f={f} kind="dark" />}
      {P.rescuers && <Rescuers spots={P.shot === "hurt" ? [[-40, 0, 2], [-41.5, 0, 3], [-43, 0, 2.5], [-38.5, 0, 3.2]] : [[3, 0, 2], [4.2, 0, 1], [-3, 0, 4], [5, 0, -1]]} height={0.55} lamps enterAt={K(0)} />}
      {P.ambulance && <Car kind="ambulance" lights f={f} at={[-37, 0, 4]} yaw={0.3} />}
      {P.ambulance && <FireEngine at={[-34, 0, 0]} yaw={0.2} f={f} />}
      {P.kids && <Crowd3D count={36} area={[12, 6]} height={0.4} position={[-44, 0, 52]} mood="dance" seed="kids" goneAt={undefined} />}
      {P.kids && <Truck at={[-30 + 6 * (1 - on("school", 30)), 0, 56]} yaw={Math.PI / 2} color="#f2b51c" f={f} />}
      {/* labels and boards */}
      {(P.labels ?? []).map((l, i) => t >= e(l.at) ? <Label3D key={i} at={AT[l.anchor ?? "shed"] ?? AT.shed!} offset={camD > 60 ? [2, 6, 2] : [0.6, 1.2, 0.6]} text={l.text} start={K(e(l.at))} color="#ffffff" px={camD > 60 ? 40 : 42} /> : null)}
      {P.board && <Board3D at={P.shot === "satellite" ? [-100, 0, 130] : P.shot === "rule" ? [5, 0, 2] : P.shot === "fields" || P.shot === "grow" ? [8, 0, 18] : [9, 0, 8]} k={on(P.board.at, 12)} w={P.shot === "satellite" ? 40 : P.shot === "fields" || P.shot === "grow" ? 8 : 5} yaw={P.shot === "satellite" ? 0 : -0.5} />}
      {P.board && on(P.board.at, 12) > 0.3 && <Label3D at={P.shot === "satellite" ? [-100, 14, 131] : P.shot === "rule" ? [5, 2.2, 2.1] : P.shot === "fields" || P.shot === "grow" ? [8, 2.2, 18.1] : [9, 2.2, 8.1]} offset={[0, 0.1, 0.1]} text={P.board.text.replace(/\{(\w+)\}/g, () => year || fig("pop"))} start={K(e(P.board.at))} color="#ffffff" px={40} align="left" />}
      {ms && msK > 0 && <>
        <Line3D pts={msPts} to={msK} color={AMBER} w={camD > 60 ? 1.2 : 0.4} />
        {msK > 0.8 && <Label3D at={pathPoint(msPts, 0.5)} offset={[0, camD > 60 ? 4 : 1, 0]} text={`${fig(ms.fig)} FT`} start={K(e(ms.at) + 18)} color={AMBER} px={46} />}
      </>}
      {(P.ringAt || P.hitRing) && <RingsTo k={on(P.ringAt, 30)} hit={on(P.hitRing, 14)} />}
      {P.zoning && <Zoning k={on(P.zoning, 30)} grow={on("grew", 30)} />}
      {P.bars && <Bars3D small={on(P.bars.at, 20)} big={on(P.bars.bigAt, 50)} />}
      {P.spark && t >= e(P.spark) && t < e(P.spark) + 40 && <mesh position={[0.2, 3.2 - 1.6 * clamp01((t - e(P.spark)) / 20), -3.2]} material={glow("#ffd25a", Math.max(0, 1 - (t - e(P.spark) - 20) / 20))}><sphereGeometry args={[0.08, 8, 6]} /></mesh>}
      {(P.sootAt || P.dripAt) && Array.from({ length: 60 }, (_, i) => {
        const isDrip = i % 4 === 0;
        const st = e(isDrip ? P.dripAt ?? P.sootAt : P.sootAt);
        if (t < st) return null;
        const k = ((t - st) * 0.02 + i / 60) % 1;
        const x = (Math.sin(i * 7.1) * 1.3), z = -3.2 + Math.cos(i * 3.3) * 1.2;
        return <mesh key={`so${i}`} position={[x, 3.8 - 2.4 * k, z]} rotation={[k * 6, i, 0]}><boxGeometry args={isDrip ? [0.08, 0.16, 0.08] : [0.1, 0.02, 0.1]} /><meshStandardMaterial color={isDrip ? "#120d08" : "#1c1c1c"} roughness={0.9} /></mesh>;
      })}
      {P.heatAt && t >= e(P.heatAt) && Array.from({ length: 12 }, (_, i) => { const k = ((t - e(P.heatAt)) * 0.03 + i / 12) % 1; return <mesh key={`hw${i}`} position={[(i % 4 - 1.5) * 0.8, 3.6 - 2 * k, -3.2 + (Math.floor(i / 4) - 1) * 0.7]} rotation={[Math.PI / 2, 0, 0]} material={glow("#ff9a3a", 0.5 * (1 - k))}><torusGeometry args={[0.35, 0.03, 6, 20]} /></mesh>; })}
      {P.airAt && t >= e(P.airAt) && Array.from({ length: 6 }, (_, i) => { const k = ((t - e(P.airAt)) * 0.025 + i / 6) % 1; return <mesh key={`air${i}`} position={[9 - 6 * k, 0.6 + (i % 3) * 0.4, -6 + (i % 2) * 2]} rotation={[0, 0, Math.PI / 2]} material={glow("#7fd1ff", 0.8 * (1 - k * 0.6))}><coneGeometry args={[0.22, 0.7, 10]} /></mesh>; })}
      {P.ghostSprinklers && t >= e(P.ghostSprinklers) && Array.from({ length: 8 }, (_, i) => <mesh key={`gs${i}`} position={[(i % 2 ? 1.2 : -1.2), 3.55, -6 + Math.floor(i / 2) * 3]} material={glow(t >= e(P.crossAt) ? RED : "#7fd1ff", 0.8)}><torusGeometry args={[0.18, 0.03, 6, 16]} /></mesh>)}
      {P.stationBoard && <Board3D at={[-17, 0, 70]} k={on(P.stationBoard, 10)} w={3.6} color="#f2f0ea" yaw={-0.6} />}
      {P.stationBoard && <FireEngine at={[-22, 0, 70.5]} yaw={0} f={f} lights={false} />}
      {P.crossShed && on(P.crossShed) > 0.1 && <Cross3D at={[0, 7.5, -1]} k={on(P.crossShed, 10)} />}
      {P.hoseAt && <>
        <FireEngine at={[60.5, 0, 124]} yaw={0} f={f} />
        <mesh position={[HOSE[0]![0] + 1.5, 0.45, HOSE[0]![2] + 1]} material={glow(AMBER, 0.9)}><cylinderGeometry args={[0.35, 0.35, 0.9, 12]} /></mesh>
        <Line3D pts={HOSE} to={laid * hoseK} color="#f2d27a" w={1.0} />
        {gapK > 0 && <Line3D pts={HOSE} from={laid} to={laid + (1 - laid) * gapK} color={RED} w={1.0} dashed />}
      </>}
      {P.clearRing && on(P.clearRing.at, 30) > 0.9 && <Label3D at={[3, 0.4, -3.2]} offset={[0.5, 0.8, 0.5]} text={`${fig(P.clearRing.fig)} FT CLEAR`} start={K(e(P.clearRing.at) + 24)} color="#7fd1ff" px={44} />}
      {P.memorial && <Board3D at={[-2, 0, 6]} k={on("responders", 12)} w={5} color="#2a2a2a" />}
      {P.letter !== undefined && <Board3D at={[-5.5, 0, 9.5]} k={on("insurer", 12)} w={3} color="#efe6cf" yaw={-0.4} />}
      <Smoke frame={f} at={[0, 0, 0]} height={0} width={0} count={0} />
      {void dist}
    </DisasterStage>
  );
};

/** the rings from the plant out to the apartments, the nursing home and the school (hook-near), or the one tightening ring (r-town) */
const RingsTo: React.FC<{ k: number; hit: number }> = ({ k, hit }) => {
  if (k <= 0.01 && hit <= 0.01) return null;
  const targets = ["apts", "nursing", "school"].map((n) => AT[n]!);
  return (
    <group>
      {targets.map((tg, i) => <Line3D key={i} pts={[[0, 0, -2], [tg[0], 0, tg[2]]]} to={k} color={AMBER} w={0.9} />)}
      {hit > 0.01 && <mesh position={[0, 0.3, -2]} rotation={[-Math.PI / 2, 0, 0]} material={glow(RED, 0.85)}><ringGeometry args={[66 - 6 * hit, 68 - 6 * hit, 96]} /></mesh>}
      {k > 0.01 && <mesh position={[0, 0.25, -2]} rotation={[-Math.PI / 2, 0, 0]} material={glow(RED, 0.25 * k + 0.4 * hit)}><circleGeometry args={[66 - 6 * hit, 96]} /></mesh>}
    </group>
  );
};

/** the town's zoning map drawn over the blocks; the plant's plot left unmarked */
const Zoning: React.FC<{ k: number; grow: number }> = ({ k }) => {
  if (k <= 0.01) return null;
  const tiles: React.ReactNode[] = [];
  for (let x = -110; x < 70; x += 20) for (let z = -30; z < 170; z += 20) {
    const cx = x + 10, cz = z + 10;
    if (Math.abs(cx) < 20 && Math.abs(cz) < 20) continue;
    if (z < 20 && x > -30 && x < 30) continue;
    const order = (Math.hypot(cx, cz) / 200);
    const kk = clamp01(k * 1.6 - order);
    if (kk <= 0) continue;
    tiles.push(<mesh key={`${x}${z}`} position={[cx, 0.4, cz]} rotation={[-Math.PI / 2, 0, 0]} material={glow(z > 60 ? "#ffd27a" : "#7fd1ff", 0.22 * kk)}><planeGeometry args={[18.5, 18.5]} /></mesh>);
  }
  return <group>{tiles}<mesh position={[0, 0.45, 1]} rotation={[-Math.PI / 2, 0, 0]} material={glow(RED, 0.5 * k)}><ringGeometry args={[19, 20.5, 4, 1, Math.PI / 4]} /></mesh></group>;
};

/** the coverage bar and the losses bar beside the plant (w-cover) */
const Bars3D: React.FC<{ small: number; big: number }> = ({ small, big }) => (
  <group position={[22, 0, -8]}>
    <mesh position={[0, 0.25 * small, 0]} material={glow(AMBER, 0.9)}><boxGeometry args={[2.4, 0.5 * small + 0.001, 2.4]} /></mesh>
    <mesh position={[4, 14 * big, 0]} material={glow(RED, 0.85)}><boxGeometry args={[2.4, 28 * big + 0.001, 2.4]} /></mesh>
  </group>
);

/** a red cross floating over a thing */
const Cross3D: React.FC<{ at: V3; k: number }> = ({ at, k }) => (
  <group position={at} scale={[k, k, k]}>
    {[1, -1].map((s) => <mesh key={s} rotation={[0, 0, s * Math.PI / 4]} material={glow(RED, 0.95)}><boxGeometry args={[4, 0.6, 0.3]} /></mesh>)}
  </group>
);

/** the memorial board's figures over the frame (b-toll) */
const Memorial: React.FC<{ t: number; at: number; help: number; dead: string; resp: string; pct: string; pctAt: number }> = ({ t, at, help, dead, resp, pct, pctAt }) => {
  const k = Math.min(1, (t - at + 4) / 10);
  const c = smooth((t - help + 10) / 16);
  return (
    <div style={{ position: "absolute", left: 1160, top: 170, opacity: k, background: "rgba(12,18,14,0.9)", border: `3px solid ${AMBER}`, borderRadius: 8, padding: "16px 28px", minWidth: 560 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: "rgba(244,241,230,0.8)" }}>WEST · IN MEMORY</div>
      <div style={{ display: "flex", gap: 40, marginTop: 6 }}>
        <div><div style={{ fontFamily: "Anton, Poppins, sans-serif", fontSize: 96, color: "#f4f1e6", lineHeight: 1.05 }}>{countText(dead, c)}</div><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#f4f1e6" }}>DIED</div></div>
        <div><div style={{ fontFamily: "Anton, Poppins, sans-serif", fontSize: 96, color: AMBER, lineHeight: 1.05 }}>{countText(resp, c)}</div><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: AMBER }}>RESPONDERS</div></div>
      </div>
      {t >= pctAt - 6 && <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: RED, marginTop: 8 }}>{pct} OF THE DEAD</div>}
    </div>
  );
};

/** the two money figures beside the bars (w-cover) */
const Bars: React.FC<{ t: number; at: number; bigAt: number; small: string; big: string }> = ({ t, at, bigAt, small, big }) => (
  <>
    {t >= at && <Readout x={150} y={180} label="LIABILITY COVER" k={cue(t, at, 8)} value={small} color={AMBER} />}
    {t >= bigAt && <Readout x={150} y={400} label="INSURANCE-RELATED LOSSES" k={cue(t, bigAt, 8)} value={countText(big, smooth((t - bigAt) / 20))} color={RED} />}
  </>
);

export default Town;
