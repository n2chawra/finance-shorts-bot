// Shared bits for v-20261220-21 (the iPhone's sensor-shift stabilisation): the phone held up in a hand on a night
// street, its shake and the sensor's counter-move, the word camera, arrows, tags. No figures here.
import React from "react";
import { Easing } from "remotion";
import { cue, glow, IP, punch, TECH, type CamKey, type V3 } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export { punch, TECH };

/** Where the phone stands (its centre) and its bump in world space. */
export const P: V3 = [0, 2.0, 0];
export const BUMP: V3 = [P[0] + IP.bump[0], P[1] + IP.bump[1], IP.t / 2 + 0.04];
export const SENSOR_W: V3 = [P[0] + IP.bump[0] + IP.lenses[0]![0], P[1] + IP.bump[1] + IP.lenses[0]![1], IP.t / 2];

/** The hand's shake: small tilts [about x, about z] in radians, `amt` scales it; seeded by phase only. */
export const shakeOf = (f: number, amt = 1): [number, number] => [
  amt * (0.035 * Math.sin(f * 0.43) + 0.015 * Math.sin(f * 1.31 + 0.7)),
  amt * (0.05 * Math.sin(f * 0.37 + 1.1) + 0.02 * Math.sin(f * 1.07)),
];
/** The sensor's counter-move for a shake: the opposite way, in the phone's frame (world units, `gain`). */
export const counterOf = (s: [number, number], gain = 1.1): [number, number] => [-s[1] * gain, s[0] * gain];

export type Shot = { at: number; look: V3; dir: V3; d: number; dur?: number };
const poseOf = (s: Shot): { pos: V3; look: V3 } => {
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

/** The hook's frame: three-quarter from behind the phone's back, phone and hand whole. */
export const OPEN: Shot = { at: 0, look: [P[0] - 0.05, P[1] - 0.2, 0], dir: [0.32, 0.12, 1], d: 6.4 };
/** Close on the bump. */
export const BUMPSHOT: Shot = { at: 0, look: [BUMP[0], BUMP[1], BUMP[2]], dir: [0.22, 0.1, 1], d: 2.5 };

/** A glowing arrow from `at` pointing along `dir` (unit-ish, in x-y), `len` long, drawn on by `k`. */
export const Arrow: React.FC<{ at: V3; dir: [number, number]; len?: number; k: number; color?: string; r?: number }> = ({ at, dir, len = 0.6, k, color = "#ff4d4d", r = 0.035 }) => {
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

/** Wraps a thing the line names: a quick punch of scale on each hit frame. */
export const Punch: React.FC<{ f: number; hit: number | number[]; at?: V3; amount?: number; children: React.ReactNode }> = ({ f, hit, at = [0, 0, 0], amount = 0.05, children }) => {
  const s = 1 + amount * punch(f, hit);
  return (
    <group position={at}>
      <group scale={[s, s, s]}>
        <group position={[-at[0], -at[1], -at[2]]}>{children}</group>
      </group>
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
export const ScaleTag: React.FC = () => <BigTag text="NOT TO SCALE" />;

/** A big readable word written on in the frame's upper third (a name, never a figure). */
export const BigWord: React.FC<{ text: string; k: number; top?: number; size?: number; color?: string }> = ({ text, k, top = 330, size = 80, color = "#ffffff" }) => {
  if (k <= 0.01) return null;
  const n = Math.max(1, Math.round(text.length * Math.min(1, k * 1.4)));
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, k * 3) }}>
      <div style={{ padding: "10px 30px", borderRadius: 14, background: "rgba(8,11,22,0.55)", border: `3px solid ${TECH.cyan}`, fontFamily: "Poppins, sans-serif", fontSize: size, fontWeight: 800, letterSpacing: 6, color }}>
        {text.slice(0, n)}
      </div>
    </div>
  );
};

/** The night backdrop colours. */
export const NIGHT = { top: "#0b1430", bottom: "#03050b", glow: "rgba(255,190,110,0.08)" };

const PROPS = { P, BUMP };
export default PROPS;
