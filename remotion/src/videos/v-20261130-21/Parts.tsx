// Parts: what this video's beats share. A maglev in its U-shaped guideway (the kit's MaglevTrain and
// Guideway, remotion/src/three/Maglev.tsx), the night look, a glowing air gap under the floating train,
// a camera that tracks beside the train, field lines between a magnet and a coil. No figures here.
// Units: the guideway runs along x (nose toward +x), y is up, the guideway floor is y = 0.
import React from "react";
import { Easing } from "remotion";
import { cue, glow, GlowLine, Guideway, MAGLEV, MaglevTrain, maglevBase, mat, rnd, TECH, type V3 } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const q = (x: number, n = 10) => Math.round(x * n) / n;

export const NIGHT = { top: "#0d1a33", bottom: "#02040a", glow: "rgba(80,160,255,0.14)" };
export const NIGHT_FOG = { color: "#060d1c", near: 14, far: 70 };
export const CYAN = TECH.cyan;

/** The hook's first framing, which the loop beat ends on: wide, ahead and above the nose, the train coming. */
export const HOOK_POS: V3 = [4.6, 2.4, 3.2];
export const HOOK_LOOK: V3 = [-3.0, 0.9, 0];

/** The glowing band of air between the floating train and the guideway floor. */
export const AirGap: React.FC<{ x0: number; x1: number; lift: number; k?: number }> = ({ x0, x1, lift, k = 1 }) => {
  const h = maglevBase(lift) - 0.03;
  if (h <= 0.05 || k <= 0.01) return null;
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, h / 2, 0]} material={glow(CYAN, q(0.22 * k))}>
        <boxGeometry args={[x1 - x0, h, MAGLEV.w * 0.86]} />
      </mesh>
      <mesh position={[(x0 + x1) / 2, 0.012, 0]} rotation-x={-Math.PI / 2} material={glow(CYAN, q(0.55 * k))}>
        <planeGeometry args={[x1 - x0, 0.05]} />
      </mesh>
    </group>
  );
};

/** Night countryside under the guideway: dark fields, a scatter of house and street lights, low hills of dark
 * blocks, re-centred in whole steps around `cx` so it stays put in the world. */
export const NightLand: React.FC<{ cx: number }> = ({ cx }) => {
  const base = Math.round(cx / 20) * 20;
  return (
    <group position={[base, 0, 0]}>
      <mesh position={[0, -0.25, 0]} rotation-x={-Math.PI / 2} material={glow("#070c18", 1)}>
        <planeGeometry args={[160, 120]} />
      </mesh>
      {Array.from({ length: 220 }, (_, i) => {
        const x = (rnd("lights", i) - 0.5) * 120;
        const zr = rnd("lights", i + 300);
        const z = (zr < 0.5 ? -1 : 1) * (2.2 + rnd("lights", i + 600) * 40);
        const warm = rnd("lights", i + 900) > 0.35;
        return (
          <mesh key={i} position={[x, -0.18, z]} material={glow(warm ? "#ffc878" : "#9fd0ff", 0.9)}>
            <boxGeometry args={[0.12, 0.08, 0.12]} />
          </mesh>
        );
      })}
      {Array.from({ length: 40 }, (_, i) => {
        const x = (rnd("houses", i) - 0.5) * 120;
        const z = (rnd("houses", i + 50) < 0.5 ? -1 : 1) * (3 + rnd("houses", i + 100) * 25);
        const h = 0.4 + rnd("houses", i + 150) * 0.8;
        return (
          <group key={i} position={[x, -0.25 + h / 2, z]}>
            <mesh material={glow("#141c2e", 1)}><boxGeometry args={[1.0, h, 0.8]} /></mesh>
            <mesh position={[0, 0.05, 0.41]} material={glow("#ffd59a", 1)}><boxGeometry args={[0.18, 0.14, 0.01]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** The guideway with the train in it at nose x `nx`; lights for night. */
export const Run: React.FC<{
  nx: number; lift?: number; gear?: number; spin?: number; ghost?: number; magnets?: number; see?: number;
  lev?: (x: number) => number; pole?: (x: number) => number; length?: number; centre?: number; gap?: number; lamps?: boolean; coils?: boolean; cars?: number; open?: boolean; body?: boolean;
}> = ({ open = false, body = true, nx, lift = 1, gear = 0, spin = 0, ghost = 0, magnets = 0.3, see = 0, lev, pole, length = 60, centre = 0, gap = 1, lamps = true, coils = true, cars = 3 }) => (
  <group>
    {lamps && <NightLand cx={nx} />}
    <Guideway position={[centre, 0, 0]} length={length} see={see} lamps={lamps} coils={coils} open={open}
      lev={lev ? (x) => lev(x + centre) : undefined} pole={pole ? (x) => pole(x + centre) : undefined} />
    <group position={[nx, 0, 0]}>
      <MaglevTrain cars={cars} lift={lift} gear={gear} spin={spin} ghost={ghost} magnets={magnets} body={body} />
    </group>
    <AirGap x0={nx - 1.7 - cars * 3.28} x1={nx - 1.2} lift={lift} k={gap} />
    <directionalLight position={[6, 10, 6]} intensity={lamps ? 0.5 : 1.2} color="#cfe0ff" castShadow />
    <pointLight position={[nx + 2, 2.5, 3]} intensity={lamps ? 4 : 10} color="#9fd0ff" distance={12} />
  </group>
);

/** Field lines: arcs from a magnet face (`a`) to a coil (`b`), `k` 0..1 drawn, flowing. */
export const FieldLines: React.FC<{ a: V3; b: V3; k: number; f: number; color?: string; n?: number }> = ({ a, b, k, f, color = CYAN, n = 3 }) => {
  if (k <= 0.01) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const bow = 0.12 + i * 0.1;
        const pts: V3[] = Array.from({ length: 16 }, (_, j) => {
          const u = j / 15;
          const y = a[1] + (b[1] - a[1]) * u + Math.sin(Math.PI * u) * bow * (i % 2 ? 1 : -1);
          return [a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u];
        });
        return <GlowLine key={i} points={pts} color={color} width={3} k={k} dashed dash={0.06} gap={0.04} flow={f * 0.01} opacity={0.9} />;
      })}
    </group>
  );
};

export type CamShot = { at: number; pos: V3; look: V3; fov?: number };
/** The camera pose at frame f: each shot starts on its frame and eases in from the previous one over `blend`
 * frames (`blend` 0 on a shot = a cut). Poses may follow the train (computed from f by the caller). */
export function camAt(f: number, shots: (CamShot & { blend?: number })[]): { pos: V3; look: V3; fov: number } {
  let pos = shots[0]!.pos, look = shots[0]!.look, fov = shots[0]!.fov ?? 35;
  for (let i = 1; i < shots.length; i++) {
    const s = shots[i]!;
    if (f < s.at) break;
    const b = s.blend ?? 14;
    const t = b <= 0 ? 1 : k01(f, s.at, b);
    pos = [pos[0] + (s.pos[0] - pos[0]) * t, pos[1] + (s.pos[1] - pos[1]) * t, pos[2] + (s.pos[2] - pos[2]) * t];
    look = [look[0] + (s.look[0] - look[0]) * t, look[1] + (s.look[1] - look[1]) * t, look[2] + (s.look[2] - look[2]) * t];
    fov = fov + ((s.fov ?? fov) - fov) * t;
  }
  return { pos, look, fov };
}

export default Run;
