// The 3D beats (Sky, Pad, Bay, Hall, Twin, Swamp all draw this): params pick the place (`phase`), the camera (`shot`),
// the flight (`fly`: pad, lift, climb, late, break, after, loop) and what happens on which word (swingAt, breakAt,
// failA/failB, pulseAt…). The camera never leaves 400 units of the scene, so the sky beats keep the rocket (or the
// break-up point) at the origin and draw the far ground scaled about it. Figures come only from params.fig.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, glow, Label3D, type CamKey, type V3 } from "../../three/index";
import { AltTape, AMBER, ChapterCard, Chip, ChipColumn, figOf, kitClock, MissionClock, MonoCaption, moments, num, Overlay, PHOS, Readout, RED } from "./ui";
import { A5, Ariane4, Ariane5, BAY_Y, Bay, BOX, FallingDebris, Fireball, Ground, Hall, PAD_Y, PadWorld, smooth, Swamp } from "./world";

type Lab = { at: string; text?: string; sub?: string; anchor?: string };
type ChipP = { at: string; text: string; red?: boolean };
type Params = {
  phase?: string; shot?: string; fly?: string; mode?: string; chapter?: string; caption?: string;
  labels?: Lab[]; chips?: ChipP[]; readout?: { at: string; fig: string; label: string; color?: string };
  clock?: { at: string; from?: number; rate?: number; fig?: string; hold?: boolean; tag?: string };
  alt?: { at: string; fig: string; hold?: boolean };
  // flight
  swingAt?: string; breakAt?: string; boomAt?: string; igniteAt?: string; liftAt?: string; wiggleAt?: string; mainAt?: string; strainAt?: string;
  streaksAt?: string; planAt?: string; offAt?: string; pickAt?: string; areaAt?: string; goldAt?: string; lamps?: string;
  // pad
  ghostAt?: string; equatorAt?: string; spinAt?: string; glassAt?: string; satsAt?: string; windAt?: string; ringAt?: string; amber?: boolean;
  parts?: { at: string; part: string; text: string }[]; cloudAt?: string; holdAt?: string; clearAt?: string; resumeAt?: string; flightAt?: string;
  // bay
  pulseAt?: string; codeAt?: string; tickAt?: string; openAt?: string; obcAt?: string; sriAt?: string; gyroAt?: string; accelAt?: string; arrowsAt?: string;
  standbyAt?: string; amberAt?: string; bhAt?: string; failA?: string; failB?: string; offA?: string; offB?: string; errAt?: string; deadA?: boolean; deadB?: boolean;
  blackout?: boolean; inflight?: boolean; switchAt?: string; silent?: boolean;
  // hall / twin / swamp
  moveAt?: string; settled?: boolean; pairRings?: boolean; stampAt?: string; alignAt?: string; compassAt?: string; alignOn?: boolean;
  raceFrom?: number; raceTo?: number; teamAt?: string; foundAt?: string; chipAt?: string; plugAt?: string; readAt?: string;
};

type Shot = { a: V3; la: V3; b: V3; lb?: V3; fov?: number; c?: V3; lc?: V3; track?: boolean };
// sky shots are relative to the anchor (the rocket's base, or the break-up point); the rest are in the place's own units
const SHOTS: Record<string, Shot> = {
  // sky (anchor-relative, metres)
  hook: { a: [44, 46, 66], la: [0, 18, 0], b: [60, 50, 92], lb: [0, 16, 0], fov: 40, track: true },
  aftercloud: { a: [-190, -40, 230], la: [0, -90, 0], b: [-150, -30, 250], lb: [10, -100, 0], fov: 48 },
  fall: { a: [160, 120, 260], la: [20, -230, 40], b: [190, 110, 230], lb: [30, -240, 50], fov: 46 },
  nozzles: { a: [17, -3, 21], la: [0, -2, 0], b: [20, -2, 16], lb: [0, -2, 0], fov: 42, track: true },
  lift: { a: [95, 30, 110], la: [0, 26, 0], b: [100, 34, 104], fov: 42 },
  climb: { a: [85, 30, 100], la: [0, 24, 0], b: [100, 36, 80], lb: [0, 26, 0], fov: 42, track: true },
  side: { a: [0, 30, 100], la: [0, 22, 0], b: [-14, 30, 94], lb: [0, 22, 0], fov: 42, track: true },
  joint: { a: [22, 10, 30], la: [3, 10, 0], b: [36, 18, 52], lb: [2, 16, 0], fov: 42, track: true },
  farbelow: { a: [180, -260, 250], la: [0, 0, 0], b: [170, -255, 240], lb: [0, 5, 0], fov: 32 },
  // pad (metres, the rocket's base at PAD_Y)
  padwide: { a: [95, 20, 130], la: [0, 30, 0], b: [84, 18, 118], lb: [0, 30, 0], fov: 42 },
  padrise: { a: [22, 9, 30], la: [0, 14, 0], b: [40, 36, 62], lb: [0, 32, 0], fov: 46 },
  padparts: { a: [44, 22, 60], la: [0, 24, 0], b: [20, 50, 28], lb: [0, 46, 0], fov: 44 },
  fairing: { a: [17, 50, 24], la: [0, 46, 0], b: [40, 34, 58], lb: [0, 32, 0], fov: 44 },
  toring: { a: [18, 8, 24], la: [0, 7, 0], b: [8, 38.5, 10], lb: [0, 37.4, 0], fov: 44 },
  liftoff: { a: [120, 14, 170], la: [0, 26, 0], b: [118, 14, 168], lb: [0, 40, 0], fov: 38 },
  dawnring: { a: [70, 24, 100], la: [0, 32, 0], b: [10, 38.5, 12], lb: [0, 37.4, 0], fov: 42 },
  // bay (metres, the ring at the origin)
  ring: { a: [0, 0.95, 1.9], la: [0, 0.25, -2], b: [1.1, 0.8, 1.2], lb: [0.6, 0.3, -2], fov: 50 },
  pair: { a: [-0.2, 0.62, 0.7], la: [0, 0.35, -2.05], b: [0.25, 0.56, 0.35], lb: [0, 0.35, -2.05], fov: 46 },
  open: { a: [0.5, 1.8, 7], la: [0, 0.2, -1], b: [0.6, 1.2, 4.0], lb: [0, 0.25, -1.4], fov: 44 },
  sriin: { a: [1.8, 1.9, 0.6], la: [0.9, 1.25, -1.55], b: [1.5, 1.7, 0.2], lb: [0.9, 1.25, -1.55], fov: 42 },
  twinclose: { a: [0, 0.48, -0.55], la: [0, 0.35, -2.05], b: [-0.12, 0.45, -0.75], lb: [0, 0.35, -2.05], fov: 52 },
  sriface: { a: [-0.95, 0.45, -0.55], la: [-0.9, 0.38, -2.05], b: [-0.9, 0.42, -0.9], lb: [-0.9, 0.38, -2.05], fov: 44 },
  dark: { a: [0.1, 0.5, -0.35], la: [0, 0.35, -2.05], b: [-0.05, 0.48, -0.5], lb: [0, 0.35, -2.05], fov: 50 },
  // hall
  hall: { a: [5, 3.4, 8], la: [-2, 2.2, 0], b: [3.8, 3.0, 6.8], lb: [-1, 2.4, 0], fov: 46 },
  hallring: { a: [7.5, 3.2, 6.5], la: [4, 1, -1.2], b: [6.2, 2.6, 5.2], lb: [4, 1, -1.4], fov: 44 },
  hallpair: { a: [-3, 4, 11], la: [-3, 1.2, 0], b: [-3, 4.8, 13], lb: [-3, 1.2, 0], fov: 50 },
  // twin (metres)
  oldpad: { a: [64, 16, 92], la: [0, 22, 0], b: [52, 14, 80], lb: [0, 20, 0], fov: 40 },
  oldclose: { a: [26, 9, 32], la: [0, 7, 0], b: [22, 8, 28], lb: [0, 8, 0], fov: 44 },
  race: { a: [0, 30, 150], la: [0, 35, 0], b: [10, 55, 170], lb: [10, 70, 0], fov: 46 },
  raceup: { a: [0, 90, 260], la: [10, 120, 0], b: [0, 130, 280], lb: [30, 160, 0], fov: 46 },
  // swamp
  swamp: { a: [7, 4.2, 19], la: [2, 0.6, 3], b: [4.2, 2.4, 9.5], lb: [2.3, 0.4, 3.2], fov: 44 },
  aerial: { a: [24, 22, 46], la: [0, 6, -10], b: [16, 18, 40], lb: [0, 4, -12], fov: 50 },
  table: { a: [2.4, 2.0, 2.8], la: [-0.2, 1.2, 0], b: [1.7, 1.75, 2.1], lb: [0, 1.25, 0], fov: 42 },
};

/** altitude (m) of the rocket's base T seconds after ignition (a smooth climb reaching about 3.7 km near T = 37) */
const altAt = (T: number) => 2.7 * Math.max(0, T - 0.5) ** 2;
const driftAt = (T: number) => 0.09 * altAt(T);

type Sky = { top: string; bottom: string; fog: string; sun: V3; sunI: number; amb: number };
const SKY: Sky = { top: "#1f5fa8", bottom: "#d6e8f2", fog: "#b8cfe0", sun: [300, 260, 200], sunI: 1.6, amb: 0.6 };
const DAWN: Sky = { top: "#3c5f8f", bottom: "#f4c592", fog: "#c7b8a8", sun: [-300, 90, 160], sunI: 1.3, amb: 0.55 };

const Scene3D: React.FC<SceneProps> = (p) => {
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
  const phase = P.phase ?? "pad";
  const S = SHOTS[P.shot ?? "padwide"] ?? SHOTS.padwide!;

  // ---------------------------------------------------------------- the flight
  const fly = P.fly ?? "pad";
  let T = 0, flame = 0, swing = 0, sep = 0, boom = -1, gone = false;
  const swingF = e(P.swingAt), breakF = e(P.breakAt);
  if (fly === "lift") { T = phase === "pad" ? 0 : 0.3 + 7 * u; flame = 1; }
  if (fly === "pad" && P.igniteAt) flame = on(P.igniteAt, 10);
  if (fly === "climb") { T = 10 + 20 * u; flame = 1; }
  if (fly === "late") { T = 36.8 + 0.8 * u; flame = 1; }
  if (fly === "break") { T = 36.3 + 1.2 * u; flame = 1; }
  if (fly === "loop") { T = 33 + 10 * u; flame = 1; }
  if (fly === "late" || fly === "break") {
    swing = P.swingAt ? cue(t, swingF, 16) : 0;
    sep = P.breakAt ? cue(t, breakF, 30, (x) => x) : 0;
    if (fly === "break") boom = P.boomAt ? t - e(P.boomAt) : P.breakAt ? t - breakF - 14 : -1;
  }
  if (fly === "after") gone = true;
  const lifting = phase === "pad" && fly === "lift" && P.liftAt ? Math.max(0, t - e(P.liftAt)) / 30 : 0;
  // the rocket's pitch: the planned gentle turn east, then the hard swing
  const pitch = Math.min(0.2, T * 0.005) + (fly === "late" || fly === "break" ? swing * 0.55 + sep * 0.5 : 0);
  const wiggle = P.wiggleAt ? on(P.wiggleAt, 8) : fly === "climb" ? 0.4 : 0;
  const alt = phase === "sky" ? altAt(fly === "after" ? 37.6 : T) : 0;

  // ---------------------------------------------------------------- the camera
  const camKeys = (): CamKey[] => {
    const fov = S.fov ?? 42;
    const lb = S.lb ?? S.la;
    const FOVK: Record<string, number> = { wide: 1, medium: 0.82, close: 0.66, extreme: 0.5 };
    const cams = ((p.beat.params as { camera?: { sec?: number; at?: string; size?: string }[] }).camera ?? []);
    const base = FOVK[cams[0]?.size ?? "wide"] ?? 1;
    const fovAt = (fr: number) => {
      let cur = fov;
      for (const cm of cams.slice(1)) {
        const at = cm.at ? e(cm.at) : (cm.sec ?? 0) * 30;
        if (at >= 1e8) continue;
        const nf = fov * (FOVK[cm.size ?? "wide"] ?? 1) / base;
        cur = cur + (nf - cur) * smooth((fr - at + 10) / 24);
      }
      return cur;
    };
    const ks: CamKey[] = [];
    const n = 12;
    for (let i = 0; i <= n; i++) {
      const fr = (i / n) * (end + 10);
      const v = smooth(fr / (end + 10));
      ks.push({ f: fr, pos: [S.a[0] + (S.b[0] - S.a[0]) * v, S.a[1] + (S.b[1] - S.a[1]) * v, S.a[2] + (S.b[2] - S.a[2]) * v],
        look: [S.la[0] + (lb[0] - S.la[0]) * v, S.la[1] + (lb[1] - S.la[1]) * v, S.la[2] + (lb[2] - S.la[2]) * v], fov: fovAt(fr), ease: (x: number) => x });
    }
    return ks;
  };
  let keys = camKeys();
  // the liftoff shot looks up after the rising rocket
  if (P.shot === "liftoff" || P.shot === "lift") {
    const rise = phase === "pad" ? (fly === "lift" ? 6 * lifting * lifting : 0) : 0;
    keys = keys.map((k) => ({ ...k, look: [k.look[0], k.look[1] + Math.min(rise, 160), k.look[2]] as V3 }));
  }
  const shakeK = (fly === "break" || fly === "late") && sep > 0 ? Math.max(0, 1 - (t - breakF) / 24) * 0.8 : swing > 0 && swing < 1 ? 0.15 : 0;
  if (shakeK > 0) keys = keys.map((k) => ({ ...k, pos: [k.pos[0] + Math.sin(t * 3.1) * shakeK, k.pos[1] + Math.cos(t * 2.7) * shakeK * 0.7, k.pos[2]] as V3 }));

  // ---------------------------------------------------------------- overlays
  const tagText = phase === "bay" && !P.inflight ? undefined : undefined;
  const clockK = P.clock ? on(P.clock.at, 8) : 0;
  let clockSecs = 0;
  let clockFlag: string | undefined;
  if (P.clock) {
    const c0 = e(P.clock.at);
    if (P.clock.fig) {
      const target = num(fig(P.clock.fig));
      clockSecs = P.clock.hold ? target : Math.min(target, target - 1 + Math.max(0, t - c0) / 30);
      clockSecs = target - 0.6 + 0.6 * Math.min(1, Math.max(0, t - c0) / 20);
    } else {
      clockSecs = (P.clock.from ?? 0) + Math.max(0, t - c0) / 30 * (P.clock.rate ?? 1);
    }
    clockFlag = P.clock.tag === "paused" ? "TIME PAUSED" : P.clock.tag === "speed" ? "2× SPEED" : P.clock.tag === "slow" ? "SLOW MOTION" : undefined;
  }
  const altK = P.alt ? on(P.alt.at, 8) : 0;
  const altFig = P.alt ? num(fig(P.alt.fig)) : 0;
  const altShown = P.alt ? (P.alt.hold ? altFig * smooth(0.85 + 0.15 * Math.min(1, Math.max(0, t - e(P.alt.at)) / 20)) : altFig * Math.min(1, altAt(T) / altAt(37))) : 0;
  const altHeld = P.alt?.hold ? altFig * (0.92 + 0.08 * Math.min(1, Math.max(0, t - e(P.alt.at)) / 16)) : altShown;
  const rd = P.readout;
  const silentDim = P.blackout ? cue(t, e("flying"), 10) * 0.55 : 0;
  const flash = (fly === "break" && boom >= 0 && boom < 8) ? 0.6 * (1 - boom / 8) : 0;

  // ---------------------------------------------------------------- the place
  const outdoor = phase === "sky" || phase === "pad" || phase === "twin" || (phase === "swamp" && P.shot !== "table");
  const sky = phase === "pad" ? DAWN : SKY;
  const backdrop = phase === "bay" ? { top: "#0c1013", bottom: "#050607" } : phase === "hall" ? { top: "#dfe3e6", bottom: "#b9bfc4" }
    : phase === "twin" ? { top: "#0d1a2e", bottom: P.mode === "old" ? "#6d7f9a" : "#2a3b55" } : phase === "swamp" ? { top: "#8fa7b6", bottom: "#d5dccf" } : { top: sky.top, bottom: sky.bottom };
  const fog = phase === "sky" ? { color: sky.fog, near: 300, far: 400 } : phase === "pad" ? { color: sky.fog, near: 200, far: 395 } : phase === "bay" ? { color: "#06080a", near: 6, far: 18 }
    : phase === "hall" ? { color: "#d0d4d8", near: 30, far: 90 } : phase === "twin" ? { color: "#18243a", near: 220, far: 400 } : { color: "#b9c4bc", near: 30, far: 140 };

  return (
    <DisasterStage look="nightGrid" floor={false} dof={0} shadowBox={phase === "bay" ? 6 : phase === "hall" || phase === "swamp" ? 30 : 120} light={phase === "bay" ? 0.5 : 0.9}
      backdrop={backdrop} fog={fog} vignette={0.45} bloom={phase === "bay" ? 0.8 : phase === "sky" ? 0.3 : 0.6}
      overlay={
        <Overlay text={tagText}>
          {P.caption === "date" && <MonoCaption t={t} at={-60} text={`KOUROU · FRENCH GUIANA · JUNE ${fig("year")}`} top={104} size={34} />}
          {P.caption === "date" && <MonoCaption t={t} at={e("ignition") - 4} text={`ARIANE 5 · MAIDEN FLIGHT · H0 + ${fig("secs")}`} top={166} size={30} color={"#d9ffe8"} />}
          {P.chapter && <ChapterCard t={t} text={P.chapter} top={P.caption ? 230 : 100} />}
          {P.chips && <ChipColumn t={t} chips={P.chips.map((c) => ({ at: e(c.at), text: c.text, red: c.red }))} x={P.alt ? 150 : 1180} y={P.alt ? 250 : 150} />}
          {P.parts && P.parts.map((pt, i) => <Chip key={pt.part} t={t} at={e(pt.at)} text={pt.text} x={150} y={200 + i * 80} />)}
          {rd && <Readout x={1240} y={150} label={rd.label} k={on(rd.at, 12)} value={countText(fig(rd.fig), on(rd.at, 20))} color={rd.color === "yel" ? AMBER : RED} />}
          {P.clock && <MissionClock t={t} k={clockK} secs={clockSecs} flag={clockFlag} red={P.clock.fig !== undefined || P.clock.tag === "slow"} x={P.alt ? 150 : 1330} y={P.alt ? 250 : 150} />}
          {P.alt && <AltTape k={altK} metres={P.alt.hold ? altHeld : altShown} red={P.alt.hold} />}
          {P.holdAt && (phase === "pad" || phase === "twin") && <Countdown t={t} hold={e(P.holdAt)} resume={e(P.resumeAt ?? P.clearAt)} />}
          {P.errAt && t >= e(P.errAt) && <Banner t={t} at={e(P.errAt)} text="OPERAND ERROR" />}
          {P.lamps === "normal" && <Lamps t={t} />}
          {P.pickAt && <ChipColumn t={t} chips={["A BORROWED BOX", "A JOB NOBODY NEEDED", "ONE UNGUARDED NUMBER", "A FASTER CLIMB", "TWIN BOXES · SAME FLAW"].map((x, i) => ({ at: e(P.pickAt) + i * 5, text: x }))} />}
          {P.offAt && <Chip t={t} at={e(P.offAt)} text={t > e(P.offAt) + 18 ? "ALIGNMENT · OFF AFTER LIFT-OFF" : "ALIGNMENT · RUNNING"} x={150} y={110} />}
          {silentDim > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${silentDim})` }} />}
          {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,236,210,${flash})` }} />}
          <SourceLine p={p} y={980} />
        </Overlay>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={keys[keys.length - 1]!.look} range={phase === "bay" ? 3 : 60} />
      <directionalLight position={phase === "bay" ? [2, 6, 4] : phase === "hall" ? [10, 20, 10] : sky.sun} intensity={phase === "bay" ? 0.5 : phase === "hall" ? 0.9 : phase === "twin" ? 0.8 : sky.sunI}
        color={phase === "pad" ? "#ffd2a0" : "#fff4e0"} castShadow />
      <ambientLight intensity={phase === "bay" ? 0.25 : phase === "hall" ? 0.7 : phase === "twin" ? 0.4 : sky.amb} color={phase === "pad" ? "#c9b8d0" : "#d7e3ee"} />
      {phase === "sky" && (P.labels ?? []).map((l, i) => t >= e(l.at) ? <Label3D key={`sl${i}`} at={l.anchor === "cloud" ? [0, 40, 0] : [-driftAt(37.6) * Math.min(1, 330 / altAt(37.6)), -330, 0]} offset={[20, 30, 10]} text={l.text ?? ""} sub={l.sub} start={K(e(l.at))} color="#ffffff" px={42} /> : null)}
      {phase === "sky" && <SkyWorld P={P} t={t} f={f} e={e} on={on} T={T} alt={alt} flame={flame} swing={swing} sep={sep} boom={boom} gone={gone} pitch={pitch} wiggle={wiggle} />}
      {phase === "pad" && (
        <group>
          <PadWorld f={f} ghost={on(P.ghostAt, 14)} equator={on(P.equatorAt, 30)} spin={on(P.spinAt, 30)} />
          <group position={[0, PAD_Y + 6 * lifting * lifting, 0]}>
            <Ariane5 f={f} flame={Math.max(flame, fly === "lift" ? on(P.igniteAt, 8) : 0)} steam={fly === "pad" && !P.igniteAt ? 1 : 1 - on(P.igniteAt, 10)} glass={on(P.glassAt, 16)} sats={on(P.satsAt, 12)}
              ring={on(P.ringAt, 14)} amber={P.amber ? on(P.ringAt, 14) * (0.6 + 0.4 * Math.abs(Math.sin(t * 0.15))) : 0}
              parts={Object.fromEntries((P.parts ?? []).map((x) => [x.part, on(x.at, 10) * (1 - cue(t, e(x.at) + 50, 12) * 0.7)]))} />
          </group>
          {(fly === "lift" || P.igniteAt) && <PadSmoke f={f} k={Math.max(on(P.igniteAt, 10), fly === "lift" ? 1 : 0)} />}
          {Array.from({ length: 26 }, (_, i) => {
            const x = -340 + 680 * ((i * 0.618) % 1), y = 70 + 120 * ((i * 0.271) % 1), z = -170 - 60 * ((i * 0.433) % 1);
            const s = 20 + (i % 5) * 7;
            return <mesh key={`dc${i}`} position={[x, y, z]} scale={[s * 1.8, s * 0.4, s]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={i % 3 ? "#f6d9c0" : "#c9a8b8"} transparent opacity={0.85} depthWrite={false} roughness={1} /></mesh>;
          })}
          {P.cloudAt && <LowCloud f={f} k={on(P.cloudAt, 20) * (1 - on(P.clearAt, 40))} />}
          {P.windAt && on(P.windAt) > 0.02 && <Wind t={t} k={on(P.windAt, 20)} />}
          {(P.labels ?? []).map((l, i) => t >= e(l.at) ? <Label3D key={i} at={anchor3(l.anchor, "pad")} offset={[3, 4, 2]} text={l.text ?? ""} sub={l.sub} start={K(e(l.at))} color="#ffffff" px={42} /> : null)}
        </group>
      )}
      {phase === "bay" && (
        <group>
          <Bay f={f} open={P.openAt ? on(P.openAt, 30) : 1} pulse={Math.max(on(P.pulseAt, 10), P.inflight ? 1 : 0)} codeK={on(P.codeAt, 10)} sri={on(P.sriAt, 10)} obc={on(P.obcAt, 10)}
            amber={on(P.amberAt, 10)} bh={P.bhAt ? (P.inflight ? 0.55 + 0.6 * cue(t, e(P.bhAt), Math.max(20, end - e(P.bhAt) - 6), (x) => x) : 0.6) : P.inflight ? 0.55 : 0}
            failB={Math.max(on(P.failB, 6), P.deadB ? 1 : 0)} failA={Math.max(on(P.failA, 6), P.deadA ? 1 : 0)} offB={Math.max(on(P.offB, 6), P.deadB ? 1 : 0)} offA={Math.max(on(P.offA, 6), P.deadA ? 1 : 0)}
            shake={P.inflight ? 1 : 0} blackout={P.blackout ? cue(t, e("flying"), 10) * 0.85 : 0} gyro={on(P.gyroAt, 14)} accel={on(P.accelAt, 10)} arrows={on(P.arrowsAt, 20)}
            standby={P.standbyAt ? on(P.standbyAt, 10) : 1} switchK={on(P.switchAt, 8)} />
          {P.tickAt && t >= e(P.tickAt) && <mesh position={[0, 1.15, -1.9]} material={glow(PHOS, 0.95)}><torusGeometry args={[0.12 * on(P.tickAt, 8), 0.02, 8, 24]} /></mesh>}
          {(P.labels ?? []).map((l, i) => t >= e(l.at) ? <Label3D key={i} at={anchor3(l.anchor, "bay")} offset={[0, 0.55, 0.3]} text={l.text ?? ""} sub={l.sub} start={K(e(l.at))} color="#ffffff" px={40} align="left" /> : null)}
        </group>
      )}
      {phase === "hall" && <Hall f={f} move={on(P.moveAt, 70)} settled={P.settled && on(P.moveAt, 50) > 0.5} pair={P.pairRings} stamp={on(P.stampAt, 6)} />}
      {phase === "twin" && <TwinWorld P={P} t={t} f={f} e={e} on={on} u={u} K={K} />}
      {phase === "swamp" && <Swamp f={f} team={on(P.teamAt, 40)} found={on(P.foundAt, 14)} table={P.shot === "table"} chip={on(P.chipAt, 12)} plug={on(P.plugAt, 14)} read={on(P.readAt, 40)} />}
      {phase === "swamp" && P.shot === "aerial" && <BurningRain t={t} area={on(P.areaAt, 30)} gold={on(P.goldAt, 12)} />}
      {outdoor && null}
    </DisasterStage>
  );
};

/** where 3D labels pin */
function anchor3(name: string | undefined, phase: string): V3 {
  if (phase === "pad") {
    if (name === "nose") return [0, PAD_Y + A5.top - 4, 0];
    if (name === "sats") return [0, PAD_Y + A5.fairBase + 4, 0];
    return [0, PAD_Y + 20, 0];
  }
  if (phase === "bay") {
    if (name === "obc") return BOX.obc;
    if (name === "backup") return BOX.backup;
    return BOX.active;
  }
  return [0, 0, 0];
}

// ---------------------------------------------------------------- the sky
const SkyWorld: React.FC<{ P: Params; t: number; f: number; e: (n?: string) => number; on: (n?: string, l?: number) => number; T: number; alt: number; flame: number; swing: number; sep: number; boom: number; gone: boolean; pitch: number; wiggle: number }> = ({ P, t, f, e, on, T, alt, flame, swing, sep, boom, gone, pitch, wiggle }) => {
  // the anchor (origin) is the rocket's base, or the break-up point after it; the ground is drawn scaled about it
  const real: V3 = gone ? [driftAt(37.6), altAt(37.6), 0] : [driftAt(T), altAt(T), 0];
  const lowShot = P.shot === "fall";
  const anchorY = lowShot ? 330 : real[1];
  const anchor: V3 = lowShot ? [real[0], anchorY, 0] : real;
  const sc = Math.min(1, 330 / Math.max(330, anchorY + 40));
  const area = on(P.areaAt, 30);
  const mainSwing = P.mainAt ? on(P.mainAt, 12) : swing;
  return (
    <group>
      <group position={[-anchor[0] * sc, -anchor[1] * sc, -anchor[2] * sc]} scale={sc}>
        <Ground area={area} />
        {/* the exhaust trail standing over the coast, from the pad up to the rocket (or the break-up) */}
        {Array.from({ length: 30 }, (_, i) => {
          const top = gone ? 37.4 : T - 4;
          if (top < 6) return null;
          const Ti = (top * i) / 29;
          if (Ti < 0.6) return null;
          const s = 18 + Ti * 2.2;
          return <mesh key={i} position={[driftAt(Ti) + Math.sin(i * 1.7) * 6, altAt(Ti), Math.cos(i * 1.3) * 6]} scale={[s, s * 1.6, s]}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#eeebe4" transparent opacity={0.75} depthWrite={false} roughness={1} /></mesh>;
        })}
      </group>
      {/* scattered fair-weather clouds below the climbing rocket */}
      {Array.from({ length: 34 }, (_, i) => {
        const x = -360 + 720 * ((i * 0.618) % 1), y = -120 + 300 * ((i * 0.271) % 1), z = -150 - 70 * ((i * 0.433) % 1);
        const s = 22 + (i % 6) * 8;
        return <mesh key={`b${i}`} position={[x, y, z]} scale={[s * 1.6, s * 0.45, s]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={i % 4 === 0 ? "#dfe6ee" : "#ffffff"} transparent opacity={0.9} depthWrite={false} roughness={1} /></mesh>;
      })}
      {(anchorY > 600) && Array.from({ length: 22 }, (_, i) => {
        const x = -320 + 640 * ((i * 0.618) % 1), z = -260 + 420 * ((i * 0.377) % 1), y = -170 - (i % 4) * 22;
        const s = 26 + (i % 5) * 9;
        return <mesh key={`c${i}`} position={[x, y, z]} scale={[s, s * 0.32, s * 0.8]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#f6f7f8" transparent opacity={0.85} depthWrite={false} roughness={1} /></mesh>;
      })}
      {/* the planned path, dashed ahead of the rocket */}
      {P.planAt && on(P.planAt) > 0.02 && Array.from({ length: 14 }, (_, i) => i / 14 < on(P.planAt, 30) ? (
        <mesh key={i} position={[8 + i * 3.2, 60 + i * 26, 0]} material={glow(PHOS, 0.8)}><sphereGeometry args={[1.2, 8, 6]} /></mesh>
      ) : null)}
      {!gone && !lowShot && (
        <group rotation={[0, 0, -pitch]}>
          <Ariane5 f={f} flame={flame * (P.shot === "nozzles" || P.shot === "joint" ? 0.45 : 0.8)} swing={Math.max(swing, mainSwing * 0.8)} sep={sep} wiggle={wiggle} strain={on(P.strainAt, 10)}
            ring={P.offAt ? 1 - on(P.offAt, 12) : 0} green={P.offAt ? on(P.offAt, 12) : 0} />
          {/* exhaust trail below */}
          {flame > 0.1 && P.shot !== "nozzles" && Array.from({ length: 18 }, (_, i) => {
            const d = 45 + i * 22 + ((f * 6) % 22);
            const s = 4 + d * 0.06;
            return <mesh key={i} position={[(i % 3 - 1) * 2, -d, (i % 2) * 2]} scale={[s, s * 1.4, s]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#f2efe8" transparent opacity={0.45 * (1 - i / 18)} depthWrite={false} roughness={1} /></mesh>;
          })}
        </group>
      )}
      {/* air streaks wrapping the side (f-veer) */}
      {P.streaksAt && on(P.streaksAt) > 0.02 && Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position={[-30 + ((f * 4 + i * 17) % 60), 5 + i * 3, 4 + (i % 3)]} rotation={[0, 0, Math.PI / 2]} material={glow("#e8f4ff", 0.6 * on(P.streaksAt, 10))}><cylinderGeometry args={[0.08, 0.08, 10, 6]} /></mesh>
      ))}
      {boom >= 0 && <Fireball k={boom} at={[0, 28, 0]} />}
      {boom >= 0 && <FallingDebris k={boom} at={[0, 28, 0]} />}
      {gone && <Fireball k={140 + f * 0.3} at={[0, 0, 0]} scale={1.3} />}
      {gone && <FallingDebris k={(t + 20) * 0.8} at={lowShot ? [0, 200, 0] : [0, -10, 0]} n={26} gold={on(P.goldAt, 12)} />}
      {/* the break-up's red cue on the booster joints */}
      {sep > 0 && sep < 0.5 && <mesh position={[A5.coreR + 0.5, 24, 0]} material={glow(RED, 0.9)}><sphereGeometry args={[1.4 * (1 - sep), 10, 8]} /></mesh>}
      {void BAY_Y}{void alt}
    </group>
  );
};

// ---------------------------------------------------------------- Ariane 4 vs Ariane 5 (the dark test range)
const TwinWorld: React.FC<{ P: Params; t: number; f: number; e: (n?: string) => number; on: (n?: string, l?: number) => number; u: number; K: (n: number) => number }> = ({ P, t, f, e, on, u, K }) => {
  const old = P.mode === "old";
  const race = P.mode === "race";
  const k = race ? (P.raceFrom ?? 0) + ((P.raceTo ?? 1) - (P.raceFrom ?? 0)) * u : 0;
  // the climb: Ariane 4 rises steadily; Ariane 5 rises and leans over far faster (the sideways speed)
  const a4: V3 = [-30 + 20 * k * k, 220 * k * k, 0];
  const a5: V3 = [30 + 120 * k * k, 240 * k * k, 0];
  const arrows = on(P.arrowsAt, 20);
  const trail = (from: V3, to: (s: number) => V3, color: string, key: string) => Array.from({ length: 24 }, (_, i) => {
    const s = (i / 24) * k;
    if (s <= 0.01) return null;
    const p = to(s);
    return <mesh key={`${key}${i}`} position={p} material={glow(color, 0.7)}><sphereGeometry args={[1.2, 8, 6]} /></mesh>;
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[800, 800]} /><meshStandardMaterial color="#1a2433" roughness={0.9} /></mesh>
      {Array.from({ length: 21 }, (_, i) => <mesh key={`g${i}`} position={[-200 + i * 20, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow(PHOS, 0.12)}><planeGeometry args={[0.4, 400]} /></mesh>)}
      {Array.from({ length: 21 }, (_, i) => <mesh key={`h${i}`} position={[0, 0.05, -200 + i * 20]} rotation={[-Math.PI / 2, 0, 0]} material={glow(PHOS, 0.12)}><planeGeometry args={[400, 0.4]} /></mesh>)}
      {old ? (
        <group>
          <mesh position={[0, 2, 0]} receiveShadow><boxGeometry args={[16, 4, 12]} /><meshStandardMaterial color="#4b4e50" roughness={0.8} /></mesh>
          <group position={[0, 4, 0]}><Ariane4 f={f} /></group>
          {P.alignAt && on(P.alignAt) > 0.02 && (
            <group position={[0, 4.2, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} material={glow(AMBER, 0.9)}><ringGeometry args={[9, 9.6, 64, 1, 0, Math.PI * 2 * on(P.alignAt, 24)]} /></mesh>
              {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[Math.cos(i / 16 * Math.PI * 2) * 10.4, 0, Math.sin(i / 16 * Math.PI * 2) * 10.4]} rotation={[0, -i / 16 * Math.PI * 2, 0]} material={glow(AMBER, 0.8)}><boxGeometry args={[i % 4 ? 0.6 : 1.6, 0.1, 0.2]} /></mesh>)}
              <group rotation={[0, (1 - on(P.compassAt, 20)) * 2.4 + Math.sin(t * 0.05) * 0.05 * (1 - on(P.compassAt, 20)), 0]}>
                <mesh position={[0, 0.1, -6]} rotation={[-Math.PI / 2, 0, 0]} material={glow(RED, 0.95)}><coneGeometry args={[1, 4, 3]} /></mesh>
              </group>
              {[-1, 1].map((s) => <mesh key={s} position={[s * 6, 3 + 2 * s, 0]} material={glow(PHOS, 0.7 * on("stands", 12))}><boxGeometry args={[6 * on("stands", 20), 0.12, 0.12]} /></mesh>)}
            </group>
          )}
          {(P.alignOn || P.flightAt) && <mesh position={[0, 31, 2.1]} material={glow(P.flightAt && t >= e(P.flightAt) ? PHOS : AMBER, 0.95)}><sphereGeometry args={[0.5, 12, 10]} /></mesh>}
          {[[-26, -20], [26, -20], [-26, 20], [26, 20]].map(([x, z], i) => <mesh key={i} position={[x!, 30, z!]}><cylinderGeometry args={[0.3, 0.6, 60, 8]} /><meshStandardMaterial color="#9a9c98" roughness={0.6} /></mesh>)}
          <mesh position={[0, 60, -300]}><sphereGeometry args={[30, 24, 16]} /><meshBasicMaterial color="#ffd9a0" fog={false} /></mesh>
          {(P.labels ?? []).map((l, i) => t >= e(l.at) ? <Label3D key={i} at={[0, 30, 0]} offset={[6, 6, 2]} text={l.text ?? ""} sub={l.sub} start={K(e(l.at))} color="#ffffff" px={42} /> : null)}
        </group>
      ) : (
        <group>
          <group position={a4}><Ariane4 f={f} flame={1} /></group>
          <group position={a5} rotation={[0, 0, -Math.min(0.5, k * 0.6)]}><Ariane5 f={f} flame={1} /></group>
          {trail(a4, (s) => [-30 + 20 * s * s, 220 * s * s - 6, 0], "#7fc8ff", "t4")}
          {trail(a5, (s) => [30 + 120 * s * s, 240 * s * s - 6, 0], AMBER, "t5")}
          {arrows > 0.02 && <mesh position={[a4[0] + 6 + 6 * arrows, a4[1] + 20, 4]} rotation={[0, 0, Math.PI / 2]} material={glow("#7fc8ff", 0.95)}><cylinderGeometry args={[0.8, 0.8, 12 * arrows, 10]} /></mesh>}
          {arrows > 0.02 && <mesh position={[a5[0] + 8 + 30 * arrows, a5[1] + 20, 4]} rotation={[0, 0, Math.PI / 2]} material={glow(AMBER, 0.95)}><cylinderGeometry args={[0.8, 0.8, 60 * arrows, 10]} /></mesh>}
          <Label3D at={[a4[0], a4[1] + 50, 0]} offset={[-14, 4, 0]} text="ARIANE 4" start={K(0)} color="#7fc8ff" px={44} />
          <Label3D at={[a5[0], a5[1] + 55, 0]} offset={[6, 4, 0]} text="ARIANE 5" start={K(0)} color={AMBER} px={44} />
        </group>
      )}
      {void e}
    </group>
  );
};

// ---------------------------------------------------------------- burning pieces falling into the mangroves
const BurningRain: React.FC<{ t: number; area: number; gold: number }> = ({ t, area, gold }) => (
  <group>
    {Array.from({ length: 14 }, (_, i) => {
      const x0 = -40 + 80 * ((i * 0.618) % 1), z0 = -45 + 40 * ((i * 0.377) % 1);
      const u = ((t * 0.006 + i * 0.137) % 1);
      const y = 70 - 66 * u, x = x0 + 10 * u, z = z0;
      const isGold = gold > 0.05 && i < 4;
      return (
        <group key={i}>
          <mesh position={[x, y, z]} rotation={[t * 0.05 + i, i, t * 0.03]}><boxGeometry args={[1.6, 0.3, 1]} /><meshStandardMaterial color={isGold ? "#c9962e" : "#3a3633"} metalness={0.6} roughness={0.4} emissive={isGold ? "#c08020" : "#ff6a1a"} emissiveIntensity={isGold ? 1.2 : 2} /></mesh>
          <mesh position={[x, y, z]} material={glow(isGold ? "#ffd27a" : "#ff8a2a", 0.9)}><sphereGeometry args={[0.9, 10, 8]} /></mesh>
          {Array.from({ length: 7 }, (_, j) => {
            const uj = Math.max(0, u - j * 0.03);
            return <mesh key={j} position={[x0 + 10 * uj, 70 - 66 * uj + 1, z]} scale={0.8 + j * 0.5}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={j < 2 ? "#ffb060" : "#4a4744"} emissive={j < 2 ? "#ff7a1a" : "#000000"} emissiveIntensity={j < 2 ? 1.5 : 0} transparent opacity={0.7 * (1 - j / 7)} depthWrite={false} roughness={1} /></mesh>;
          })}
        </group>
      );
    })}
    {area > 0.02 && <mesh position={[0, 0.2, -25]} rotation={[-Math.PI / 2, 0, 0]} material={glow(RED, 0.9)}><ringGeometry args={[44, 46, 64, 1, 0, Math.PI * 2 * area]} /></mesh>}
    {area > 0.02 && <mesh position={[0, 0.15, -25]} rotation={[-Math.PI / 2, 0, 0]} material={glow(RED, 0.15)}><circleGeometry args={[45, 48, 0, Math.PI * 2 * area]} /></mesh>}
    {Array.from({ length: 6 }, (_, i) => <mesh key={`s${i}`} position={[-30 + i * 12, 4 + ((t * 0.3 + i * 20) % 30), -30 + (i % 3) * 8]} scale={3 + ((t * 0.1 + i * 7) % 6)}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#5e5b57" transparent opacity={0.45} depthWrite={false} roughness={1} /></mesh>)}
  </group>
);

// ---------------------------------------------------------------- small pieces
const PadSmoke: React.FC<{ f: number; k: number }> = ({ f, k }) => k <= 0.02 ? null : (
  <group>
    {Array.from({ length: 30 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      const d = ((f * 1.6 + i * 9) % 140);
      const s = (6 + d * 0.22) * k;
      return <mesh key={i} position={[side * (14 + d), 3 + d * 0.12, (i % 5 - 2) * 6]} scale={[s, s * 0.7, s]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#efece6" transparent opacity={0.55 * (1 - d / 140)} depthWrite={false} roughness={1} /></mesh>;
    })}
  </group>
);

const LowCloud: React.FC<{ f: number; k: number }> = ({ f, k }) => k <= 0.02 ? null : (
  <group>
    {Array.from({ length: 24 }, (_, i) => {
      const x = -260 + ((i * 47 + f * 0.3) % 520), z = -120 + (i % 6) * 40, y = 60 + (i % 3) * 8;
      const s = 26 + (i % 4) * 8;
      return <mesh key={i} position={[x, y, z]} scale={[s, s * 0.3, s * 0.8]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#dfe3e6" transparent opacity={0.75 * k} depthWrite={false} roughness={1} /></mesh>;
    })}
  </group>
);

const Wind: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <group>
    {Array.from({ length: 40 }, (_, i) => {
      const x = -30 + ((t * 0.8 + i * 7) % 60);
      return <mesh key={i} position={[x, PAD_Y + 36 + (i % 8) * 2.2, -6 + (i % 5) * 3]} material={glow("#ffd27a", 0.7 * k)}><sphereGeometry args={[0.18, 6, 4]} /></mesh>;
    })}
  </group>
);

const Countdown: React.FC<{ t: number; hold: number; resume: number }> = ({ t, hold, resume }) => {
  const held = t >= hold && t < resume;
  const txt = t < hold ? "COUNTDOWN · RUNNING" : held ? "COUNTDOWN · HOLD" : "COUNTDOWN · RESUMED";
  return (
    <div style={{ position: "absolute", left: 1240, top: 150, background: "rgba(4,8,6,0.9)", border: `3px solid ${held ? AMBER : PHOS}`, borderRadius: 8, padding: "12px 24px",
      fontFamily: "'Courier Prime', monospace", fontWeight: 700, fontSize: 42, letterSpacing: 4, color: held ? AMBER : PHOS, opacity: held && Math.floor(t / 10) % 2 ? 0.6 : 1, whiteSpace: "nowrap" }}>
      {txt}
    </div>
  );
};

const Banner: React.FC<{ t: number; at: number; text: string }> = ({ t, at, text }) => {
  const k = Math.min(1, (t - at) / 6);
  const s = text.slice(0, Math.max(0, Math.floor((t - at) * 1.2)));
  return (
    <div style={{ position: "absolute", left: 960, top: 640, transform: `translateX(-50%) scale(${1.3 - 0.3 * k})`, background: "rgba(60,6,4,0.92)", border: `5px solid ${RED}`, padding: "10px 34px",
      fontFamily: "'Courier Prime', monospace", fontWeight: 700, fontSize: 64, letterSpacing: 8, color: "#ffd6d2", whiteSpace: "nowrap", opacity: Math.floor(t / 6) % 2 ? 1 : 0.8 }}>
      {s}
    </div>
  );
};

const Lamps: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 150, top: 250, display: "flex", flexDirection: "column", gap: 12, background: "rgba(4,8,6,0.86)", border: `3px solid ${PHOS}`, borderRadius: 8, padding: "12px 20px" }}>
    {["BOOSTERS", "MAIN ENGINE", "GUIDANCE", "TRAJECTORY"].map((x, i) => (
      <div key={x} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "'Courier Prime', monospace", fontWeight: 700, fontSize: 32, letterSpacing: 3, color: "#d9ffe8" }}>
        <div style={{ width: 18, height: 18, borderRadius: 9, background: PHOS, boxShadow: `0 0 12px ${PHOS}`, opacity: 0.7 + 0.3 * Math.abs(Math.sin(t * 0.1 + i)) }} />{x} · NOMINAL
      </div>
    ))}
  </div>
);

export default Scene3D;
