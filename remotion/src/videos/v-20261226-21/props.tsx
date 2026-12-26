// Shared bits for v-20261226-21 (ASML's EUV light source: every tin drop is shot twice). Two worlds:
//   the source world   ASML's source vessel cut open (EuvSource.tsx), plasma point at the origin, light axis +y, the
//                      drops flying from the generator at the upper -x wall through the origin, the CO2 laser coming
//                      up the axis through the collector's hole (hook, squash, pancake, aim, flash, mirror, next,
//                      payoff, the loop's last shot)
//   the fab world      the cleanroom scanner (EuvScanner.tsx) at the origin, the same vessel shrunk beside its base,
//                      its exit feeding the scanner's light in (lamp, euv, the mirror beat's last shot)
// Camera anchors named like each beat's params.camera `on`, the word camera, the flash-forward drop (hook frame 0 and
// the loop's end), the overlay tag. Geometry only: no figures here; every figure comes from params.fig.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  BevelGeometry, cue, Dots3D, glass, glow, mat, Motes, punch, Stage3D, wordCamera,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";
import { DropStream, EUV, EuvLiner, EuvVessel, LASER_PATH, LaserPulse, TinDrop, type EuvVesselProps } from "../../three/EuvSource";
import { EUV_CLEAN, EUV_SCANNER, EuvScanner, type EuvScannerProps } from "../../three/EuvScanner";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const c01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerpV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const addV = (a: V3, d: V3, s = 1): V3 => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];

/** The drops' flight direction (nozzle -> plasma point). */
export const DDIR = EUV.dropDir;
/** The hero drop's size in the front close shots (radius, scene units; drawn hugely oversized). */
export const DROP = 0.05;
/** The hero drop's size in the shots looking up the laser's path (aim, flash). */
export const DROP_UP = 0.04;
/** Where the main pulse's beam starts before it swings into line with the axis. */
export const MAIN_FROM: V3 = [0.75, -2.15, 0.35];

/** Camera anchors in the source world. */
export const A: Record<string, CamAnchor> = {
  /** the crossing point from the front, a little above: close = the drop a third of the frame's width */
  drop: { look: [0, 0, 0], dir: [0.25, 0.16, 1], d: 2.2 },
  /** the vessel's inside: the collector, the crossing point and the generator */
  vessel: { look: [-0.15, 0.05, 0], dir: [0.3, 0.2, 1], d: 6 },
  /** from the nozzle to the crossing point */
  nozzle: { look: [-0.6, 0.15, 0], dir: [0.18, 0.2, 1], d: 3.6 },
  /** the nozzle's tip (close = the hot tip and a drop pinching off) */
  tip: { look: [-1.12, 0.29, 0], dir: [0.25, 0.2, 1], d: 1.9 },
  /** the stream of drops (wide = the whole side of the vessel, generator to collector) */
  stream: { look: [-0.55, 0.1, 0], dir: [0.15, 0.2, 1], d: 3.4 },
  /** looking up the laser's path at the drop from just above the collector */
  target: { look: [0, 0, 0], dir: [0.1, -0.55, 1], d: 0.9 },
  /** the collector and the light cone up to the exit (wide = the whole vessel and the beam leaving) */
  cone: { look: [0, 1.15, 0], dir: [0.32, 0.15, 1], d: 4.3 },
  /** the payoff's pair of drops side by side at the crossing point */
  compare: { look: [0, 0.02, 0], dir: [0.15, 0.25, 1], d: 2.0 },
  /** the payoff's last frame: the whole vessel with its counter beside it (wide) */
  counter: { look: [0.25, 0.45, 0], dir: [0.35, 0.22, 1], d: 4.0 },
};

/** The fab world: the shrunk vessel's place (its exit's top lands where the scanner's feed beam starts). */
export const FAB_S = 0.607;
export const FAB_V: V3 = [EUV_SCANNER.feedFrom[0], EUV_SCANNER.feedFrom[1] - EUV.out[1] * FAB_S, 0];
export const fabPt = (p: V3): V3 => [FAB_V[0] + p[0] * FAB_S, FAB_V[1] + p[1] * FAB_S, FAB_V[2] + p[2] * FAB_S];

/** Camera anchors in the fab world. */
export const F: Record<string, CamAnchor> = {
  /** the whole scanner from its source end, the vessel in front (wide) */
  scanner: { look: [-2.0, 2.5, 0], dir: [-0.85, 0.38, 1], d: 6.2 },
  /** the mirror column, mask to wafer */
  column: { look: [0.15, 2.55, 0], dir: [-0.25, 0.14, 1], d: 6.6 },
  /** one bounce of the beam between the first two mirrors (close = the wave filling the frame) */
  wave: { look: [0, 3.1, 0], dir: [0.02, 0.04, 1], d: 7.0 },
  /** the wafer on its stage from above the front */
  wafer: { look: [0, 0.8, 0], dir: [-0.12, 0.62, 1], d: 3.4 },
};

/** params.camera -> Camera3D keys: the kit's word camera (moves on the word, lands, parks). */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor> = A, cams?: WordCam[]): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  const keys = wordCamera(p.beat.events, list, anchors, 30, 35);
  for (let i = 2; i < keys.length; i += 2) {
    const start = keys[i - 1]!, land = keys[i]!;
    if (land.cut || start.f >= land.f) continue;
    const next = keys[i + 1]?.f;
    land.f = Math.max(land.f, Math.min(start.f + 26, next !== undefined ? next - 4 : start.f + 26));
    if (next === undefined) land.f = Math.max(start.f + 6, Math.min(land.f, p.beat.frames - 3));
  }
  return keys;
}

/** A point `d` along the drops' line from the plasma point (negative: before it, toward the nozzle). */
export const onLine = (d: number): V3 => [DDIR[0] * d, DDIR[1] * d, 0];

/** A point `t` (0..1) of the way up the laser's path from under the collector to `at`. */
export const onBeam = (at: V3, t: number): V3 => lerpV(LASER_PATH.from, at, t);

/** Where the two pulses come from in the front shots (hook, squash, the loop's end): both up through the collector's
 * hole from under the vessel, the thick main pulse from its right edge and the thin pre-pulse from its left, so in a
 * close shot they meet on the drop in a V instead of one hiding the other. */
export const MAIN_FF: V3 = [0.33, -2.27, 0.12];
export const PRE_FF: V3 = [-0.22, -2.27, -0.04];

/** The flash-forward (hook frames 0..12 and the loop's last frames, `F` < 0 there): one drop at the crossing point,
 * already squashed flat by the thin red pre-pulse (fading under it), the thick main beam on its diagonal almost on it;
 * it fires at F = 3 and the pancake bursts violet-white. */
export function flashForward(F: number) {
  const at = onLine(0.0012 * F);
  const pre = 0.15 + 0.85 * k01(F, -40, 10) + 0.6 * k01(F, -8, 10);
  const dent = 0.85 * k01(F, -34, 16, (t) => 1 - Math.pow(1 - t, 2.4));
  const state = dent + (1 - dent) * k01(F, 3, 4) + 0.75 * k01(F, 7, 8, Easing.out(Easing.cubic));
  const swing = 1;
  const main = 0.3 + 0.67 * k01(F, -30, 26) + 0.03 * k01(F, 1, 2) + k01(F, 8, 12);
  const face = 0.45 * k01(F, -30, 14);
  return { at, pre, state, swing, main, face };
}

/** The two laser beams onto a drop at `at`: the pre-pulse up the axis (`pre` LaserPulse k), the main pulse from its
 * swung start (`swing` 0 off-axis .. 1 on the axis) with LaserPulse k `main`; `mainFrom` overrides that start. */
export const Beams: React.FC<{ at: V3; pre?: number; main?: number; swing?: number; power?: number; f: number; mainFrom?: V3; preFrom?: V3 }> = ({ at, pre = 0, main = 0, swing = 1, power = 1, f, mainFrom, preFrom }) => (
  <group>
    {pre > 0.005 && <LaserPulse from={preFrom ?? LASER_PATH.from} to={at} k={pre} power={0} f={f} />}
    {/* the main pulse's flare (and its point light) sits a little under the drop, never on its skin: a light on the
        chrome surface blew the frame to black */}
    {main > 0.005 && <LaserPulse from={mainFrom ?? lerpV(MAIN_FROM, LASER_PATH.from, swing)} to={[at[0], at[1] - 0.03, at[2]]} k={main} power={power} f={f} />}
  </group>
);

const DARK = { top: "#0b1226", bottom: "#020308", glow: "rgba(140,110,255,0.07)" };

/** The source world's stage: the cut-open vessel on its stand, lights, a few motes, the stream of drops. */
export const SourceStage: React.FC<{
  f: number; vessel?: EuvVesselProps; hit?: number[]; stream?: { k?: number; clear?: number; speed?: number; streak?: number } | false;
  overlay?: React.ReactNode; children?: React.ReactNode; dof?: number; bloom?: number; light?: number;
}> = ({ f, vessel, hit, stream = {}, overlay, children, dof = 0.15, bloom = 0.6, light = 0.9 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={DARK} floor={{ y: EUV.floorY, reflect: true }} bloom={bloom} dof={dof} blur={0.6} light={light} threshold={0.95} overlay={overlay}>
      <directionalLight position={[4, 8, 7]} intensity={1.6} color="#e8eeff" castShadow />
      <pointLight position={[0.7, 0.8, 1.4]} intensity={6} distance={5} color="#9fb6ff" />
      <pointLight position={[-0.9, 0.9, 0.9]} intensity={3} distance={4} color="#ffd9a8" />
      <pointLight position={[0, -0.4, 0.9]} intensity={1.2} distance={3} color="#ffcf7a" />
      <hemisphereLight args={["#5d6c96", "#121316", 0.5]} />
      <Motes f={f} spec={{ c: [0, 0.4, -1.5], r0: 3.2, r1: 8, size: 0.05, n: 60, color: "#8fa8ff" }} />
      {/* tin debris and hydrogen glow drifting in the vessel round the crossing point */}
      <Motes f={f} spec={{ c: [0, 0.1, 0], r0: 0.18, r1: 1.35, size: 0.02, n: 2600, color: "#cdbdff", seed: "tin-debris" }} opacity={0.85} spin={0.002} />
      <EuvVessel cut={1} f={f} {...vessel} hit={[...(vessel?.hit ?? []), ...(hit ?? [])]} />
      <EuvLiner />
      {stream && <DropStream f={f} size={0.022} speed={stream.speed ?? 0.012} spacing={0.2} streak={stream.streak ?? 0.4} clear={stream.clear ?? 0.22} k={stream.k ?? 1} fade={0} />}
      {children}
    </Stage3D>
  </Freeze>
);

/** The fab world's stage: the cleanroom, the cut-open scanner (its own back wall, no side wall the feed would pass
 * through), the shrunk source vessel beside its base, ceiling light strips. */
export const FabStage: React.FC<{
  f: number; scanner?: EuvScannerProps; vessel?: EuvVesselProps; cover?: number; hit?: number[]; overlay?: React.ReactNode; children?: React.ReactNode;
  vesselChildren?: React.ReactNode; dof?: number;
}> = ({ f, scanner, vessel, cover = 1, hit, overlay, children, vesselChildren, dof = 0.6 }) => {
  const wall = mat("ceramic", "#262b36");
  const cv = Math.round(cover * 20) / 20;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={EUV_CLEAN} floor="reflect" bloom={0.5} dof={dof} blur={0.8} light={0.8} overlay={overlay}>
        <directionalLight position={[-6, 9, 8]} intensity={1.5} color="#eef0ff" castShadow />
        <pointLight position={[-5, 4, 3]} intensity={18} distance={10} color="#c8b8ff" />
        <pointLight position={[2.5, 5, 4]} intensity={14} distance={10} color="#9fd8ff" />
        <hemisphereLight args={["#7d86a8", "#15161b", 0.55]} />
        {/* the cleanroom: back wall panels with light strips, ceiling light bars */}
        <mesh position={[0, 2.6, -1.4]} material={wall}><BevelGeometry args={[8.2, 5.6, 0.2]} radius={0.06} /></mesh>
        {[0.9, 2.2, 3.5].map((y) => <mesh key={y} position={[0, y, -1.28]} material={glow("#9fb8ff", 0.12)}><boxGeometry args={[7.6, 0.03, 0.02]} /></mesh>)}
        {[-3, 0, 3].map((x) => <mesh key={x} position={[x - 1, 7.2, 0.5]} material={glow("#e6ecff", 0.7)}><boxGeometry args={[2.4, 0.05, 0.3]} /></mesh>)}
        <EuvScanner housing={false} f={f} {...scanner} hit={hit} />
        {/* the front cover over the column, slid up out of the way by `cover` 1 (open) */}
        {cv < 0.99 && (
          <group position={[0, 2.65 + 5.2 * cv, 1.05]}>
            <mesh material={mat("ceramic", "#d8dce4")} castShadow><BevelGeometry args={[3.3, 4.3, 0.08]} radius={0.03} /></mesh>
            <mesh position={[0, 1.6, 0.05]} material={glow("#7fb7ff", 0.5)}><boxGeometry args={[2.6, 0.05, 0.01]} /></mesh>
          </group>
        )}
        <group position={FAB_V} scale={FAB_S}>
          <EuvVessel cut={1} f={f} {...vessel} />
          {vesselChildren}
        </group>
        <Motes f={f} spec={{ c: [-1, 3, 0], r0: 4, r1: 10, size: 0.05, n: 70, color: "#c8b8ff" }} />
        {children}
      </Stage3D>
    </Freeze>
  );
};

/** A violet wave of light along a straight segment from `a` to `b` (x-y plane): `n` round dots along a sine that
 * travels with `f`; `k` 0..1 how far along it is drawn, `lambda` its wavelength, `amp` its height. */
export const WaveLine: React.FC<{ a: V3; b: V3; k: number; f: number; lambda?: number; amp?: number; n?: number; color?: string; speed?: number; size?: number }> = ({
  a, b, k, f, lambda = 0.48, amp = 0.07, n = 150, color = "#c9a8ff", speed = 0.06, size = 0.035,
}) => {
  if (k <= 0.01) return null;
  const d: V3 = [b[0] - a[0], b[1] - a[1], 0];
  const L = Math.hypot(d[0], d[1]);
  const u: V3 = [d[0] / L, d[1] / L, 0];
  const nrm: V3 = [-u[1], u[0], 0];
  const pts: V3[] = [];
  const m = Math.round(n * c01(k));
  for (let i = 0; i < m; i++) {
    const s = (i / n) * L;
    const y = amp * Math.sin((2 * Math.PI * s) / lambda - f * speed);
    pts.push([a[0] + u[0] * s + nrm[0] * y, a[1] + u[1] * s + nrm[1] * y, 0.02]);
  }
  return <Dots3D points={pts} color={color} size={size} bright={2.2} />;
};
/** Where a crest of that wave is at frame `f`: the first crest past `s0` at frame `f0`, followed as it travels (so a
 * bracket rides the same two crests); `q` the next crest along. */
export function waveCrest(a: V3, b: V3, f: number, f0: number, s0: number, lambda = 0.48, amp = 0.07, speed = 0.06): { p: V3; q: V3 } {
  const d: V3 = [b[0] - a[0], b[1] - a[1], 0];
  const L = Math.hypot(d[0], d[1]);
  const u: V3 = [d[0] / L, d[1] / L, 0];
  const nrm: V3 = [-u[1], u[0], 0];
  // sin(2πs/λ - speed f) = 1  =>  s = λ (1/4 + speed f / 2π + j)
  const base = (t: number) => lambda * (0.25 + (t * speed) / (2 * Math.PI));
  const j = Math.ceil((s0 - base(f0)) / lambda);
  const s = base(f) + j * lambda;
  const at = (t: number): V3 => [a[0] + u[0] * t + nrm[0] * amp, a[1] + u[1] * t + nrm[1] * amp, 0.02];
  return { p: at(s), q: at(s + lambda) };
}

/** An ordinary lamp on a stand: a frosted bulb with a glowing filament, a brass socket, a rod down to the floor. */
export const Bulb: React.FC<{ at: V3; lit: number; f: number }> = ({ at, lit, f }) => {
  const q = Math.round(c01(lit) * 10) / 10;
  const flick = 1 + 0.03 * Math.sin(f * 1.9);
  return (
    <group position={at}>
      <mesh material={q > 0.05 ? glow("#ffe2a8", Math.round((0.35 + 0.5 * q) * flick * 20) / 20) : glass("#f4f1ea", { opacity: 0.45 })}><sphereGeometry args={[0.24, 32, 24]} /></mesh>
      <mesh position={[0, 0, 0]} material={glow("#fff3c8", 0.3 + 0.7 * q)}><torusGeometry args={[0.06, 0.012, 8, 20]} /></mesh>
      <mesh position={[0, -0.27, 0]} material={mat("gold", "#c9a25a")}><cylinderGeometry args={[0.1, 0.085, 0.16, 24]} /></mesh>
      <mesh position={[0, -0.38, 0]} material={mat("brushed", "#8d93a0")}><cylinderGeometry args={[0.12, 0.12, 0.06, 24]} /></mesh>
      <mesh position={[0, -0.38 - (at[1] - 0.38) / 2, 0]} material={mat("brushed", "#8d93a0")}><cylinderGeometry args={[0.025, 0.025, at[1] - 0.38, 12]} /></mesh>
      <mesh position={[0, -at[1] + 0.03, 0]} material={mat("brushed", "#6d727c")}><cylinderGeometry args={[0.3, 0.34, 0.06, 32]} /></mesh>
      {q > 0.05 && <pointLight intensity={4 * q} distance={3} color="#ffd79a" />}
    </group>
  );
};

/** The hero drop, the beams and the stream in one: used by the close shots in the source world. */
export const HeroDrop: React.FC<{ at: V3; state: number; f: number; size?: number; face?: number; seed?: string }> = ({ at, state, f, size = DROP, face = 0, seed = "v2621" }) => (
  <TinDrop state={state} size={size} at={at} face={face} f={f} seed={seed} />
);

/** Children that punch (a quick spring in scale) on each frame in `hit`. */
export const Punch: React.FC<{ f: number; hit: number[]; at?: V3; amt?: number; children: React.ReactNode }> = ({ f, hit, at = [0, 0, 0], amt = 0.08, children }) => {
  const s = 1 + amt * punch(f, hit);
  return (
    <group position={at} scale={s}>
      <group position={[-at[0], -at[1], -at[2]]}>{children}</group>
    </group>
  );
};

/** The "ILLUSTRATION" tag, top right under the corner logo's row. */
export const IllTag: React.FC = () => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    ILLUSTRATION
  </div>
);

/** A white flash over the frame for a cut on a word. */
export const CutFlash: React.FC<{ f: number; at: number; w?: number }> = ({ f, at, w = 8 }) => {
  const k = f >= at && f < at + w ? 1 - (f - at) / w : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: "#efe8ff", opacity: 0.6 * k }} /> : null;
};

export default IllTag;
