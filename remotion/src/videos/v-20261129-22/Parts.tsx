// Parts: the models this video's beats share (all procedural, nothing downloaded).
// Face ID, simplified: an iPhone standing upright with its screen toward +z, the notch's parts (dot projector,
// flood illuminator, infrared camera) that can lift out in an exploded view; a clay head facing it (-z); the
// infrared dots laid on the face's real front surface (nearer on the nose, farther on the cheeks) so their
// colour can show depth; the wire face mesh the chip builds; a padlock; the chip with its neural engine.
// Geometry only: no figures in here.
import React, { useMemo } from "react";
import { Easing } from "remotion";
import { Block, ChipPackage, cue, glow, mat, Phone, rnd, TECH, type V3 } from "../../three/index";

type Group = React.JSX.IntrinsicElements["group"];

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const q = (x: number, n = 20) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

export const BACK = { top: "#0b1520", bottom: "#030508", glow: "rgba(56,225,255,0.08)" };
export const IR = "#ff3b4e";
export const NEAR = TECH.amber;
export const FAR = TECH.violet;
export const OK = "#5cff9d";

/** the phone's centre (upright, screen toward +z) and the notch's emitters on its front */
export const PH: V3 = [0, 1.7, 0];
export const NOTCH: V3 = [0, PH[1] + 1.36, 0.24];
/** the head's centre and its radii; the face looks toward -z (at the phone) */
export const HEAD: V3 = [0, 2.75, 3.6];
export const HR: V3 = [0.72, 0.95, 0.78];

// ------------------------------------------------------------------ the phone
/** The iPhone standing up, screen toward +z. `notch` 0..1 lights the notch; `open` lifts its parts out. */
export const IPhone: React.FC<Group & { notch?: number; open?: number; screen?: number; lit?: { dot?: number; flood?: number; cam?: number } }> = ({
  notch = 0, open = 0, screen = 0.3, lit = {}, ...g
}) => (
  <group {...g}>
    <group position={PH} rotation-x={Math.PI / 2}>
      <Phone glowScreen={screen} />
    </group>
    <NotchParts open={open} glowAll={notch} lit={lit} />
  </group>
);

/** The notch's parts on the phone's front, left to right: infrared camera, flood illuminator, speaker, dot
 * projector. `open` 0..1 lifts them forward and apart (the exploded view). */
export const NOTCH_PARTS = { cam: -0.42, flood: -0.2, speaker: 0.04, dot: 0.3 } as const;
export const notchPartAt = (key: keyof typeof NOTCH_PARTS, open: number): V3 => [
  NOTCH_PARTS[key] * (1 + 0.9 * open), NOTCH[1] - 0.12 * open * (key === "speaker" ? 1 : -0.3), NOTCH[2] + 0.6 * open,
];

const NotchParts: React.FC<{ open: number; glowAll: number; lit: { dot?: number; flood?: number; cam?: number } }> = ({ open, glowAll, lit }) => {
  const s = 1 + 2.6 * open;
  const g = (x?: number) => q(Math.max(glowAll * 0.5, x ?? 0));
  return (
    <group>
      {/* the black notch strip */}
      <mesh position={[0, NOTCH[1], NOTCH[2] - 0.03]} material={mat("glossy")}>
        <boxGeometry args={[1.0, 0.16, 0.02]} />
      </mesh>
      <group position={notchPartAt("cam", open)} scale={s}>
        <mesh rotation-x={Math.PI / 2} material={mat("blackPlastic")}><cylinderGeometry args={[0.05, 0.05, 0.05, 24]} /></mesh>
        <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.03]} material={g(lit.cam) > 0.05 ? glow(IR, g(lit.cam)) : mat("glass")}><cylinderGeometry args={[0.032, 0.032, 0.01, 24]} /></mesh>
      </group>
      <group position={notchPartAt("flood", open)} scale={s}>
        <mesh material={mat("blackPlastic")}><boxGeometry args={[0.08, 0.06, 0.04]} /></mesh>
        <mesh position={[0, 0, 0.022]} material={g(lit.flood) > 0.05 ? glow(IR, g(lit.flood)) : mat("glass")}><boxGeometry args={[0.06, 0.04, 0.005]} /></mesh>
      </group>
      <group position={notchPartAt("speaker", open)} scale={s}>
        <Block size={[0.22, 0.03, 0.02]} radius={0.008} preset="brushed" />
      </group>
      <group position={notchPartAt("dot", open)} scale={s}>
        <mesh material={mat("blackPlastic")}><boxGeometry args={[0.09, 0.07, 0.06]} /></mesh>
        <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.032]} material={g(lit.dot) > 0.05 ? glow(IR, g(lit.dot)) : mat("glass")}><cylinderGeometry args={[0.025, 0.025, 0.01, 20]} /></mesh>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ the head and its dots
/** the head's front surface (toward -z) at (x, y): its z, with a nose; null outside the face */
export function faceZ(x: number, y: number): number | null {
  const u = x / HR[0], v = (y - HEAD[1]) / HR[1];
  const r = 1 - u * u - v * v;
  if (r <= 0.02) return null;
  const nose = 0.26 * Math.exp(-(x * x) / 0.018 - ((y - HEAD[1] + 0.08) ** 2) / 0.06);
  const brow = 0.04 * Math.exp(-((y - HEAD[1] - 0.25) ** 2) / 0.01);
  return HEAD[2] - HR[2] * Math.sqrt(r) - nose - brow;
}

export type FaceDot = { p: V3; depth: number };
/** the infrared dots on the face, on a jittered grid; depth 0 = nearest the phone (nose tip), 1 = farthest */
export function faceDots(step = 0.055, seed = "faceid"): FaceDot[] {
  const out: FaceDot[] = [];
  let zmin = Infinity, zmax = -Infinity;
  const raw: V3[] = [];
  let i = 0;
  for (let y = HEAD[1] - HR[1] * 0.9; y <= HEAD[1] + HR[1] * 0.75; y += step) {
    for (let x = -HR[0] * 0.9; x <= HR[0] * 0.9; x += step) {
      const jx = x + (rnd(seed, i) - 0.5) * step * 0.6, jy = y + (rnd(seed, i + 7777) - 0.5) * step * 0.6;
      i++;
      const z = faceZ(jx, jy);
      if (z === null || Math.abs(jx) > HR[0] * 0.85) continue;
      raw.push([jx, jy, z - 0.012]);
      zmin = Math.min(zmin, z); zmax = Math.max(zmax, z);
    }
  }
  for (const p of raw) out.push({ p, depth: (p[2] - zmin) / Math.max(1e-6, zmax - zmin) });
  return out;
}

const hex = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255];

/** The dots as one point cloud. `k` 0..1: how far they have flown from the notch (1 = on the face);
 * `show` 0..1: the share of dots drawn (in a seeded order); `depth` 0..1 blends from infrared red to the
 * depth colours (amber near, violet far); `size` the dot size. */
export const DotCloud: React.FC<{ dots: FaceDot[]; k?: number; show?: number; depth?: number; size?: number; from?: V3; bright?: number }> = ({
  dots, k = 1, show = 1, depth = 0, size = 0.045, from = NOTCH, bright = 1,
}) => {
  const n = Math.max(0, Math.min(dots.length, Math.round(dots.length * show)));
  const { pos, col } = useMemo(() => {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const ir = hex(IR), nr = hex(NEAR), fr = hex(FAR);
    for (let i = 0; i < n; i++) {
      const d = dots[i]!;
      const t = Math.min(1, k);
      pos[i * 3] = from[0] + (d.p[0] - from[0]) * t;
      pos[i * 3 + 1] = from[1] + (d.p[1] - from[1]) * t;
      pos[i * 3 + 2] = from[2] + (d.p[2] - from[2]) * t;
      const dc = [nr[0] + (fr[0] - nr[0]) * d.depth, nr[1] + (fr[1] - nr[1]) * d.depth, nr[2] + (fr[2] - nr[2]) * d.depth];
      for (let c = 0; c < 3; c++) col[i * 3 + c] = (ir[c]! + (dc[c]! - ir[c]!) * depth) * bright;
    }
    return { pos, col };
  }, [dots, n, k, depth, from, bright]);
  if (n === 0) return null;
  return (
    <points key={`${n}-${Math.round(k * 100)}-${Math.round(depth * 20)}`} userData={{ noClip: true }}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[col, 3]} />
      </bufferGeometry>
      <pointsMaterial size={size} vertexColors toneMapped={false} transparent opacity={0.95} sizeAttenuation />
    </points>
  );
};

/** A clay head facing -z: skull, a nose, brows, closed-ish eyes, ears and a neck. `tone` its clay colour. */
export const Head: React.FC<Group & { tone?: string; lit?: number }> = ({ tone = "#d9cfc4", lit = 0, ...g }) => (
  <group {...g}>
    <mesh position={HEAD} scale={HR} material={mat("clay", tone, { emissive: IR, emissiveIntensity: 0.12 * q(lit) })} castShadow>
      <sphereGeometry args={[1, 48, 32]} />
    </mesh>
    <mesh position={[0, HEAD[1] - 0.1, HEAD[2] - HR[2] - 0.08]} rotation-x={-Math.PI / 2 - 0.25} material={mat("clay", tone)}>
      <coneGeometry args={[0.11, 0.32, 20]} />
    </mesh>
    {[-0.26, 0.26].map((x) => (
      <group key={x}>
        <mesh position={[x, HEAD[1] + 0.16, HEAD[2] - HR[2] * 0.78]} scale={[1, 0.45, 0.6]} material={mat("glossy", "#20242c")}>
          <sphereGeometry args={[0.09, 20, 12]} />
        </mesh>
        <mesh position={[x * 2.75, HEAD[1], HEAD[2] + 0.05]} scale={[0.4, 1, 0.7]} material={mat("clay", tone)}>
          <sphereGeometry args={[0.16, 16, 12]} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, HEAD[1] - 0.68, HEAD[2] - 0.12]} scale={[1, 0.22, 0.8]} material={mat("clay", tone)}>
      <sphereGeometry args={[0.36, 24, 12]} />
    </mesh>
    <mesh position={[0, HEAD[1] - 1.25, HEAD[2] + 0.1]} material={mat("clay", tone)}>
      <cylinderGeometry args={[0.28, 0.34, 0.8, 24]} />
    </mesh>
    <mesh position={[0, HEAD[1] - 1.8, HEAD[2] + 0.15]} scale={[1.6, 0.5, 0.9]} material={mat("clay", "#5b6a80")}>
      <sphereGeometry args={[0.7, 32, 16]} />
    </mesh>
  </group>
);

/** The face as a wire mesh (the map the chip builds), coloured `color`, `k` 0..1 how much is drawn. */
export const FaceMesh: React.FC<Group & { color?: string; k?: number; fill?: number }> = ({ color = TECH.cyan, k = 1, fill = 0, ...g }) => {
  if (k <= 0.01) return null;
  return (
    <group {...g}>
      <group scale={[1, Math.max(0.02, k), 1]}>
        <mesh scale={HR} material={mat("white", color, { wireframe: true, emissive: color, emissiveIntensity: 1.6, transparent: true, opacity: 0.9 })}>
          <sphereGeometry args={[1, 22, 16, Math.PI, Math.PI]} />
        </mesh>
        {fill > 0.05 && (
          <mesh scale={[HR[0] * 0.98, HR[1] * 0.98, HR[2] * 0.98]} material={mat("white", color, { emissive: color, emissiveIntensity: 0.5, transparent: true, opacity: 0.35 * q(fill) })}>
            <sphereGeometry args={[1, 32, 20, Math.PI, Math.PI]} />
          </mesh>
        )}
        <mesh position={[0, -0.1, -HR[2] - 0.08]} rotation-x={-Math.PI / 2 - 0.25} material={mat("white", color, { wireframe: true, emissive: color, emissiveIntensity: 1.6 })}>
          <coneGeometry args={[0.11, 0.32, 8]} />
        </mesh>
      </group>
    </group>
  );
};

/** A padlock: `open` 0..1 lifts and swings the shackle. */
export const Padlock: React.FC<Group & { open?: number; color?: string }> = ({ open = 0, color = TECH.white, ...g }) => (
  <group {...g}>
    <Block size={[0.5, 0.42, 0.16]} radius={0.06} preset="brushed" color="#c7ccd6" />
    <mesh position={[0, 0, 0.085]} material={glow(color, 0.9)}>
      <circleGeometry args={[0.05, 20]} />
    </mesh>
    <group position={[0.15, 0.21 + 0.14 * open, 0]} rotation-y={open * 1.2}>
      <mesh position={[-0.15, 0.08, 0]} material={mat("solder")}>
        <torusGeometry args={[0.15, 0.035, 10, 24, Math.PI]} />
      </mesh>
      <mesh position={[-0.3, 0.0, 0]} material={mat("solder")}><cylinderGeometry args={[0.035, 0.035, 0.16, 10]} /></mesh>
      <mesh position={[0.0, 0.0, 0]} material={mat("solder")}><cylinderGeometry args={[0.035, 0.035, 0.16, 10]} /></mesh>
    </group>
  </group>
);

/** A red cross (two glowing bars). */
export const Cross: React.FC<Group & { k?: number }> = ({ k = 1, ...g }) => (k <= 0.01 ? null : (
  <group {...g} scale={0.6 + 0.4 * k}>
    {[0.78, -0.78].map((a) => (
      <mesh key={a} rotation-z={a} material={glow("#ff3344", q(k))}><boxGeometry args={[0.7, 0.09, 0.04]} /></mesh>
    ))}
  </group>
));

// ------------------------------------------------------------------ the chip
/** The phone's chip on a slab of logic board, its neural engine a 4×4 block of cores in one corner of the die.
 * `ne` 0..1 lights the engine; `race` makes its cores flicker (frames); `lit` the rest of the die. */
export const Chip: React.FC<Group & { ne?: number; race?: number; lit?: number }> = ({ ne = 0, race = 0, lit = 0.3, ...g }) => (
  <group {...g}>
    <Block size={[3.2, 0.08, 2.4]} radius={0.02} preset="pcbDark" />
    <ChipPackage size={1.4} lid={false} seed="faceid-soc" lit={lit} position={[0, 0.04, 0]} />
    <group position={[0.32, 0.17, 0.32]}>
      {Array.from({ length: 16 }, (_, i) => {
        const r = Math.floor(i / 4), c = i % 4;
        const on = ne > 0.05 ? q(ne * (0.45 + 0.55 * Math.abs(Math.sin(race * 0.6 + i * 1.7)))) : 0;
        return (
          <mesh key={i} position={[(c - 1.5) * 0.085, 0, (r - 1.5) * 0.085]} material={on > 0.05 ? glow(TECH.cyan, on) : mat("silicon")}>
            <boxGeometry args={[0.07, 0.015, 0.07]} />
          </mesh>
        );
      })}
    </group>
  </group>
);

export default IPhone;
