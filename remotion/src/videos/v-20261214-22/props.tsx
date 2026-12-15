// Shared bits for v-20261214-22 (how IBM's first hard drive, the disk unit of the RAMAC, found a record in its stack):
// camera anchors, the word camera, the room, the cabinet with its stack and arm. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { AccessArm, cue, glow, punch, DiskStack, diskY, OfficeRoom, RAMAC, RamacCabinet, SHOT_SIZE, type CamAnchor, type CamKey, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const WARM = { top: "#2a2620", bottom: "#6b5e4a", glow: "rgba(255,220,170,0.10)" };
export const DARK = { top: "#0d1016", bottom: "#262d38", glow: "rgba(255,200,140,0.08)" };
export const FLOOR = -RAMAC.stackBase;
export const HOT = 41;
/** the arm's height to sit between disk `i` and the one above it */
export const armAt = (i: number, gapOpen = 0) => diskY(i, i, gapOpen) + (RAMAC.pitch + 0.03 * gapOpen) / 2;

export const ANCH: Record<string, CamAnchor> = {
  plate: { look: [0.33, 0.64, 0.14], dir: [0.6, 0.2, 1], d: 3.3 },
  cabinet: { look: [0.2, 0.42, 0], dir: [0.55, 0.22, 1], d: 4.4 },
  stack3q: { look: [0.16, 0.32, 0.02], dir: [0.75, 0.3, 1], d: 2.8 },
  motor: { look: [0, 0.0, 0.05], dir: [0.45, 0.15, 1], d: 2.4 },
  stackSide: { look: [0, 0.46, 0], dir: [0.12, 0.2, 1], d: 2.5 },
  rail: { look: [0.42, 0.25, 0], dir: [1, 0.25, 0.65], d: 2.0 },
  carriage: { look: [0.5, 0.06, 0], dir: [1, 0.3, 0.7], d: 1.6 },
  railHigh: { look: [0.42, 0.45, 0], dir: [1, 0.3, 0.65], d: 2.0 },
  fork: { look: [0.42, 0.5, 0], dir: [0.7, 0.32, 1], d: 1.5 },
  forkSide: { look: [0.32, 0.5, 0], dir: [0.3, 0.15, 1], d: 1.5 },
  gap: { look: [0.12, 0.5, 0], dir: [0.55, 0.45, 1], d: 1.3 },
  head: { look: [0, 0.12, 0], dir: [0.25, 0.3, 1], d: 2.6 },
  headLow: { look: [0, 0.07, 0], dir: [0.15, 0.06, 1], d: 2.6 },
  cards: { look: [0, 0.12, 0], dir: [0.3, 0.65, 1], d: 2.6 },
  cardsClose: { look: [-0.45, 0.12, 0.24], dir: [0.45, 0.45, 1], d: 1.4 },
  card: { look: [0.2, 1.22, 0.25], dir: [0.2, 0.12, 1], d: 1.7 },
};

/** The calm word camera: like the kit's wordCamera (moves on its word, then parks), but each glide takes `glide`
 * frames (1.2 s) with a gentle ease, so a size change reads as a dolly, never a jump. */
export function camKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor> = ANCH, glide = 36): CamKey[] {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const list = (cams.length ? cams : [{ sec: 0, size: "medium" as const }])
    .map((c, i) => ({ ...c, f: c.at ? at(c.at, 20 + i * 30) : Math.round((c.sec ?? 0) * 30) }))
    .sort((a, b) => a.f - b.f);
  const names = Object.keys(anchors);
  const keys: CamKey[] = [];
  let yaw = 0, on = names[0]!;
  list.forEach((c, i) => {
    const prevOn = on;
    on = c.on && anchors[c.on] ? c.on : on;
    yaw = c.move === "orbit" && on === prevOn ? yaw + 0.12 : 0;
    const a = anchors[on]!;
    const l = Math.hypot(...a.dir) || 1;
    const [x, y, z] = [a.dir[0] / l, a.dir[1] / l, a.dir[2] / l];
    const d = a.d * SHOT_SIZE[c.size];
    const co = Math.cos(yaw), si = Math.sin(yaw);
    const pose = { pos: [a.look[0] + (x * co + z * si) * d, a.look[1] + y * d, a.look[2] + (-x * si + z * co) * d] as [number, number, number], look: a.look };
    if (i === 0) { keys.push({ f: 0, ...pose, fov: 38 }); return; }
    const prev = keys[keys.length - 1]!;
    const f0 = Math.max(c.f - 4, prev.f + 1);
    const next = list[i + 1]?.f;
    const land = next !== undefined ? Math.min(f0 + glide, Math.max(f0 + 10, next - 6)) : f0 + glide;
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov: 38 });
    keys.push({ f: land, ...pose, fov: 38, ease: Easing.bezier(0.45, 0, 0.25, 1) });
  });
  return keys;
}

export type RigProps = {
  f: number; see?: number; spin?: number; hot?: number; gapOpen?: number; track?: number; spots?: number; lit?: number;
  armY?: number; reach?: number; armLit?: number; air?: number; hit?: number | number[]; room?: boolean; cabinet?: boolean; ghost?: number;
};

/** The IBM disk unit in its room: cabinet, stack on its spindle, the access arm on its rail. */
export const Rig: React.FC<RigProps> = ({ f, see = 0, spin = 0, hot = -1, gapOpen = 0, track = 0, spots = 0, lit = 0, armY = 0.04, reach = 0, armLit = 0, air = 0, hit, room = true, cabinet = true, ghost = 0 }) => (
  <group>
    {room && <group position={[0, FLOOR, 0]}><OfficeRoom /></group>}
    {cabinet && <RamacCabinet see={see} f={f} hit={hit} />}
    <DiskStack spin={spin} hot={hot} gapOpen={gapOpen} track={track} spots={spots} lit={lit} f={f} rims ghostAbove={ghost} />
    <AccessArm y={armY} reach={reach} lit={armLit} air={air} f={f} hit={hit} glowBox={false} fingers={1.6} />
  </group>
);

/** "ILLUSTRATION", top centre, readable size. */
export const RecTag: React.FC<{ top?: number; text?: string }> = ({ top = 230, text = "ILLUSTRATION" }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      {text}
    </div>
  </div>
);
export default ANCH;

/** Wraps a thing so it jolts on its hit frames (the spoken words that act on it). */
export const Hit: React.FC<{ f: number; hit: number | number[]; amount?: number; children: React.ReactNode }> = ({ f, hit, amount = 0.04, children }) => {
  const s = 1 + amount * punch(f, hit);
  return <group scale={[s, s, s]}>{children}</group>;
};

/** Speed streaks on the top disk: three short glowing arcs that ride round with it (an illustration of how fast it
 * turns; brighter the faster). */
export const SpeedArcs: React.FC<{ y: number; spin: number; k: number; color?: string }> = ({ y, spin, k, color = "#fff2d8" }) =>
  k > 0.02 ? (
    <group position={[0, y, 0]} rotation-y={spin}>
      {[0, 2.1, 4.2].map((a, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} rotation-z={a} material={glow(color, 0.75 * k)}>
          <ringGeometry args={[0.2 + 0.03 * i, 0.208 + 0.03 * i, 32, 1, 0, 0.9 + 0.5 * k]} />
        </mesh>
      ))}
    </group>
  ) : null;

/** A white label plate hanging from the cabinet's top cap on two rods (the count goes on it). */
export const HangPlate: React.FC<{ at: [number, number, number]; w?: number; h?: number; drop?: number }> = ({ at, w = 0.36, h = 0.13, drop = 1 }) => {
  const top = 1.0;
  const y = top - (top - at[1]) * Math.min(1, Math.max(0, drop));
  return (
    <group>
      {[-1, 1].map((s) => <mesh key={s} position={[at[0] + s * w * 0.35, (top + y) / 2, at[2]]}><cylinderGeometry args={[0.004, 0.004, Math.max(0.001, top - y), 6]} /><meshStandardMaterial color="#9aa0a6" metalness={0.7} roughness={0.35} /></mesh>)}
      <mesh position={[at[0], y, at[2]]}><boxGeometry args={[w, h, 0.01]} /><meshStandardMaterial color="#1c2430" roughness={0.55} /></mesh>
    </group>
  );
};
