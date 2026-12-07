// Every 3D beat of the Carmont video: one world (world.tsx), the params pick the camera (`shot`), the weather, the
// train's state (`train`: run, south, stop, local, return, approach, slow, crash, after, none), the washout (`wash`)
// and what happens on which word (hitAt, signalAt, bundAt, flowAt, ghostAt…). Figures come only from params.fig; the
// instruments are the disaster kit's (SpeedDial, WaterLevel, MissionClock) over the frame.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, glow, Label3D, Rescuers, type CamKey, type V3 } from "../../three/index";
import { DisasterLookProvider, MissionClock, SpeedDial, WaterLevel } from "../../disaster/index";
import { Alive, ClockCtx } from "../../flat/life";
import { AMBER, ChapterCard, Chip, ChipColumn, figOf, kitClock, MONO, MonoCaption, moments, num, Overlay, Readout, RECIPE, RED, StampHtml } from "./ui";
import {
  Board3D, BOTTOM, groundY, BRIDGE_X, Bridge, Bund, bundPt, Catchpits, CATCHPITS, Clouds, crashPoses, Cross3D, Crossover, Debris, Drain, Flow, Ghost, Ground,
  HST, LocalTrain, onRails, RainFx, Rails, Ring3D, S_END, Scenery, Signal, SignalBox, smooth, steepPt, TOP, type Pose,
} from "./world";

type Lab = { at: string; text: string; anchor?: string };
type ChipP = { at: string; text: string; red?: boolean };
type Params = {
  shot?: string; train?: string; weather?: string; wash?: number | "go"; chapter?: string; caption?: string;
  hitAt?: string | number; slow?: boolean; silent?: boolean; boomAt?: string; ringBridge?: string; fireAt?: string;
  signalAt?: string; backAt?: string; pointsAt?: string; flow?: string; flowAt?: string; washAt?: string; sunAt?: string; rainAt?: string;
  drawAt?: string; lidAt?: string; ghostAt?: string; splitAt?: string; bundAt?: string; bundGlow?: string; crossAt?: string; flashAt?: string; greyAt?: string;
  glowAt?: string; ring?: string; trace?: string; pickAt?: string;
  labels?: Lab[]; chips?: ChipP[]; board?: { at: string; text: string };
  speed?: { at: string; fig: string; climb?: boolean }; gauge?: { at: string; fig: string; hold?: boolean };
  clock?: { at: string; from: number; rate?: number; tag?: string };
  readout?: { at: string; fig: string; label: string };
  transcript?: { at: string; text: string };
};

type Shot = { a: V3; la: V3; b: V3; lb?: V3; fov?: number; track?: number };
// `track`: the shot rides with that vehicle (0 = the leading power car): positions are offsets from it, and are mirrored when the train runs south
const SHOTS: Record<string, Shot> = {
  hook: { a: [9, 1.5, 3.0], la: [-12, 1.0, -0.5], b: [7.5, 1.4, 2.8], lb: [-3, 0.7, -0.4], fov: 24 },
  nose: { a: [4.4, 1.15, 2.7], la: [0.3, 0.65, 0], b: [3.1, 0.95, 2.2], lb: [0.6, 0.6, 0], fov: 42, track: 0 },
  side: { a: [-3, 2.4, 7.5], la: [1.5, 0.8, 0], b: [1.5, 2.8, 8.5], lb: [2.5, 0.8, 0], fov: 40, track: 0 },
  trench: { a: [5.5, 7.5, 2.4], la: [-2.2, 3.3, -7.5], b: [3.6, 6.2, -1.2], lb: [-2.2, 3.6, -8], fov: 44 },
  fieldwide: { a: [20, 26, 14], la: [-10, 4, -18], b: [13, 23, 9], lb: [-8, 4, -19], fov: 46 },
  flyalong: { a: [-40, 3.5, 5.5], la: [-20, 1.2, -2], b: [30, 6, 10], lb: [50, 0, 0], fov: 48 },
  chase: { a: [-5.5, 2.3, 4.6], la: [4, 0.6, 0], b: [-6.5, 2.0, 5.4], lb: [4, 0.6, 0], fov: 44, track: 0 },
  windows: { a: [-1.5, 1.5, 4.2], la: [-4.5, 0.8, 0], b: [-8.5, 1.4, 4.0], lb: [-11.5, 0.8, 0], fov: 44, track: 0 },
  stopwide: { a: [-46, 4.2, 12], la: [-62, 1.2, 0], b: [-50, 3.6, 10.5], lb: [-64, 1.4, 0], fov: 40 },
  stoplift: { a: [-56, 2.5, 7], la: [-66, 1.6, 0], b: [-46, 17, 13], lb: [-36, 7, -20], fov: 46 },
  slopewide: { a: [7, 3.6, 6.5], la: [-6, 4.5, -10], b: [3, 5, 5.5], lb: [-6, 5, -11], fov: 46 },
  along: { a: [-42, 9.8, -8], la: [-30, 7, -13], b: [-9, 10.5, -5.5], lb: [-2, 5, -10], fov: 46 },
  catchpit: { a: [-0.4, 9.5, -9.4], la: [-3.2, 7.2, -12.9], b: [-1.3, 8.7, -10.6], lb: [-3.2, 7.2, -12.9], fov: 42 },
  ghost: { a: [14, 18, 6], la: [-6, 4, -12], b: [10, 15, 2.5], lb: [-5, 4, -12], fov: 46 },
  bund: { a: [10, 16, -6], la: [-7, 7, -30], b: [6, 13, -10], lb: [-6, 7, -27], fov: 46 },
  bundflow: { a: [-24, 12, -22], la: [-6, 7, -26], b: [-17, 10, -18], lb: [-5, 7, -20], fov: 46 },
  scour: { a: [1.4, 6.6, -5.8], la: [-2.3, 5.0, -8.6], b: [0.6, 6.0, -6.8], lb: [-2.3, 5.0, -8.6], fov: 40 },
  visit: { a: [3.5, 9.6, -17], la: [-3, 7.2, -12.4], b: [2.2, 9.0, -18.5], lb: [-3, 7.0, -12.2], fov: 44 },
  stormwide: { a: [20, 10, 18], la: [-8, 4, -14], b: [15, 8.5, 15], lb: [-8, 4, -14], fov: 48 },
  gauge: { a: [-13, 9.6, -19], la: [-5, 7.8, -25], b: [-11, 9.0, -20.5], lb: [-5, 7.8, -25], fov: 44 },
  stormslope: { a: [8, 5, 6], la: [-4, 4, -9], b: [11, 8, 11], lb: [-4, 3, -8], fov: 46 },
  crossover: { a: [-73, 2.6, 6.5], la: [-78, 0.3, 1], b: [-74.5, 1.7, 4.2], lb: [-78, 0.2, 1], fov: 40 },
  gully: { a: [2.5, 11.5, -17.5], la: [-4.2, 7.2, -15], b: [1.2, 10, -12.5], lb: [-3.5, 6.2, -12], fov: 44 },
  debris: { a: [5, 1.7, 3.4], la: [-0.6, 0.7, -2.2], b: [3.6, 1.0, 2.4], lb: [0, 0.3, -0.6], fov: 42 },
  lasttrain: { a: [8, 3.6, 7.5], la: [-6, 1.2, -2.5], b: [6, 3.2, 6.5], lb: [5, 1.2, -2.5], fov: 44 },
  sunwide: { a: [-18, 6, 9], la: [2, 2, -4], b: [-14, 5, 8], lb: [3, 1.5, -3], fov: 46 },
  raillevel: { a: [6.2, 0.55, 0.15], la: [0, 0.32, -0.3], b: [3.8, 0.42, 0.1], lb: [0, 0.3, -0.3], fov: 40 },
  approach: { a: [-8.5, 1.9, 3.5], la: [8, 0.6, -0.4], b: [-5, 1.1, 2.5], lb: [8, 0.4, -0.4], fov: 44, track: 0 },
  wheels: { a: [2.4, 0.42, 1.5], la: [1.0, 0.18, -0.1], b: [3.0, 0.5, 1.7], lb: [1.4, 0.2, -0.2], fov: 44, track: 0 },
  chaseoff: { a: [-6.5, 3.2, 7], la: [3, 0.4, -0.5], b: [-5, 3.6, 8.5], lb: [4, 0.3, -0.5], fov: 46, track: 0 },
  bridge: { a: [57, 2.6, 9], la: [44.5, -0.4, -1.6], b: [58, 3.4, 10.5], lb: [45, -1.4, -2], fov: 40 },
  farwide: { a: [104, 27, 62], la: [36, -3, 0], b: [99, 25, 58], lb: [36, -3, 0], fov: 40 },
  after: { a: [60, -3.6, -19], la: [44, -3, -1], b: [57, -3.2, -17], lb: [44, -3.2, -1], fov: 44 },
  fire: { a: [57.5, -2.4, -11], la: [49, -4, -4], b: [55.5, -2.1, -9.5], lb: [49, -4, -4], fov: 42 },
  coach: { a: [4.5, 1.8, 3.6], la: [0.5, 0.2, 0], b: [-3.5, 2.3, 4.2], lb: [-1.5, 0.2, 0], fov: 42, track: 3 },
};

const STORM = { top: "#3a434d", bottom: "#7d8790", fog: "#6f7a84", sun: [-40, 60, 30] as V3, sunI: 0.55, amb: 0.75, sky: 1 };
const GREY = { top: "#56616c", bottom: "#a3adb5", fog: "#8e99a2", sun: [-40, 70, 40] as V3, sunI: 0.9, amb: 0.7, sky: 0.6 };
const SUN = { top: "#2f6db3", bottom: "#cfe2f0", fog: "#b9cddc", sun: [60, 80, 50] as V3, sunI: 1.9, amb: 0.55, sky: 0 };
const mixC = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((x, i) => Math.round(x + (pb[i]! - x) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join("")}`;
};

const Line: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const K = kitClock(p, useCurrentFrame());
  const t = m.t;
  const P = p.beat.params as Params;
  const ev = moments(p, m.at, m.end);
  const e = (name?: string) => (name ? (ev[name] !== undefined ? ev[name]! : m.at(name, 1e9)) : 1e9);
  const on = (name?: string, len = 12) => (name ? cue(t, e(name), len) : 0);
  const fig = (n?: string) => figOf(p, n);
  const end = Math.max(m.end, 30);
  const u = Math.min(1, t / end);
  const f = K(t);
  const S = SHOTS[P.shot ?? "fieldwide"] ?? SHOTS.fieldwide!;

  // ---------------------------------------------------------------- weather
  const w = P.weather ?? "grey";
  const clearK = w === "clearing" ? on(P.sunAt, 40) : 0;
  const base = w === "storm" ? STORM : w === "sun" ? SUN : GREY;
  const sky = w === "clearing"
    ? { top: mixC(STORM.top, SUN.top, clearK), bottom: mixC(STORM.bottom, SUN.bottom, clearK), fog: mixC(STORM.fog, SUN.fog, clearK), sun: SUN.sun, sunI: 0.55 + 1.35 * clearK, amb: 0.75 - 0.2 * clearK, sky: 1 - clearK }
    : base;
  const rainK = w === "storm" ? 1 : w === "clearing" ? 1 - on(P.sunAt, 16) : P.rainAt ? on(P.rainAt, 20) : 0;
  const wet = w === "storm" || w === "clearing" ? 1 : 0.3;

  // ---------------------------------------------------------------- the train
  const mode = P.train ?? "none";
  let poses: Pose[] | null = null;
  let travelled = 0, burst = -1, fire = 0, smoke = 0, south = false, local: number | null = null;
  const hitF = typeof P.hitAt === "number" ? P.hitAt : e(P.hitAt);
  if (mode === "run") { const x = -44 + 26 * u; poses = onRails(x); travelled = x; }
  if (mode === "slow") { const x = -34 + 10 * u; poses = onRails(x); travelled = x; }
  if (mode === "return") { const x = -92 + 30 * u * u; poses = onRails(x); travelled = x; }
  if (mode === "south") { south = true; const x = 24 - 30 * u; poses = onRails(x, true); travelled = -x; }
  if (mode === "stop") { south = true; const x = P.signalAt ? -40 - 26 * smooth(Math.min(1, t / Math.max(1, e(P.signalAt) + 30))) : -66; poses = onRails(x, true); travelled = -x; }
  if (mode === "local") local = -34 + 64 * u;
  if (mode === "approach") { const s = -46 + 43 * u; poses = crashPoses(s); travelled = s; }
  if (mode === "crash") {
    const v = P.slow ? 0.05 : P.shot === "hook" ? 0.055 : 0.22;
    let s = Math.min(S_END, v * (t - hitF));
    if (P.boomAt) {   // the bridge beat: the strike lands on its word, the coaches scatter on theirs
      const sF = e(P.boomAt), scF = e("scattered") < 1e8 ? e("scattered") : sF + 40;
      s = t < sF ? 38 + 12 * (t / Math.max(1, sF)) : 50 + (S_END - 50) * smooth((t - sF) / Math.max(20, scF - sF + 20));
    }
    poses = crashPoses(s); travelled = s;
    burst = s >= 0 ? (t - hitF) * (P.slow ? 0.6 : 1) : -1;
  }
  if (mode === "after") { poses = crashPoses(S_END); smoke = 1; fire = P.fireAt ? on(P.fireAt, 20) : 0.35; }

  // ---------------------------------------------------------------- the camera
  const lead = poses ? poses[S.track ?? 0] ?? poses[0]! : null;
  const sx = south ? -1 : 1;
  const rel = (v: V3): V3 => (S.track !== undefined && lead ? [lead.x + sx * v[0], lead.y + v[1], lead.z + v[2]] : v);
  const lb = S.lb ?? S.la;
  const cams = ((p.beat.params as { camera?: { sec?: number; at?: string; size?: string }[] }).camera ?? []);
  const FOVK: Record<string, number> = { wide: 1, medium: 0.84, close: 0.7, extreme: 0.55 };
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
  // the train is posed for the current frame; tracked shots follow it frame by frame
  const keys: CamKey[] = [];
  const n = 12;
  for (let i = 0; i <= n; i++) {
    const fr = (i / n) * (end + 10);
    const v = smooth(fr / (end + 10));
    const pos = rel([S.a[0] + (S.b[0] - S.a[0]) * v, S.a[1] + (S.b[1] - S.a[1]) * v, S.a[2] + (S.b[2] - S.a[2]) * v]);
    const look = rel([S.la[0] + (lb[0] - S.la[0]) * v, S.la[1] + (lb[1] - S.la[1]) * v, S.la[2] + (lb[2] - S.la[2]) * v]);
    keys.push({ f: fr, pos, look, fov: fovAt(fr), ease: (x: number) => x });
  }
  // tracked shots: pin the keys to the current pose (the keys above already hold it; keep them flat in time)
  const camKeys = S.track !== undefined ? keys.map((k) => ({ ...k })) : keys;
  const shake = mode === "crash" && burst >= 0 && burst < 40 ? (1 - burst / 40) * 0.12 : 0;
  const finalKeys = shake > 0 ? camKeys.map((k) => ({ ...k, pos: [k.pos[0] + Math.sin(t * 3.1) * shake, k.pos[1] + Math.cos(t * 2.7) * shake * 0.7, k.pos[2]] as V3 })) : camKeys;
  const lookNow = finalKeys[Math.min(n, Math.round(u * n))]!.look;

  // ---------------------------------------------------------------- the washout
  const washK = P.wash === "go" ? (P.washAt ? cue(t, e(P.washAt), Math.max(30, end - e(P.washAt) - 10), (x) => x) : 1) : (P.wash ?? 0);
  const debrisW = P.wash === "go" ? Math.max(0, washK * 1.1 - 0.1) : (P.wash ?? 0) >= 0.5 ? 1 : 0;
  const flowK = P.flow ? (P.flowAt ? on(P.flowAt, 30) : 1) : 0;
  const bundK = P.bundAt ? on(P.bundAt, 24) : P.shot === "ghost" && !P.crossAt ? 0 : (P.shot && ["fieldwide", "bund", "bundflow", "gully", "trench", "stormwide", "gauge", "ghost"].includes(P.shot) ? 1 : 0);
  const showBund = P.shot === "ghost" ? (P.crossAt ? 1 : 0) : bundK;

  // ---------------------------------------------------------------- overlays
  const sp = P.speed;
  const spK = sp ? on(sp.at, 10) : 0;
  const spV = sp ? num(fig(sp.fig)) * (sp.climb ? 0.35 + 0.65 * smooth((t - e(sp.at)) / 50) : Math.min(1, 0.9 + 0.1 * smooth((t - e(sp.at) + 10) / 14))) : 0;
  const ga = P.gauge;
  const gaK = ga ? on(ga.at, 10) : 0;
  const gaV = ga ? num(fig(ga.fig)) * (ga.hold ? 1 : smooth((t - e(ga.at)) / 60)) : 0;
  const ck = P.clock;
  const ckK = ck ? on(ck.at, 8) : 0;
  const ckS = ck ? ck.from + Math.max(0, t - e(ck.at)) / 30 * (ck.rate ?? 1) : 0;
  const rd = P.readout;
  const silentDim = P.silent && mode === "after" ? 0 : 0;
  const boom = P.boomAt ? t - e(P.boomAt) : -1;
  const flash = (boom >= 0 && boom < 8 ? 0.45 * (1 - boom / 8) : 0) + (P.flashAt && t >= e(P.flashAt) && t < e(P.flashAt) + 8 ? 0.8 * (1 - (t - e(P.flashAt)) / 8) : 0);
  const instruments = sp || ga || ck;
  const chipX = instruments ? 150 : 1180;
  const chipY = P.caption ? 250 : P.chapter ? 200 : 150;

  return (
    <DisasterStage look="storm" floor={false} dof={0} shadowBox={80} light={w === "storm" ? 0.7 : 1} keyFrom={sky.sun}
      backdrop={{ top: sky.top, bottom: sky.bottom }} fog={{ color: sky.fog, near: w === "sun" ? 90 : 45, far: w === "sun" ? 260 : 170 }} vignette={0.45} bloom={0.35}
      overlay={
        <DisasterLookProvider value={RECIPE}>
          <Overlay text={P.slow ? "3D reconstruction · slow motion" : undefined}>
            {P.caption === "date" && <MonoCaption t={t} at={-60} text={`CARMONT · ABERDEENSHIRE · 12 AUGUST ${fig("year")}`} top={104} size={34} />}
            {P.caption === "date" && <MonoCaption t={t} at={e("drain") - 4} text={`TRAIN 1T08 · ABERDEEN → GLASGOW · 09:37`} top={166} size={30} color={"#e8f4ff"} />}
            {P.chapter && <ChapterCard t={t} text={P.chapter} top={P.caption ? 230 : 100} />}
            {P.chips && <ChipColumn t={t} chips={P.chips.map((c, i) => ({ at: e(c.at) + (P.pickAt ? i * 6 : 0), text: c.text, red: c.red }))} x={chipX} y={chipY} />}
            {P.pickAt && t >= e(P.pickAt) && <div style={{ position: "absolute", left: chipX - 20, top: chipY + 4 * 84 - 6, width: 640, height: 72, border: `4px solid ${RED}`, borderRadius: 8, opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 0.2)) }} />}
            {rd && <Readout x={1240} y={150} label={rd.label} k={on(rd.at, 8)} value={countText(fig(rd.fig), on(rd.at, 8))} color={RED} />}
            {P.transcript && <Transcript t={t} at={e("signaller")} word={e(P.transcript.at)} />}
            {P.backAt && t >= e(P.backAt) && <Chip t={t} at={e(P.backAt)} text={P.shot === "crossover" ? "← BACK NORTH" : "TURN BACK →"} x={1380} y={P.clock ? 520 : 150} />}
            {P.greyAt && <Polaroid t={t} at={e(P.flashAt)} grey={on(P.greyAt, 14)} />}
            {P.crossAt && P.shot === "bund" && t >= e(P.crossAt) && <StampHtml t={t} at={e(P.crossAt)} text="NOT ON THE DRAWING" x={1120} y={170} size={58} />}
            {P.ring === "trench" && t >= e("drain") && <Chip t={t} at={e("drain")} text="DRAIN · GRAVEL WASHED OUT" x={1100} y={150} red />}
            {instruments && (
              <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><ClockCtx.Provider value={{ t, fps: 30 }}>
                {sp && spK > 0 && <Alive x={1520} y={390} hit={e(sp.at)} idle={0.2}><g opacity={Math.min(1, spK * 2)}><SpeedDial x={1240} y={110} size={560} value={spV} max={125} unit="mph" label="speed" ticks={5} /></g></Alive>}
                {ga && gaK > 0 && <Alive x={1640} y={400} hit={e(ga.at)} idle={0.2}><g opacity={Math.min(1, gaK * 2)}><WaterLevel x={1520} y={180} size={430} value={gaV} max={60} unit="" label="rain gauge" t={t} /><text x={1520} y={660} fontFamily={MONO} fontWeight={700} fontSize={34} fill="#f2f4f5">MM OF RAIN</text></g></Alive>}
                {ck && ckK > 0 && <Alive x={ga || sp ? 1210 : 1650} y={ga || sp ? 220 : 250} hit={e(ck.at)} idle={0.2}><g opacity={Math.min(1, ckK * 2)}><MissionClock x={ga || sp ? 1000 : 1440} y={ga || sp ? 160 : 190} size={420} seconds={ckS} label="local time" t={t} />{ck.tag === "speed" && <text x={ga || sp ? 1000 : 1440} y={(ga || sp ? 160 : 190) + 176} fontFamily={MONO} fontWeight={700} fontSize={34} fill={AMBER}>{`TIME SPED UP`}</text>}</g></Alive>}
              </ClockCtx.Provider></svg>
            )}
            {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,244,228,${flash})` }} />}
            {silentDim > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${silentDim})` }} />}
            <SourceLine p={p} y={980} />
          </Overlay>
        </DisasterLookProvider>
      }>
      <Camera3D keys={finalKeys} frame={t} drift={0.02} />
      <Focus at={lookNow} range={40} />
      <directionalLight position={sky.sun} intensity={sky.sunI * 0.85} color={w === "sun" ? "#fff1d6" : "#e6edf4"} castShadow />
      <ambientLight intensity={sky.amb * 0.6} color={w === "sun" ? "#cfe0f2" : "#c9d3dc"} />
      <hemisphereLight args={[w === "sun" ? "#bcd8f2" : "#9aa6b2", "#3d4a33", 0.3]} />
      <Ground wet={wet} />
      <Rails />
      <Scenery sun={w === "sun" ? 1 : clearK} />
      <Clouds storm={sky.sky} f={f} />
      <Drain wash={P.wash === "go" ? washK : (P.wash ?? 0) >= 0.5 ? 1 : 0} scour={P.shot === "scour" || P.shot === "visit" ? 1 : 0} glowK={Math.max(on(P.glowAt, 16), P.ring === "trench" ? on("drain", 12) : 0)} />
      <Catchpits lid={on(P.lidAt, 18)} />
      <Bund k={showBund} glowK={on(P.bundGlow, 14)} />
      {P.flow && <Flow f={f} mode={P.flow === "funnel" ? "funnel" : "spread"} k={flowK} torrent={P.flow === "funnel" ? flowK : 0} />}
      {P.flow === "start" && <Flow f={f} mode="funnel" k={flowK * 0.6} torrent={0} />}
      <Debris w={debrisW} burst={burst} />
      <Bridge f={f} hit={mode === "crash" || mode === "after" ? (poses && poses[0]!.x > BRIDGE_X - 4.8 ? 30 : 0) : 0} />
      <SignalBox />
      <Signal x={-70} red={mode === "stop" ? (P.signalAt ? on(P.signalAt, 6) : 1) : 0} />
      <Crossover x={-78} secured={on(P.pointsAt, 12)} />
      <Board3D at={[-6, 0, 4.4]} k={P.board && P.shot !== "slopewide" && P.shot !== "sunwide" ? on(P.board.at, 12) : 0} />
      <Board3D at={[-14, groundY0(-14, -15.5), -15.5]} k={P.board && P.shot === "slopewide" ? on(P.board.at, 12) : 0} w={3.4} />
      <Board3D at={[-8, 0, 4.4]} k={P.board && P.shot === "sunwide" ? on(P.board.at, 12) : 0} />
      {P.board && on(P.board.at, 12) > 0.3 && (
        <Label3D at={P.shot === "slopewide" ? [-14, groundY0(-14, -15.5) + 1.6, -15.5] : P.shot === "sunwide" ? [-8, 1.6, 4.5] : [-6, 1.6, 4.5]} offset={[0, 0.1, 0.1]} text={P.board.text} start={K(e(P.board.at))} color="#ffffff" px={40} align="left" />
      )}
      {poses && <HST poses={poses} travelled={travelled} f={f} fire={fire} smoke={smoke} />}
      {local !== null && <LocalTrain x={local} f={f} />}
      {P.shot === "visit" && <Rescuers spots={[[-1.4, groundY0(-1.4, -15.2), -15.2], [-0.2, groundY0(-0.2, -15.6), -15.6]]} height={0.42} lamps={false} enterAt={K(0)} />}
      <Ghost k={P.ghostAt ? on(P.ghostAt, 30) : 0} split={on(P.splitAt, 24)} f={f} />
      <Cross3D at={bundPt(0.35)} k={P.shot !== "bund" ? on(P.crossAt, 10) : 0} />
      <Cross3D at={bundPt(0.12)} k={P.shot === "bund" ? on(P.crossAt, 10) : 0} s={1.8} />
      <Ring3D at={P.ringBridge ? [BRIDGE_X - 4, 0.2, -2.2] : [0, 0, 0]} r={2.2} k={P.ringBridge ? on(P.ringBridge, 14) : 0} />
      <Ring3D at={[0.2, 0.05, -0.4]} r={1.7} k={P.shot === "hook" ? on("gravel", 14) * (1 - on("died", 10)) : 0} />
      {P.trace && on(P.trace) > 0.02 && Array.from({ length: 16 }, (_, i) => i / 16 < on(P.trace, 30) ? <mesh key={i} position={(() => { const q = steepPt(0.4 + 0.6 * i / 16); return [q[0], q[1] + 0.4, q[2]] as V3; })()} material={glow(RED, 0.9)}><sphereGeometry args={[0.16, 8, 6]} /></mesh> : null)}
      {(P.labels ?? []).map((l, i) => t >= e(l.at) ? <Label3D key={i} at={anchor3(l.anchor)} offset={[0.5, 1.2, 0.5]} text={l.text} start={K(e(l.at))} color="#ffffff" px={42} /> : null)}
      <RainFx f={f} k={rainK} at={lookNow} />
      {void CATCHPITS}{void TOP}{void BOTTOM}{void AMBER}{void MONO}
    </DisasterStage>
  );
};

function groundY0(x: number, z: number) { return groundY(x, z); }

function anchor3(name?: string): V3 {
  if (name === "field") return [-20, 8.2, -24];
  if (name === "bridge") return [BRIDGE_X, 1.2, 4.6];
  if (name === "cp") return [CATCHPITS[3]![0], CATCHPITS[3]![1] + 0.6, CATCHPITS[3]![2]];
  return [0, 1, 0];
}

/** the transcript box: the signaller's word to the driver, as text (no real person's voice) */
const Transcript: React.FC<{ t: number; at: number; word: number }> = ({ t, at, word }) => {
  if (t < at - 6) return null;
  const k = Math.min(1, (t - at + 6) / 10);
  const fine = t >= word;
  return (
    <div style={{ position: "absolute", left: 150, top: 160, opacity: k, background: "rgba(20,26,32,0.9)", border: `3px solid ${AMBER}`, borderRadius: 8, padding: "14px 26px", minWidth: 560 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: "rgba(242,244,245,0.7)" }}>SIGNALLER → DRIVER · AS REPORTED</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 54, color: "#ffffff", marginTop: 6 }}>
        THE LINE IS <span style={{ color: AMBER, borderBottom: fine ? `6px solid ${RED}` : "none" }}>{fine ? "'FINE'" : "…"}</span>
      </div>
    </div>
  );
};

/** the landowner's photo (b-photo): a print frame that greys when nobody acts on it */
const Polaroid: React.FC<{ t: number; at: number; grey: number }> = ({ t, at, grey }) => {
  if (t < at) return null;
  const k = Math.min(1, (t - at) / 8);
  return (
    <div style={{ position: "absolute", left: 1300, top: 150, transform: `rotate(${-4 + 2 * k}deg) scale(${0.8 + 0.2 * k})`, opacity: k * (1 - 0.45 * grey), background: "#f4f1ea", padding: "14px 14px 50px", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
      <div style={{ width: 420, height: 280, background: "linear-gradient(160deg,#6f7f68,#4c5a46 55%,#8f8b80 56%,#77746c)", filter: `grayscale(${grey})` }} />
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#222", marginTop: 8 }}>{grey > 0.5 ? "NO ACTION ON RECORD" : "LANDOWNER'S PHOTO"}</div>
    </div>
  );
};

export default Line;
