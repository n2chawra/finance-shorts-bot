// Codes: the pieces of a QR-code story (2026-12-02, for v-20261202-22, how the QR code was invented): a QR code as a
// plate of raised modules with its three finder squares, timing rows and seeded data (QRCode3D: glow the finders, lift
// the parts apart for an exploded view, tear or soil a patch, sweep a scan line, light the row through a finder that
// reads 1:1:3:1:1), a barcode of seeded bars (Barcode3D) and a Go board with black and white stones (GoBoard). Pure
// functions of their props (seeded with `rnd`, no clocks or Math.random). Illustrations, not to scale.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { glow, mat } from "./Proc";
import { rnd, TECH } from "./core";

type Group = React.JSX.IntrinsicElements["group"];
const clamp = (x: number) => Math.min(1, Math.max(0, x));

export type QRPart = "finder" | "timing" | "data";
export type QRCell = { i: number; j: number; part: QRPart };

/** The dark modules of an `n`×`n` QR-like code (n ≥ 21): three 7×7 finder squares, the timing rows between them and
 * seeded data elsewhere (an illustration: the data is not a real encoding). i = column, j = row from the top. */
export function qrCells(n = 25, seed = "qr"): QRCell[] {
  const out: QRCell[] = [];
  const inFinder = (i: number, j: number): [boolean, number, number] => {
    for (const [fi, fj] of [[0, 0], [n - 7, 0], [0, n - 7]] as const) {
      if (i >= fi - 1 && i <= fi + 7 && j >= fj - 1 && j <= fj + 7) return [true, i - fi, j - fj];
    }
    return [false, 0, 0];
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const [f, a, b] = inFinder(i, j);
    if (f) {
      if (a < 0 || b < 0 || a > 6 || b > 6) continue; // the white separator
      const ring = a === 0 || b === 0 || a === 6 || b === 6;
      const core = a >= 2 && a <= 4 && b >= 2 && b <= 4;
      if (ring || core) out.push({ i, j, part: "finder" });
      continue;
    }
    if (j === 6 || i === 6) {
      if ((j === 6 ? i : j) % 2 === 0) out.push({ i, j, part: "timing" });
      continue;
    }
    if (rnd(seed, j * n + i) < 0.47) out.push({ i, j, part: "data" });
  }
  return out;
}

/** A QR code standing in the x-y plane facing +z, `size` across, centred on the origin. `finders` 0..1 glows the
 * three corner squares; `data` 0..1 lights the data modules; `reveal` 0..1 draws the modules on from the top-left;
 * `explode` 0..1 lifts finders, timing and data toward the viewer on three layers; `damage` 0..1 soils a patch on
 * the lower right (up to `damageShare` of the area); `scan` 0..1 a glowing line sweeping down; `ratio` 0..1 lights
 * the row through the top-left finder's middle with its dark-light runs. */
export const QRCode3D: React.FC<Group & {
  n?: number; size?: number; seed?: string; finders?: number; data?: number; reveal?: number; explode?: number;
  damage?: number; damageShare?: number; scan?: number; ratio?: number; plate?: boolean;
}> = ({ n = 25, size = 2, seed = "qr", finders = 0, data = 0, reveal = 1, explode = 0, damage = 0, damageShare = 0.3, scan = -1, ratio = 0, plate = true, ...g }) => {
  const cells = useMemo(() => qrCells(n, seed), [n, seed]);
  const q = size / (n + 8); // module size, with a 4-module quiet zone each side
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const ink = useMemo(() => new THREE.Color("#101318"), []);
  const amber = useMemo(() => new THREE.Color(TECH.amber), []);
  const cyan = useMemo(() => new THREE.Color(TECH.cyan), []);
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.45, metalness: 0.05, clearcoat: 0.3 }), []);
  const dmgSide = Math.sqrt(clamp(damage) * damageShare) * n; // a square patch of that share of the area
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    cells.forEach((c, k) => {
      const on = clamp(reveal * (n * 2) - (c.i + c.j)) > 0;
      const layer = c.part === "finder" ? 3 : c.part === "timing" ? 2 : 1;
      const z = q * 0.5 + explode * layer * size * 0.18;
      tmp.position.set((c.i - (n - 1) / 2) * q, ((n - 1) / 2 - c.j) * q, z);
      const s = on ? 1 : 0.0001;
      tmp.scale.set(q * 0.98 * s, q * 0.98 * s, q * s);
      tmp.updateMatrix();
      m.setMatrixAt(k, tmp.matrix);
      col.copy(ink);
      if (c.part === "finder") col.lerp(amber, finders * 0.95);
      else if (c.part === "data") col.lerp(cyan, data * 0.7);
      else col.lerp(cyan, Math.max(data, explode) * 0.5);
      if (ratio > 0 && c.part === "finder" && c.j === 3 && c.i <= 6) col.lerp(new THREE.Color("#ffffff"), 0).lerp(amber, ratio);
      m.setColorAt(k, col);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  const half = size / 2;
  return (
    <group {...g}>
      {plate && (
        <mesh position={[0, 0, -0.01]} material={mat("white", "#f3f1ea", { roughness: 0.8 })} receiveShadow>
          <boxGeometry args={[size, size, 0.02]} />
        </mesh>
      )}
      <instancedMesh ref={ref} args={[undefined, undefined, cells.length]} material={material} castShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      {/* the soiled, torn patch: a stain over the lower right */}
      {damage > 0.01 && (
        <mesh position={[(n - 1) / 2 * q - (dmgSide / 2 - 2) * q, -((n - 1) / 2) * q + (dmgSide / 2 - 2) * q, q * 1.2 + explode * size * 0.2]} rotation-z={0.3}
          material={mat("clay", "#6b4a2e", { transparent: true, opacity: 0.9 })}>
          <circleGeometry args={[dmgSide * q * 0.62, 7]} />
        </mesh>
      )}
      {/* the row through the top-left finder's middle: the 1:1:3:1:1 runs underlined */}
      {ratio > 0.01 && (
        <mesh position={[(3 - (n - 1) / 2) * q, ((n - 1) / 2 - 3) * q - q * 0.62, q * 1.1]} material={glow(TECH.amber, ratio)}>
          <boxGeometry args={[7 * q, q * 0.12, q * 0.05]} />
        </mesh>
      )}
      {scan >= 0 && scan <= 1 && (
        <mesh position={[0, half - scan * size, q * 1.5 + explode * size * 0.6]} material={glow("#ff3b3b", 0.9)}>
          <boxGeometry args={[size * 1.08, q * 0.25, q * 0.1]} />
        </mesh>
      )}
    </group>
  );
};

/** The centre of finder `k` (0 top-left, 1 top-right, 2 bottom-left) of a QRCode3D of that `n` and `size`, in its
 * own space. */
export function qrFinderAt(k: 0 | 1 | 2, n = 25, size = 2): [number, number, number] {
  const q = size / (n + 8);
  const [fi, fj] = ([[0, 0], [n - 7, 0], [0, n - 7]] as const)[k];
  return [(fi + 3 - (n - 1) / 2) * q, ((n - 1) / 2 - (fj + 3)) * q, q];
}

/** A barcode label in the x-y plane facing +z, `w` wide: seeded bars over a white label. `lit` glows the bars. */
export const Barcode3D: React.FC<Group & { w?: number; h?: number; bars?: number; seed?: string; lit?: number; reveal?: number }> = ({ w = 1.6, h = 0.8, bars = 46, seed = "bars", lit = 0, reveal = 1, ...g }) => {
  const widths = useMemo(() => Array.from({ length: bars }, (_, i) => 1 + Math.floor(rnd(seed, i) * 3)), [bars, seed]);
  const total = widths.reduce((a, b) => a + b, 0) * 2;
  const unit = (w * 0.9) / total;
  let x = -w * 0.45;
  const out: React.ReactNode[] = [];
  widths.forEach((bw, i) => {
    const show = i / bars <= reveal;
    if (show) out.push(
      <mesh key={i} position={[x + (bw * unit) / 2, h * 0.08, 0.006]} material={lit > 0.02 ? glow(TECH.cyan, 0.4 + 0.6 * lit) : mat("blackPlastic", "#14161a")}>
        <boxGeometry args={[bw * unit, h * 0.7, 0.004]} />
      </mesh>,
    );
    x += bw * unit * 2;
  });
  return (
    <group {...g}>
      <mesh material={mat("white", "#f4f2ec", { roughness: 0.85 })}><boxGeometry args={[w, h, 0.01]} /></mesh>
      {out}
    </group>
  );
};

/** A Go board lying in the x-z plane (top at y = 0), `size` across, `lines` × `lines` grid; `stones` 0..1 places that
 * share of a seeded game's stones (black and white in turn), the newest one dropping in. */
export const GoBoard: React.FC<Group & { size?: number; lines?: number; stones?: number; max?: number; seed?: string; glowGrid?: number }> = ({ size = 3, lines = 19, stones = 0, max = 70, seed = "go", glowGrid = 0, ...g }) => {
  const cell = (size * 0.9) / (lines - 1);
  const pts = useMemo(() => {
    const used = new Set<number>();
    const out: [number, number][] = [];
    for (let k = 0; out.length < max && k < max * 6; k++) {
      // stones cluster like a game: near earlier stones
      const base = out.length ? out[Math.floor(rnd(seed, k + 900) * out.length)]! : [9, 9] as [number, number];
      const i = Math.min(lines - 1, Math.max(0, base[0] + Math.round((rnd(seed, k) - 0.5) * 6)));
      const j = Math.min(lines - 1, Math.max(0, base[1] + Math.round((rnd(seed, k + 400) - 0.5) * 6)));
      if (used.has(j * lines + i)) continue;
      used.add(j * lines + i);
      out.push([i, j]);
    }
    return out;
  }, [lines, max, seed]);
  const shown = stones * pts.length;
  const lineMat = glowGrid > 0.02 ? glow(TECH.cyan, 0.3 + 0.7 * glowGrid) : mat("blackPlastic", "#3a2a14");
  return (
    <group {...g}>
      <mesh position={[0, -0.12, 0]} material={mat("white", "#d9a857", { roughness: 0.6 })} castShadow receiveShadow>
        <boxGeometry args={[size, 0.24, size]} />
      </mesh>
      {Array.from({ length: lines }, (_, k) => {
        const o = -size * 0.45 + k * cell;
        return (
          <group key={k}>
            <mesh position={[o, 0.002, 0]} material={lineMat}><boxGeometry args={[0.008, 0.002, size * 0.9]} /></mesh>
            <mesh position={[0, 0.002, o]} material={lineMat}><boxGeometry args={[size * 0.9, 0.002, 0.008]} /></mesh>
          </group>
        );
      })}
      {pts.map(([i, j], k) => {
        if (k >= Math.ceil(shown)) return null;
        const fresh = k === Math.ceil(shown) - 1 ? shown - Math.floor(shown) || 1 : 1;
        return (
          <mesh key={k} position={[-size * 0.45 + i * cell, cell * 0.18 + (1 - fresh) * 0.4, -size * 0.45 + j * cell]} scale={[1, 0.45, 1]}
            material={k % 2 ? mat("white", "#f2efe6", { roughness: 0.3, clearcoat: 0.6 }) : mat("glossy", "#15161a")} castShadow>
            <sphereGeometry args={[cell * 0.46, 20, 12]} />
          </mesh>
        );
      })}
    </group>
  );
};
