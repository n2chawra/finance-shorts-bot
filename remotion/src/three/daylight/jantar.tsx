// Pieces for Jantar Mantar stories on the Samrat Yantra set (first made for v-20261223-71): a palm-sized copy of the
// yantra on a carved pedestal, the fine 2-second lines cut between two minute lines, the plane of the equator as a
// glowing ring with a small globe, the sun's disc, a bead that rides the gnomon's shadow edge on the west scale, and
// a spring that brings a thing up into place. Each acts on its spoken word through `hit` (the frame of that word,
// with `f` the beat's frame). Pure functions of their props; no figure is typed here.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { SamratYantra, SY, scaleAt, polar, C0, sunAt } from "./samrat";
import { scaleFrame } from "./jaipur";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** a 0..1 flash that peaks a few frames after `hit` and fades */
const flash = (f: number, hit: number, len = 16) => (f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));
/** a spring settling to 0 after `hit` (a bounce) */
const spring = (f: number, hit: number) => { const t = f - hit; return t < 0 ? 0 : Math.exp(-t / 6) * Math.sin(t * 0.6); };

/** a hairline cut across the west scale's band at th: a flat strip lying on the stone (a box would stand up as a
 * wall in a close-up), `w` wide, `col` its colour, `k` its opacity */
export const FineLine: React.FC<{ th: number; w: number; col: string; k: number }> = ({ th, w, col, k }) => {
  const q = useMemo(() => {
    const fr = scaleFrame(th);
    const N = new THREE.Vector3(...fr.n).normalize(), A = new THREE.Vector3(...fr.arc).normalize();
    const B = new THREE.Vector3().crossVectors(N, A).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(A, B, N));
  }, [th]);
  if (k < 0.01) return null;
  const p = scaleAt(-1, th, SY.R - 0.0012, 0);
  return (
    <mesh position={p} quaternion={q}>
      <planeGeometry args={[w, SY.W * 0.62]} />
      <meshBasicMaterial color={col} transparent opacity={Math.min(1, k)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-4} />
    </mesh>
  );
};

/** the copy's scale factor and where its plinth sits */
export const MS = 0.014;
export const MINI: V3 = [5.2, 0.55, 30.5];
/** a point of the copy's west scale, in the world */
export const miniPt = (th: number): V3 => { const p = scaleAt(-1, th); return [MINI[0] + p[0] * MS, MINI[1] + p[1] * MS, MINI[2] + p[2] * MS]; };
/** two seconds of the shadow on the west scale (radians of th) */
export const D2S = (Math.PI / 2) / (6 * 1800);

/** the copy of the yantra on a carved stone pedestal; `drop` 0..1 sets it down from above, `k` shows it */
export const MiniYantra: React.FC<{ drop?: number; k?: number; f?: number; hit?: number }> = ({ drop = 1, k = 1, f = 0, hit = 1e9 }) => {
  const sq = 1 + 0.12 * spring(f, hit);
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#cdbf9f", roughness: 0.85 }), []);
  const band = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a9503a", roughness: 0.75 }), []);
  return (
    <group>
      {/* the pedestal: plinth stone, shaft, a sandstone band and the top slab */}
      <mesh position={[MINI[0], -0.33, MINI[2]]} material={stone} castShadow receiveShadow><boxGeometry args={[1.0, 0.14, 1.2]} /></mesh>
      <mesh position={[MINI[0], 0.05, MINI[2]]} material={stone} castShadow receiveShadow><boxGeometry args={[0.74, 0.66, 0.94]} /></mesh>
      <mesh position={[MINI[0], 0.41, MINI[2]]} material={band} castShadow><boxGeometry args={[0.8, 0.06, 1.0]} /></mesh>
      <mesh position={[MINI[0], 0.5, MINI[2]]} material={stone} castShadow receiveShadow><boxGeometry args={[0.9, 0.1, 1.1]} /></mesh>
      {k > 0.01 && (
        <group position={[MINI[0], MINI[1] + (1 - drop) * 0.35, MINI[2]]} scale={[MS * Math.max(0.001, k) * sq, MS * Math.max(0.001, k) * (2 - sq), MS * Math.max(0.001, k) * sq]}>
          <SamratYantra />
        </group>
      )}
    </group>
  );
};

/** the fine 2-second lines cut between minute line `th0` and the next, `k` 0..1 reveals them from the middle out; on `hit` they flash gold, one after another */
export const FineMarks: React.FC<{ th0: number; k: number; f?: number; hit?: number }> = ({ th0, k, f = 0, hit = 1e9 }) => {
  if (k < 0.01) return null;
  return (
    <group>
      {Array.from({ length: 29 }, (_, i) => {
        const d = Math.abs(i - 14) / 14;
        const v = Math.min(1, Math.max(0, (k * 1.3 - d) * 4));
        const g = flash(f, hit + i * 0.7, 14);
        return v > 0.01 ? <FineLine key={i} th={th0 + (i + 1) * D2S} k={v * 0.85} w={0.0007 + 0.0005 * g} col={g > 0.3 ? "#d99a1e" : "#2b2a28"} /> : null;
      })}
    </group>
  );
};

/** the plane of the equator: a glowing ring round the yantra's centre (normal along the polar axis) with a small
 * globe and its axis; `r` the ring's radius, `k` how much it shows, `g` the globe */
export const EquatorRing: React.FC<{ r: number; k: number; g: number; f?: number; hit?: number }> = ({ r, k, g, f = 0, hit = 1e9 }) => {
  const pf = flash(f, hit, 20);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...polar).normalize()), []);
  const qa = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...polar).normalize()), []);
  if (k < 0.01) return null;
  return (
    <group position={C0}>
      <mesh quaternion={q}><torusGeometry args={[r, (0.09 + 0.02 * r) * (1 + 1.2 * pf), 10, 96]} /><meshBasicMaterial color="#ffd75a" transparent opacity={Math.min(1, (0.75 + 0.25 * pf) * k)} depthWrite={false} toneMapped={false} /></mesh>
      <mesh quaternion={q}><circleGeometry args={[r, 96]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.12 * k} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      {g > 0.01 && (
        <group scale={g}>
          <mesh><sphereGeometry args={[1.3, 32, 20]} /><meshStandardMaterial color="#3d7cc0" roughness={0.6} /></mesh>
          <mesh quaternion={q}><torusGeometry args={[1.33, 0.05, 8, 64]} /><meshBasicMaterial color="#ffd75a" toneMapped={false} /></mesh>
          <mesh quaternion={qa}><cylinderGeometry args={[0.04, 0.04, 3.6, 8]} /><meshStandardMaterial color="#e9e2d2" /></mesh>
        </group>
      )}
    </group>
  );
};

/** the sun's disc low in the sky for an hour angle, seen from `from` */
export const SunDisc: React.FC<{ ha: number; from: V3; k: number; f?: number; hit?: number }> = ({ ha, from, k, f = 0, hit = 1e9 }) => {
  const s = 1 + 0.6 * flash(f, hit, 24);
  if (k < 0.01) return null;
  const d = new THREE.Vector3(...sunAt(ha, 1)).normalize();
  return (
    <mesh position={[from[0] + d.x * 300, from[1] + d.y * 300, from[2] + d.z * 300]}>
      <sphereGeometry args={[9 * s, 24, 16]} /><meshBasicMaterial color="#fff4cf" transparent opacity={k} toneMapped={false} />
    </mesh>
  );
};

/** a bead of light riding the gnomon's shadow edge on the west scale at th (lifted `r` off the stone), `s` its size;
 * it swells and rings on `hit` */
export const EdgeBead: React.FC<{ th: number; f: number; hit: number; s?: number; k?: number }> = ({ th, f, hit, s = 0.12, k = 1 }) => {
  if (k < 0.01) return null;
  const p = scaleAt(-1, th, SY.R - s * 0.6, 0);
  const g = flash(f, hit, 18);
  return (
    <group position={p}>
      <mesh><sphereGeometry args={[s * (1 + 0.8 * g), 16, 12]} /><meshBasicMaterial color="#ffd75a" transparent opacity={0.85 * k} toneMapped={false} /></mesh>
      {g > 0.01 && <mesh><sphereGeometry args={[s * (1.6 + 2.5 * (1 - g)), 16, 12]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.35 * g * k} depthWrite={false} toneMapped={false} /></mesh>}
    </group>
  );
};

/** brings its children up into place with a spring on `hit` (from `d` below), hidden before */
export const Arrive: React.FC<{ f: number; hit: number; d?: number; children: React.ReactNode }> = ({ f, hit, d = 1.5, children }) => {
  if (f < hit) return null;
  const t = clamp01((f - hit) / 12);
  const y = -d * (1 - t) * (1 - t) + 0.08 * d * spring(f, hit + 10);
  return <group position={[0, y, 0]}>{children}</group>;
};

/** a strip of colour lying on the west scale from th0 to th1 (across `s` either side of `off`, in half band widths), lifted `lift`
 * off the stone; wrap it in `<group position={MINI} scale={MS}>` to lay it on the palm-sized copy. `k` its opacity */
export const ArcTrail: React.FC<{ th0: number; th1: number; k: number; col?: string; s?: number; lift?: number; edge?: number; side?: number; off?: number }> = ({ th0, th1, k, col = "#ffc93a", s = 0.7, lift = 0.02, edge = 0, side = -1, off = 0 }) => {
  const a = Math.min(th0, th1), b = Math.max(th0, th1);
  const g = useMemo(() => {
    const n = Math.max(2, Math.ceil((b - a) / 0.004));
    const pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const th = a + ((b - a) * i) / n;
      for (const sg of [off - s, off + s]) pos.push(...scaleAt(side, th, SY.R - lift, sg));
    }
    for (let i = 0; i < n; i++) { const j = i * 2; idx.push(j, j + 1, j + 3, j, j + 3, j + 2); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    return geo;
  }, [a, b, s, lift, side, off]);
  if (k < 0.01 || b - a < 1e-5) return null;
  return (
    <group>
      <mesh geometry={g}><meshBasicMaterial color={col} transparent opacity={Math.min(1, k)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-6} /></mesh>
      {edge > 0.01 && side < 0 && <FineLine th={th1} w={0.03} col="#fff2c4" k={edge * k} />}
    </group>
  );
};

/** the brass garden dial's hour gaps (sundial.tsx draws the plate at `at` + 1.005 m): wedge i (0..11, six in the
 * morning to six in the evening) between hour line i and i+1, in alternating gold and amber; `k(i)` 0..1 shows each.
 * The angles are the dial's own: atan(sin(lat) tan(h)), so near noon they are thin and at the ends wide. */
export const DialGaps: React.FC<{ at: V3; k: (i: number) => number; r0?: number; r1?: number }> = ({ at, k, r0 = 0.04, r1 = 0.15 }) => {
  const PHI = Math.asin(polar[1]);
  const dialA = (h: number) => (Math.abs(Math.abs(h) - Math.PI / 2) < 1e-6 ? Math.sign(h) * Math.PI / 2 : Math.atan(Math.sin(PHI) * Math.tan(h)));
  const ang = Array.from({ length: 13 }, (_, i) => dialA(-Math.PI / 2 + (i / 12) * Math.PI));
  return (
    <group position={[at[0], at[1] + 1.005 + 0.0085, at[2] + 0.03]}>
      {ang.slice(0, 12).map((a0, i) => {
        const v = k(i);
        if (v < 0.01) return null;
        const a1 = ang[i + 1]!;
        // ringGeometry runs counter-clockwise from +x in its own plane; laid flat (rotation-x -PI/2) its angle t maps to
        // the dial direction (cos t, -sin t) in (x, z); the dial's line at a points to (sin a, -cos a), so t = PI/2 - a
        const t0 = Math.PI / 2 - a1, len = a1 - a0;
        return (
          <mesh key={i} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[r0, r1 * (0.92 + 0.08 * v), 24, 1, t0, len]} />
            <meshBasicMaterial color={i % 2 ? "#ff8a1e" : "#ffd23a"} transparent opacity={0.78 * Math.min(1, v)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-6} />
          </mesh>
        );
      })}
    </group>
  );
};

/** a group at `at` turned so its local +y points at `from` (a camera position): lays a flat piece drawn in the x-z plane
 * (GhostHands, GhostGear) square to the viewer */
export const Facing: React.FC<{ at: V3; from: V3; children: React.ReactNode }> = ({ at, from, children }) => {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(from[0] - at[0], from[1] - at[1], from[2] - at[2]).normalize());
  return <group position={at} quaternion={q}>{children}</group>;
};

/** a brass magnifying glass hovering over the west scale at th (lens `r` metres, `lift` off the stone), showing the
 * stone under it `mag` times bigger: the 2-second lines between minute line `th0` and the next, the first `reveal`
 * 0..1 of them cut, the gnomon's shadow covering everything past the edge at `thEdge`, a gold line at `glowTh` (`gk`).
 * `k` 0..1 brings it down from above; it rings on `hit`. */
export const Loupe: React.FC<{ th: number; th0: number; thEdge: number; f: number; hit?: number; k?: number; lift?: number; r?: number; mag?: number; reveal?: number; glowTh?: number; gk?: number }> = ({
  th, th0, thEdge, f, hit = 1e9, k = 1, lift = 0.05, r = 0.06, mag = 8, reveal = 1, glowTh = -1, gk = 0,
}) => {
  const q = useMemo(() => {
    const fr = scaleFrame(th);
    const N = new THREE.Vector3(...fr.n).normalize(), A = new THREE.Vector3(...fr.arc).normalize();
    const B = new THREE.Vector3().crossVectors(N, A).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(A, B, N));
  }, [th]);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b48a3c", roughness: 0.35, metalness: 0.85 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a3420", roughness: 0.6 }), []);
  const xs = (thEdge - th) * SY.R * mag;
  const shade = useMemo(() => {
    const c = Math.min(1, Math.max(-1, xs / r));
    if (c >= 0.999) return null;
    const a = Math.acos(c);
    const sh = new THREE.Shape();
    sh.moveTo(Math.cos(-a) * r, Math.sin(-a) * r);
    sh.absarc(0, 0, r, -a, a, false);
    sh.lineTo(Math.cos(-a) * r, Math.sin(-a) * r);
    return new THREE.ShapeGeometry(sh, 32);
  }, [xs, r]);
  if (k < 0.01) return null;
  const p = scaleAt(-1, th, SY.R, 0);
  const z = lift + (1 - k) * 0.4 + 0.004 * Math.sin(f * 0.08);
  const ring = 1 + 0.06 * spring(f, hit);
  const line = (x: number, w: number, col: string, op: number, key: string) => {
    if (Math.abs(x) >= r * 0.98 || op < 0.01) return null;
    const len = 2 * Math.sqrt(r * r * 0.96 - x * x);
    return <mesh key={key} position={[x, 0, 0.0006]}><planeGeometry args={[w, len]} /><meshBasicMaterial color={col} transparent opacity={op} depthWrite={false} toneMapped={false} /></mesh>;
  };
  const marks: React.ReactNode[] = [];
  for (let i = 0; i <= 30; i++) {
    const thL = th0 + i * D2S;
    const x = (thL - th) * SY.R * mag;
    const minute = i === 0 || i === 30;
    const cut = minute ? 1 : clamp01(reveal * 31 - Math.abs(i - 15) * 2);
    marks.push(line(x, minute ? 0.0035 : 0.0016, "#2b2a28", minute ? 0.95 : 0.85 * cut, `m${i}`));
  }
  const gx = (glowTh - th) * SY.R * mag;
  return (
    <group position={p} quaternion={q}>
      <group position={[0, 0, z]} scale={[ring, ring, 1]}>
        {/* what the lens shows: the marble magnified, its lines, the shadow past the edge */}
        <mesh><circleGeometry args={[r * 0.98, 64]} /><meshBasicMaterial color="#f3efe6" toneMapped={false} /></mesh>
        {marks}
        {gk > 0.01 && line(gx, 0.0032, "#ffb000", gk, "glow")}
        {shade && <mesh geometry={shade} position={[0, 0, 0.0012]}><meshBasicMaterial color="#5f6f86" transparent opacity={0.55} depthWrite={false} /></mesh>}
        {/* glass, brass rim, the handle's ferrule and wooden grip */}
        <mesh position={[0, 0, 0.002]}><circleGeometry args={[r, 64]} /><meshStandardMaterial color="#dfeeff" transparent opacity={0.12} roughness={0.05} metalness={0.1} depthWrite={false} /></mesh>
        <mesh material={brass} castShadow><torusGeometry args={[r, 0.0045, 12, 72]} /></mesh>
        <mesh position={[0, -r - 0.012, 0]} material={brass}><cylinderGeometry args={[0.005, 0.006, 0.024, 12]} /></mesh>
        <mesh position={[0, -r - 0.07, 0]} material={wood} castShadow><capsuleGeometry args={[0.0075, 0.085, 6, 12]} /></mesh>
      </group>
    </group>
  );
};

export default {};
