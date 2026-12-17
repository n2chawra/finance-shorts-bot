// Shared bits for v-20261217-22 (Koenigsegg's Regera and its one gear): the car turned so its length runs up the
// portrait frame (nose away from the camera), the studio, a road that slides, the word camera, tags. No figures here.
import React from "react";
import { Easing } from "remotion";
import { cue, glow, Label3D, punch, RegeraCar, RegeraPowertrain, TECH, ToothGear, xray, type CamKey, type RegeraPowertrainProps, type V3 } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export { punch, TECH };

/** World points of the car's parts once it is turned (car-local x → world -z). */
export const W = {
  gear: [0, 0.34, 1.3] as V3,
  drum: [0, 0.42, 1.0] as V3,
  engine: [0, 0.6, 0.55] as V3,
  motor: [0.58, 0.36, 1.35] as V3,
  car: [0, 0.4, 0.1] as V3,
};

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
    keys.push({ f: f0 + (s.dur ?? 24), ...pose, fov, ease: Easing.inOut(Easing.cubic) });
  });
  return keys;
}

/** The hook's opening view (animator, 2026-12-17): high behind the car, the whole hypercar in frame. */
export const TOP: Shot = { at: 0, look: [0.12, 0.3, 0.45], dir: [0.24, 0.86, 1], d: 8.4 };
/** The hook's push: the rear half of the car, the gear between the two rear wheels and their motors. */
export const REAR: Shot = { at: 0, look: [0, 0.35, 1.05], dir: [0.15, 1.6, 1], d: 6.6 };
/** The ratio / stall view: the rear of the car low in frame, the lifted-out gear pair above it. */
export const LIFT: Shot = { at: 0, look: [0, 1.05, 1.15], dir: [0.2, 0.75, 1], d: 7.0 };

/** The Regera, turned nose-away, x-rayed, its powertrain inside. */
export const Car: React.FC<{ see?: number; wheel?: number; pt?: RegeraPowertrainProps; z?: number; exhaust?: number; shake?: number }> = ({ see = 1, wheel = 0, pt = {}, z = 0, exhaust = 0, shake = 0 }) => (
  <group position={[0, shake, z]} rotation-y={Math.PI / 2}>
    <RegeraCar see={see} wheel={wheel} exhaust={exhaust} paint="#e4e1da">
      <RegeraPowertrain wheel={wheel} {...pt} />
    </RegeraCar>
  </group>
);

/** A dark floor with lane dashes sliding toward the camera by `shift` (metres), and a start line at `startZ`. */
export const Road: React.FC<{ shift?: number; startZ?: number; startLit?: number }> = ({ shift = 0, startZ, startLit = 0 }) => (
  <group>
    {Array.from({ length: 14 }, (_, i) => {
      const z = (((i * 1.6 + shift) % 22.4) + 22.4) % 22.4 - 14;
      return [-1.4, 1.4].map((x) => (
        <mesh key={`${i}${x}`} position={[x, 0.003, z]} rotation-x={-Math.PI / 2} material={glow("#d9dde5", 0.5)}><planeGeometry args={[0.08, 0.7]} /></mesh>
      ));
    })}
    {startZ !== undefined && (
      <mesh position={[0, 0.004, startZ]} rotation-x={-Math.PI / 2} material={glow("#ffffff", 0.4 + 0.5 * startLit)}><planeGeometry args={[2.6, 0.12]} /></mesh>
    )}
  </group>
);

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

/** A big readable word written on in the frame's upper third (a name, never a figure). */
export const BigWord: React.FC<{ text: string; k: number; top?: number; size?: number; color?: string }> = ({ text, k, top = 330, size = 84, color = "#ffffff" }) => {
  if (k <= 0.01) return null;
  const n = Math.max(1, Math.round(text.length * Math.min(1, k * 1.4)));
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, k * 3) }}>
      <div style={{ padding: "10px 30px", borderRadius: 14, background: "rgba(8,11,22,0.55)", border: `3px solid ${TECH.amber}`, fontFamily: "Poppins, sans-serif", fontSize: size, fontWeight: 800, letterSpacing: 6, color }}>
        {text.slice(0, n)}
      </div>
    </div>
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

/** World points of the rear wheels and their motors. */
export const WHEELS: V3[] = [[-0.86, 0.36, 1.35], [0.86, 0.36, 1.35]];

/** A thin glowing line between two points (a leader from a part to its lifted-out copy). */
export const Beam: React.FC<{ from: V3; to: V3; k: number; color?: string; r?: number }> = ({ from, to, k, color = TECH.amber, r = 0.012 }) => {
  if (k <= 0.01) return null;
  const d: V3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const len = Math.hypot(d[0], d[1], d[2]) * Math.min(1, k);
  const n = Math.hypot(d[0], d[1], d[2]) || 1;
  const mid: V3 = [from[0] + (d[0] / n) * len / 2, from[1] + (d[1] / n) * len / 2, from[2] + (d[2] / n) * len / 2];
  const h = Math.hypot(d[0], d[2]);
  return (
    <group position={mid} rotation-y={Math.atan2(d[0], d[2])}>
      <mesh rotation-x={Math.atan2(h, d[1])} material={glow(color, 0.85)}><cylinderGeometry args={[r, r, len, 8]} /></mesh>
    </group>
  );
};

/** Turns a group to face a camera direction `dir` (its +z toward the camera). */
export const faceDir = (dir: V3): [number, number, number, "YXZ"] => {
  const az = Math.atan2(dir[0], dir[2]);
  const el = Math.atan2(dir[1], Math.hypot(dir[0], dir[2]));
  return [-el, az, 0, "YXZ"];
};

/** The one gear pair lifted out big, facing the camera: the small engine gear (11 teeth, amber tick) over the big
 * wheel gear (30 teeth, cyan tick), meshing. `wheelTurn` is the big gear's angle; the small one turns 30/11 as far.
 * `k` 0..1 grows it in, `clamp` rings the big gear red (held still), `lit` glows both rims, `labels` from that frame. */
export const LiftedPair: React.FC<{ at: V3; dir: V3; k: number; wheelTurn: number; clamp?: number; lit?: number; labels?: number; ghost?: number; jitter?: number }> = ({ at, dir, k, wheelTurn, clamp = 0, lit = 0, labels, ghost = 0, jitter = 0 }) => {
  if (k <= 0.01) return null;
  const s = 0.75 * (0.4 + 0.6 * k);
  const small = -(30 / 11) * wheelTurn + Math.PI / 11 + jitter;
  return (
    <group position={at} rotation={faceDir(dir)} scale={[s, s, s]}>
      <mesh position={[0, 0.06, -0.12]} material={glow("#070b14", 0.82)}><circleGeometry args={[1.05, 48]} /></mesh>
      <ToothGear position={[0, 0.5, 0]} r={0.22} teeth={11} angle={small} width={0.1} lit={lit} color={TECH.amber} tint="#e0a85a" />
      <group position={[0, 0.5, 0.06]} rotation-z={small}><mesh position={[0, 0.1, 0]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.035, 0.17, 0.01]} /></mesh></group>
      <ToothGear position={[0, -0.32, 0]} r={0.6} teeth={30} angle={-wheelTurn} width={0.1} lit={lit} color={TECH.cyan} tint="#8fb3cc" />
      <group position={[0, -0.32, 0.06]} rotation-z={-wheelTurn}><mesh position={[0, 0.3, 0]} material={glow(TECH.cyan, 1)}><boxGeometry args={[0.035, 0.5, 0.01]} /></mesh></group>
      {clamp > 0.02 && <mesh position={[0, -0.32, 0.07]} material={glow("#ff4040", Math.round(clamp * 10) / 10)}><ringGeometry args={[0.64, 0.7, 48]} /></mesh>}
      {ghost > 0.02 && (
        <group position={[1.6 * (1 - ghost), 0, 0.12]}>
          <mesh position={[0, 0.5, 0]} material={glow("#ffd27a", 0.95)}><ringGeometry args={[0.22, 0.27, 40]} /></mesh>
          <mesh position={[0, -0.32, 0]} material={glow("#ffd27a", 0.95)}><ringGeometry args={[0.6, 0.66, 56]} /></mesh>
        </group>
      )}
      {labels !== undefined && <Label3D at={[-0.22, 0.55, 0]} offset={[-0.75, 0.15, 0]} text="ENGINE" start={labels} color={TECH.amber} px={46} />}
      {labels !== undefined && <Label3D at={[-0.55, -0.5, 0]} offset={[-0.5, -0.3, 0]} text="WHEELS" start={labels + 6} color={TECH.cyan} px={46} />}
    </group>
  );
};

/** Red rings round the two rear wheels: held still. */
export const WheelHold: React.FC<{ k: number }> = ({ k }) => (k <= 0.02 ? null : (
  <>{WHEELS.map((w, i) => <mesh key={i} position={[w[0] * 1.08, w[1], w[2]]} rotation-y={Math.PI / 2} material={glow("#ff4040", Math.round(k * 10) / 10)}><torusGeometry args={[0.42, 0.025, 8, 40]} /></mesh>)}</>
));

/** The idle shake of a running engine (a few millimetres). */
export const idleShake = (f: number, amt = 1) => amt * 0.0035 * Math.sin(f * 2.1) * Math.sin(f * 0.37 + 1);

const PROPS = { W, TOP };
export default PROPS;
