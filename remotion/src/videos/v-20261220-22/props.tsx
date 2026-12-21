// Shared bits for v-20261220-22 (ASML's High NA scanner, the mask and wafer stages scanning in opposite directions):
// the cut-open scanner in a cleanroom, the stages' slam profile, the word camera, arrows, tags. No figures here.
import React from "react";
import { Easing } from "remotion";
import { cue, glow, LITHO, LITHO_STOP, MirrorColumn, punch, ReticleStage, ScannerHousing, TECH, WaferStage, type CamKey, type V3 } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export { punch, TECH };

/** The slam profile: -1..1, dwelling at each end (stop dead) and fast through the middle; `period` frames per round trip. */
export const slam = (f: number, period = 40, phase = 0) => {
  const s = Math.sin((f / period) * Math.PI * 2 + phase);
  return Math.tanh(3 * s) / Math.tanh(3);
};
/** Its speed sign (+1 moving right, -1 left), for arrows and blur. */
export const slamDir = (f: number, period = 40, phase = 0) => Math.sign(Math.cos((f / period) * Math.PI * 2 + phase));

export const MASK: V3 = [0, LITHO.maskY + 0.3, 0];
export const WAF: V3 = [0, LITHO.waferY, 0];
export const COL: V3 = [0, 2.5, 0];

export type Shot = { at: number; look: V3; dir: V3; d: number; dur?: number };
export const poseOf = (s: Shot): { pos: V3; look: V3 } => {
  const l = Math.hypot(s.dir[0], s.dir[1], s.dir[2]) || 1;
  return { pos: [s.look[0] + (s.dir[0] / l) * s.d, s.look[1] + (s.dir[1] / l) * s.d, s.look[2] + (s.dir[2] / l) * s.d], look: s.look };
};
/** The word camera: the first shot from frame 0, each later one a single eased glide started on its word, then parked. */
export function glide(shots: Shot[], fov = 38): CamKey[] {
  const keys: CamKey[] = [];
  shots.forEach((s, i) => {
    const pose = poseOf(s);
    if (i === 0) { keys.push({ f: 0, ...pose, fov }); return; }
    const prev = keys[keys.length - 1]!;
    const f0 = Math.max(s.at, prev.f + 1);
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov });
    keys.push({ f: f0 + (s.dur ?? 22), ...pose, fov, ease: Easing.inOut(Easing.cubic) });
  });
  return keys;
}
/** The whole cut-open scanner from its +x end, high: the stages' tracks run away into depth, so the mask stage's
 * whole track, the mirror column and the wafer stage all fit the tall frame. */
export const WHOLE: Shot = { at: 0, look: [0.4, 3.25, 0], dir: [1, 0.42, 0.6], d: 12.6 };
/** The hook's frame: down the mask stage's track from its near end stop, the carriage big, the column below. */
export const OPENING: Shot = { at: 0, look: [1.5, 4.15, 0], dir: [1, 0.4, 0.38], d: 7.0 };
/** The two stages pulled out on a bench, seen from the front (gauges). */
export const FRONT: Shot = { at: 0, look: [0, 2.6, 0.4], dir: [0.22, 0.28, 1], d: 10.8 };
/** Above the mask stage, looking down its track (payoff). */
export const TOPMASK: Shot = { at: 0, look: [0, LITHO.maskY + 0.3, 0], dir: [0.25, 1.5, 0.55], d: 6.8 };
/** The y rotation that turns a +z-facing dial toward a camera along `dir`. */
export const faceY = (dir: V3) => Math.atan2(dir[0], dir[2]);

/** The scanner as one piece: housing, the mask stage at `mx`, the mirrors, the wafer stage at `wx`. */
export const Scanner: React.FC<{ mx: number; wx: number; slit?: number; beam?: number; mirrors?: (i: number) => number; printed?: number; chips?: number; maskLit?: number; shake?: number; wshake?: number; stop?: number; blur?: number; f?: number; hit?: number | number[]; whit?: number | number[]; narrow?: number; housing?: boolean; column?: boolean }> = ({
  mx, wx, slit = 0, beam = 0, mirrors, printed = 0, chips = 0, maskLit = 0.6, shake = 0, wshake = 0, stop = 0, blur = 0, f = 0, hit, whit, narrow = 1, housing = true, column = true,
}) => (
  <group>
    {housing && <ScannerHousing open />}
    <ReticleStage x={mx} slit={slit} lit={maskLit} shake={shake} blur={blur} f={f} hit={hit} />
    {column && <MirrorColumn beam={beam} lit={mirrors} narrow={narrow} />}
    <WaferStage x={wx} printed={printed} chips={chips} shake={wshake} stop={stop} f={f} hit={whit} />
  </group>
);

/** A glowing arrow from `at` along `dir` (x-y), `len` long, drawn on by `k`. */
export const Arrow: React.FC<{ at: V3; dir: [number, number]; len?: number; k: number; color?: string; r?: number }> = ({ at, dir, len = 0.6, k, color = TECH.cyan, r = 0.04 }) => {
  if (k <= 0.02) return null;
  const a = Math.atan2(dir[1], dir[0]) - Math.PI / 2;
  const L = len * Math.min(1, k);
  return (
    <group position={at} rotation-z={a}>
      <mesh position={[0, L / 2, 0]} material={glow(color, 0.9)}><cylinderGeometry args={[r, r, L, 10]} /></mesh>
      <mesh position={[0, L + r * 2, 0]} material={glow(color, 0.95)}><coneGeometry args={[r * 2.6, r * 5, 14]} /></mesh>
    </group>
  );
};

/** A bracket along x from `x0` to `x1` at `at` (y, z), drawn on by `k`. */
export const BracketX: React.FC<{ x0: number; x1: number; y: number; z: number; k: number; color?: string }> = ({ x0, x1, y, z, k, color = TECH.white }) => {
  if (k <= 0.02) return null;
  const w = (x1 - x0) * Math.min(1, k);
  return (
    <group position={[x0, y, z]}>
      <mesh position={[w / 2, 0, 0]} material={glow(color, 0.95)}><boxGeometry args={[w, 0.035, 0.035]} /></mesh>
      <mesh position={[0, -0.08, 0]} material={glow(color, 0.95)}><boxGeometry args={[0.035, 0.2, 0.035]} /></mesh>
      {k > 0.95 && <mesh position={[x1 - x0, -0.08, 0]} material={glow(color, 0.95)}><boxGeometry args={[0.035, 0.2, 0.035]} /></mesh>}
    </group>
  );
};

const BigTag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", top: 210, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      {text}
    </div>
  </div>
);
export const RecTag: React.FC = () => <BigTag text="3D RECREATION" />;
export const IllTag: React.FC = () => <BigTag text="ILLUSTRATION" />;

/** The near (+x) end stop of the mask track flaring amber as the carriage hits it: `k` 0..1. */
export const StopFlare: React.FC<{ k: number; side?: 1 | -1; y?: number }> = ({ k, side = 1, y = LITHO.maskY }) =>
  k > 0.04 ? <mesh position={[side * LITHO_STOP, y + 0.22, 0]} material={glow(TECH.amber, Math.round((0.15 + 0.6 * k) * 10) / 10)}><boxGeometry args={[0.1, 0.3, 1.74]} /></mesh> : null;
/** How hard the carriage is against an end stop right now (0..1), for flares and shudders. */
export const atStop = (f: number, period: number, side: 1 | -1 = 1, phase = 0) => {
  const s = slam(f, period, phase) * side;
  return Math.max(0, (s - 0.9) / 0.1);
};
/** A white flash over the frame for a cut on a word. */
export const CutFlash: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const k = f >= at && f < at + 8 ? 1 - (f - at) / 8 : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: "#e8ecff", opacity: 0.55 * k }} /> : null;
};

export const CLEAN = { top: "#1a1f33", bottom: "#05060c", glow: "rgba(180,140,255,0.10)" };

const PROPS = { MASK, WAF };
export default PROPS;
