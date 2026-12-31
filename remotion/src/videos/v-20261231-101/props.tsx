// Shared bits for v-20261231-101 (a Thunderbirds F-16 pilot ejects 140 feet above the ground): the jet at the origin in
// metres (nose +x, nose-high and sinking), the high-desert airfield `alt` metres below it (the ground rises as it comes
// down), an air show crowd line along the runway, the seat with its rocket and parachute, and the camera anchors.
// Geometry and timing only: every figure comes from params.fig.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Easing, Freeze, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, PuffDeck, xray, Stage3D, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";
import { Airbase, Chute, EjectSeat, Glow, Pilot, SeatRails } from "../../three/daylight/ejection";
import { F16, F16Jet } from "../../three/daylight/f16";
import { Visitor } from "../../three/daylight/blackbirdramp";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** a thing acting on its word: a short damped jolt after each `hit` frame (0 at rest) */
export function bump(f: number, hit?: number | number[]): number {
  const hs = hit === undefined ? [] : Array.isArray(hit) ? hit : [hit];
  return hs.reduce((s, h) => { const t = f - h; return t < 0 || t > 24 ? s : s + Math.sin(t * 0.7) * Math.exp(-t / 7); }, 0);
}

/** the jet's height above the field when he pulls the handle (m): about the story's figure, drawn, never printed */
export const EJECT_ALT = 43;
/** the jet's nose-high attitude as it mushes down (radians) */
export const NOSE = 0.32;

/** a point of the jet's frame in the world, with the jet at `at` pitched `nose` (rotation about z) */
export function jetPoint(p: V3, nose = NOSE, at: V3 = [0, 0, 0]): V3 {
  const c = Math.cos(nose), s = Math.sin(nose);
  return [at[0] + p[0] * c - p[1] * s, at[1] + p[0] * s + p[1] * c, at[2] + p[2]];
}
/** the seat's pan in the jet frame */
export const SEAT: V3 = [F16.cockpit, F16.hip, 0];
/** the seat in the world after rising `up` metres along the rails (tilted back with the jet) */
export function seatAt(up: number, nose = NOSE, at: V3 = [0, 0, 0]): V3 {
  // the rails lean back about 17° from the jet's vertical
  const lean = 0.3;
  return jetPoint([SEAT[0] - Math.sin(lean) * up, SEAT[1] + Math.cos(lean) * up, 0], nose, at);
}

/** Anchors with the jet at the origin (nose +x, the near side +z, the crowd far off toward -z). */
export const A: Record<string, CamAnchor> = {
  jet: { look: [0.5, 1.6, 0], dir: [0.42, 0.12, 0.9], d: 30 },
  field: { look: [0, -14, 0], dir: [0.3, 0.2, 0.93], d: 46 },
  cockpit: { look: jetPoint([F16.cockpit, F16.hip + 0.6, 0]), dir: [0.35, 0.35, 0.87], d: 20 },
  crowd: { look: [-10, -18, -30], dir: [0.15, 0.3, 0.95], d: 60 },
  fuselage: { look: jetPoint([F16.cockpit - 0.6, F16.hip, 0]), dir: [0.2, 0.25, 0.95], d: 20 },
  rocket: { look: jetPoint([F16.cockpit, F16.hip - 0.3, 0]), dir: [0.45, 0.12, 0.9], d: 14 },
  pole: { look: [14, -20, 10], dir: [0.2, 0.1, 0.98], d: 50 },
  seat: { look: seatAt(18), dir: [0.5, 0.15, 0.85], d: 12 },
  climb: { look: seatAt(10), dir: [0.6, 0.1, 0.8], d: 22 },
  pack: { look: seatAt(19.2), dir: [-0.5, 0.25, 0.83], d: 10 },
  ground: { look: seatAt(14), dir: [0.3, 0.6, 0.74], d: 22 },
  ghost: { look: jetPoint([F16.cockpit, F16.hip - 8, 3]), dir: [0.4, 0.1, 0.9], d: 22 },
  pilot: { look: [0, 12, 0], dir: [0.5, 0.1, 0.86], d: 16 },
  chute: { look: [0, 17, 0], dir: [0.5, 0.0, 0.87], d: 20 },
};

/** params.camera → Camera3D keys (the kit's word camera). */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor> = A, cams?: WordCam[], fov = 38): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  return wordCamera(p.beat.events, list, anchors, 30, fov);
}

/** The air show crowd line: a fence along the runway at z = `z` with people behind it, some kids on shoulders. */
export const CrowdLine: React.FC<{ z?: number; n?: number; x0?: number; span?: number; look?: number; point?: number; f?: number; hit?: number | number[] }> = ({ f = 0, hit, z = -40, n = 26, x0 = -60, span = 120, look = 0, point = 0 }) => {
  const people = useMemo(() => Array.from({ length: n }, (_, i) => ({
    x: x0 + (i / (n - 1)) * span + (random(`cr-x${i}`) - 0.5) * 3, dz: -1.2 - random(`cr-z${i}`) * 3,
    coat: ["#365f8c", "#b8483a", "#e2c25a", "#3f7a52", "#efefe8", "#2b3c5a"][i % 6]!, kid: random(`cr-k${i}`) < 0.25,
  })), [n, x0, span]);
  return (
    <group position={[0, 0, z]}>
      {/* the fence: posts and two rails */}
      {Array.from({ length: Math.round(span / 3) + 1 }, (_, i) => (
        <mesh key={i} position={[x0 + i * 3, 0.55, 0]} castShadow><boxGeometry args={[0.08, 1.1, 0.08]} /><meshStandardMaterial color="#9aa0a4" roughness={0.5} metalness={0.6} /></mesh>
      ))}
      {[0.5, 1.05].map((y) => <mesh key={y} position={[x0 + span / 2, y, 0]}><boxGeometry args={[span, 0.05, 0.04]} /><meshStandardMaterial color="#c5cacd" roughness={0.4} metalness={0.7} /></mesh>)}
      {people.map((q, i) => (
        <group key={i} position={[q.x, 0.05 * Math.max(0, bump(f - (i % 4), hit)), q.dz]} rotation-y={Math.PI / 2 + look}>
          <Visitor coat={q.coat} kid={q.kid} point={i % 5 === 0 ? point : 0} />
        </group>
      ))}
    </group>
  );
};

/** The high-desert airfield on a clear afternoon, the ground `alt` metres below the jet (at the origin). */
export const FieldStage: React.FC<{ f: number; alt: number; slide?: number; zs?: number; crowd?: boolean; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number }> = ({
  f, alt, slide = 0, zs = 0, crowd = true, overlay, children, dof = 0.08,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#3f78bd", bottom: "#dfe9f2", glow: "rgba(255,226,180,0.12)" }} floor={false} bloom={0.4} dof={dof} blur={0.5} light={0.5}
      threshold={0.95} fog={{ color: "#e8dcc6", near: 220, far: 1400 }} shadowBox={30} overlay={overlay}>
      <directionalLight position={[-30, 26, 22]} intensity={1.4} color="#fff0d8" castShadow />
      <hemisphereLight args={["#a9c8ec", "#7a6a4c", 0.6]} />
      <group position={[-slide, -alt, -zs]}>
        <Airbase f={f} />
        {crowd && <CrowdLine />}
      </group>
      {/* fair-weather cumulus far off and high */}
      <PuffDeck f={f} speed={0.12} y={120} z0={-1000} zSpan={300} span={2600} n={28} size={10} opacity={1} stretch={1.6} tint="#ffffff" shade="#dfe4ea" />
      {children}
    </Stage3D>
  </Freeze>
);

/** The jet as it mushes down nose-high; the seat (with the pilot) sits in it until it leaves. `rise` metres up the rails. */
export const Jet: React.FC<{ f: number; at?: V3; nose?: number; roll?: number; yaw?: number; canopy?: number; see?: number; burner?: number;
  seat?: boolean; pull?: number; rocket?: number; rise?: number; rails?: number; hit?: number | number[]; children?: React.ReactNode }> = ({
  f, hit, at = [0, 0, 0], nose = NOSE, roll = 0, yaw = 0, canopy = 0, see = 0, burner = 0.6, seat = true, pull = 0, rocket = 0, rise = 0, rails = 0, children,
}) => (
  <group position={[at[0], at[1] + 0.25 * bump(f, hit), at[2]]} rotation={[roll + 0.02 * bump(f, hit), yaw, nose]}>
    <F16Jet f={f} canopy={canopy} see={see} burner={burner} gear={0}>
      {see > 0.05 && <SeatRails glow={rails} />}
      {seat && (
        <group position={[SEAT[0] - Math.sin(0.3) * rise, SEAT[1] + Math.cos(0.3) * rise, 0]} rotation-z={0.3}>
          <EjectSeat f={f} pull={pull} rocket={rocket} detail />
        </group>
      )}
    </F16Jet>
    {children}
  </group>
);

/** The seat flying free in the world at `at`, tipped `tip` radians, rocket `rocket`, its pack's lines `lines` 0..1 out. */
export const FreeSeat: React.FC<{ f: number; at: V3; tip?: number; rocket?: number; pilot?: boolean; lit?: number; smoke?: number; hit?: number | number[] }> = ({ f, hit, at, tip = 0.3, rocket = 0, pilot = true, lit = 0, smoke = 0 }) => (
  <group position={at} rotation-z={tip + 0.08 * bump(f, hit)}>
    <EjectSeat f={f} rocket={rocket} pilot={pilot} detail />
    {lit > 0.02 && <Glow at={[-0.26, 1.24, 0]} s={1.4 * lit} color="#ff7a1a" o={0.85} />}
    {smoke > 0.02 && Array.from({ length: 14 }, (_, i) => (
      <mesh key={i} position={[-0.1 - i * 0.05, -0.6 - i * 1.1, 0]}>
        <sphereGeometry args={[0.35 + i * 0.09, 10, 8]} />
        <meshStandardMaterial color="#efe9e0" roughness={1} transparent opacity={smoke * 0.5 * (1 - i / 14)} depthWrite={false} />
      </mesh>
    ))}
  </group>
);

/** The pilot hanging under his open canopy at `at` (the harness point); `open` 0..1, `sway` radians. */
export const Hanging: React.FC<{ f: number; at: V3; open: number; sway?: number; r?: number; ghost?: boolean; seat?: boolean; hit?: number | number[] }> = ({ f, hit, at, open, sway = 0, r = 4.2, ghost = false, seat = false }) => (
  <group position={at} rotation-z={sway + 0.06 * bump(f, hit)}>
    <group position={[0, 7.5 - 2.5 * (1 - open), 0]}>
      <Chute open={open} r={r} to={[0, -(7.5 - 2.5 * (1 - open)) + 1.3, 0]} a="#f4f4f0" b={ghost ? "#c9d6e2" : "#ff7a1a"} f={f} />
    </group>
    {seat ? (
      <group position={[0, -0.2, 0]}>
        <EjectSeat f={f} pilot hang={1} detail={false} />
      </group>
    ) : (
      <group position={[0, -0.02, 0]}><Pilot hang={1} detail /></group>
    )}
  </group>
);

export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** a camera key framing `look` from direction `dir` at distance `d` */
export function shot(f: number, look: V3, dir: V3, d: number, fov = 38, more: Partial<CamKey> = {}): CamKey {
  const l = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  return { f, pos: [look[0] + (dir[0] / l) * d, look[1] + (dir[1] / l) * d, look[2] + (dir[2] / l) * d], look, fov, ...more };
}

type Node3 = { traverse: (cb: (n: { isMesh?: boolean; material?: unknown }) => void) => void };
/** Children drawn pale and see-through (an illustration, not the real event): every mesh's material is swapped for
 * the kit's x-ray shell; the kit's shared materials are never changed. */
export const Ghostly: React.FC<{ strength?: number; color?: string; children?: React.ReactNode }> = ({ strength = 1.3, color = "#eaf3ff", children }) => {
  const ref = useRef<Node3>(null);
  const pale = useMemo(() => xray(color, strength), [color, strength]);
  useLayoutEffect(() => {
    ref.current?.traverse((n) => { if (n.isMesh && n.material !== pale) n.material = pale; });
  });
  return <group ref={ref as never}>{children}</group>;
};

/** A short white flash on a cut (frames `at`), so a cut on a word reads as a cut, not a jump. */
export const CutFlash: React.FC<{ f: number; at: number[] }> = ({ f, at }) => {
  const o = at.reduce((s, a) => Math.max(s, f >= a ? Math.max(0, 1 - (f - a) / 7) : 0), 0);
  return o > 0 ? <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: 0.55 * o }} /> : null;
};

/** The "ILLUSTRATION" tag, top right under the logo's row. */
export const IllTag: React.FC = () => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(12,47,85,0.55)", border: "2px solid rgba(255,255,255,0.5)", fontFamily: "Anton, Poppins, sans-serif", fontSize: 44, letterSpacing: 3, color: "#f4f7fb" }}>
    ILLUSTRATION
  </div>
);

export default Jet;
