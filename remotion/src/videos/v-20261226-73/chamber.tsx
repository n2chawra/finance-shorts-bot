// The chamber set for v-20261226-73's middle beats (Wall, Pump, Even, Hold): inside the Mixshield, cut open along its
// length, at the face of the bullet train's tunnel under Thane creek. The creek's section (thanecreek.tsx) with the
// machine (mixshield.tsx) at its face, a museum-section view from +z; and the pieces these four beats act with: the
// slurry pouring in from the feed nozzle, the slurry filling the gap between the cutter and the clay face, the
// chamber traced on the section, a light passing down the submerged wall, the air cushion as a big silver bubble
// (dark under a '?' until Pump reveals it), the air valve's handwheel and the air hissing into the bubble, the
// creek's and the slurry's push arrows meeting at the face, the face's bulge, the slurry streaming under the wall to
// the face, and at the face itself a clod, a creek-water bead, and the slurry skin that stops it.
//
// Units: metres in the machine's frame: x along the machine (the cutterhead's face at x = 0, the clay face at x = GAP,
// the machine behind at -x), y from the tunnel axis, z toward the camera (the cut plane z = 0, pieces at z <= 0 or
// just in front of the section). `mx()` turns that into stage units (the creek's 0.1 per metre).
import React, { useLayoutEffect, useRef } from "react";
import { Freeze, random } from "remotion";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { CREEK, CreekScale, ThaneCreek } from "../../three/daylight/thanecreek";
import { Mixshield, MIXSHIELD } from "../../three/daylight/mixshield";
import { CamNow } from "../../three/daylight/jamnagar";
import { Query } from "../../three/daylight/kedarset";
import { glowTexture } from "../../three/core";

export { Query, CamNow };

const TAU = Math.PI * 2;
const PI = Math.PI;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** 0 before `at`, eased to 1 over `len` frames */
export const k01 = (f: number, at: number, len: number) => ease(clamp01((f - at) / Math.max(1, len)));
/** a 0..1..0 bump `len` frames long starting at `at` */
export const bump = (f: number, at: number, len: number) => (f < at || f > at + len ? 0 : Math.sin(((f - at) / len) * PI));
/** a damped spring 0 → 1 starting at `at` (overshoots, then settles): for things that land */
export const springIn = (f: number, at: number, w = 0.32, damp = 0.11) => {
  if (f < at) return 0;
  const t = f - at;
  return 1 - Math.exp(-damp * t) * Math.cos(w * t);
};

// ---- the frame ---------------------------------------------------------------------------------------------------

export const S = CREEK.S;
/** the clay face's x (metres ahead of the cutterhead's face): a thin gap of slurry between them */
export const GAP = 0.6;
/** where the machine's cutterhead sits in the creek (metres) */
export const FACE = CREEK.faceX;
const MS = MIXSHIELD;
/** the shield's inside radius (the chambers' radius) */
export const RI = MS.rFront - MS.skin;
/** machine metres (x along, y from the axis, z) → stage units */
export const mx = (x: number, y: number, z = 0): V3 => [(FACE + x) * S, (CREEK.axis + y) * S, z * S];
/** the chambers in x: the excavation chamber (behind the cutterhead to the submerged wall), the air cushion's chamber
 * (behind the wall to the pressure bulkhead) */
export const EX: [number, number] = [-MS.headDepth - 0.02, MS.wallX + 0.02];
export const CU: [number, number] = [MS.wallX - 0.13, MS.bulkX + 0.02];
/** the air cushion's level (y from the axis) for the machine's `slurry` (the model's own formula) */
export const cushionLevel = (s: number, t = 0) => -RI + RI * 1.08 * clamp01(s) + 0.12 * Math.sin(t * 1.3) * clamp01(s);
/** the excavation chamber's level for `slurry` */
export const chamberLevel = (s: number) => -RI + 2 * RI * clamp01(clamp01(s) * 1.25);

// ---- the camera: eased keys in machine metres, parked between words ------------------------------------------------

export type CK = { at: number; look: V3; dir: V3; d: number; fov?: number; glide?: number };
const norm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** each key glides (over `glide` frames, default 22) from wherever the camera is when it starts; look, direction and
 * distance blend separately so a size change is a clean push or pull; a faint hand-held float scaled by distance */
export function chamberCam(f: number, keys: CK[], glide = 22): { pos: V3; look: V3; fov: number } {
  const ks = [...keys].sort((a, b) => a.at - b.at);
  type St = { look: V3; dir: V3; d: number; fov: number };
  const at = (ff: number, n: number): St => {
    const k = ks[n]!;
    const own: St = { look: k.look, dir: norm(k.dir), d: k.d, fov: k.fov ?? 38 };
    if (n === 0) return own;
    if (ff < k.at) return at(ff, n - 1);
    const from = at(k.at, n - 1);
    const t = ease(clamp01((ff - k.at) / Math.max(1, k.glide ?? glide)));
    const mix = (p: V3, q: V3): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    // distance blends in log space so a push in feels even
    return { look: mix(from.look, own.look), dir: norm(mix(from.dir, own.dir)), d: Math.exp(Math.log(from.d) + (Math.log(own.d) - Math.log(from.d)) * t), fov: from.fov + (own.fov - from.fov) * t };
  };
  const s = at(f, ks.length - 1);
  const sw = (j: number) => (Math.sin(f * 0.043 + j * 1.7) * 0.7 + Math.sin(f * 0.107 + j) * 0.3) * 0.0035 * s.d;
  const pos: V3 = [s.look[0] + s.dir[0] * s.d + sw(1), s.look[1] + s.dir[1] * s.d + sw(2), s.look[2] + s.dir[2] * s.d + sw(3)];
  return { pos: mx(pos[0], pos[1], pos[2]), look: mx(s.look[0], s.look[1], s.look[2]), fov: s.fov };
}

/** the framings these beats share (machine metres); each beat opens on the one the last ended on */
export const VIEW = {
  /** Wall opens here (Crack's last framing: medium on the cutter and the face) */
  wallStart: { look: [-1.4, 0.4, -0.5] as V3, dir: [0.16, 0.1, 1] as V3, d: 28 },
  wallClose: { look: [-3.0, 1.4, -0.5] as V3, dir: [0.3, 0.12, 1] as V3, d: 14 },
  /** Wall ends, Pump opens */
  wallEnd: { look: [-2.0, -0.8, -0.5] as V3, dir: [0.12, 0.06, 1] as V3, d: 27 },
  pumpUnder: { look: [-3.3, -4.3, -0.5] as V3, dir: [0.08, -0.3, 1] as V3, d: 21 },
  pumpClose: { look: [-3.85, 3.0, -0.5] as V3, dir: [0.2, -0.12, 1] as V3, d: 12.5 },
  /** Pump ends, Even opens (since round 3: a medium-close on the bubble, the chamber and the face) */
  pumpEnd: { look: [-3.0, 1.6, -0.5] as V3, dir: [0.16, -0.02, 1] as V3, d: 19 },
  pumpWide: { look: [-1.5, 0.2, -0.5] as V3, dir: [0.14, 0.1, 1] as V3, d: 44 },
  evenMed: { look: [0.7, 0.1, -0.5] as V3, dir: [-0.1, 0.08, 1] as V3, d: 28 },
  evenClose: { look: [-4.5, 4.1, -0.8] as V3, dir: [0.18, 0.22, 1] as V3, d: 14 },
  /** Even ends, Hold opens */
  evenWide: { look: [0.2, -0.2, -0.5] as V3, dir: [0.02, 0.1, 1] as V3, d: 44 },
  holdClose: { look: [GAP + 0.3, 2.3, -0.2] as V3, dir: [-0.12, 0.05, 1] as V3, d: 12.5 },
  holdExtreme: { look: [GAP + 0.75, 1.1, 0] as V3, dir: [-0.08, 0.04, 1] as V3, d: 7.4 },
  holdMed: { look: [0.5, 0.4, -0.5] as V3, dir: [-0.04, 0.07, 1] as V3, d: 27 },
};

// ---- the world ------------------------------------------------------------------------------------------------------

const SUN: V3 = [-18, 24, -10];
export type ChamberProps = {
  f: number;
  /** the camera pose (stage units), from chamberCam */
  pose: { pos: V3; look: V3; fov: number };
  /** seconds into the video where this beat starts (the cutterhead keeps turning across beats) */
  t0?: number;
  cut?: number;
  slurry?: number;
  /** extra light on the cut section (0..1): the work lights */
  lit?: number;
  bokeh?: number;
  children?: React.ReactNode;
};
/** the creek in section with the Mixshield at its face; children in machine metres */
export const ChamberWorld: React.FC<ChamberProps> = ({ f, pose, t0 = 0, cut = 1, slurry = 0.8, lit = 1, bokeh = 2.2, children }) => {
  const ts = t0 + f / 30;
  const L = clamp01(lit);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={{ near: 30, far: 160 }} fogColor="#cfd5d4" shadowBox={4} shadowAt={pose.look} quality="fast" softShadows={0} focus={pose.look} bokeh={bokeh} exposure={1.22}>
        <CamNow pose={pose} />
        {/* a soft front fill on the section, and work lights in front of the chambers and at the face */}
        <directionalLight position={[mx(4, 8, 30)[0], mx(4, 8, 30)[1] + 3, 4]} intensity={0.75} color="#fff1de" />
        <pointLight position={mx(-2.2, 2.5, 4.5)} intensity={0.32 * L} distance={2.6} decay={2} color="#ffe2b8" />
        <pointLight position={mx(-4.2, 4.5, 4)} intensity={0.24 * L} distance={2.4} decay={2} color="#e9f1ff" />
        <pointLight position={mx(1.4, 0.5, 4)} intensity={0.26 * L} distance={2.4} decay={2} color="#fff0d6" />
        <CreekScale>
          <ThaneCreek t={f + t0 * 30} tunnelTo={FACE + GAP} boats={false} city={false} birds={false} lights={1} />
          <group position={[FACE, CREEK.axis - MS.axis, 0]}>
            <Mixshield spin={ts * 0.21} cut={cut} slurry={slurry} push={0.55} ringsBuilt={2} trough={false} gantries={0}
              erector={PI + 0.6} reach={0.4} holding={0} crush={0.5 + 0.5 * Math.sin(ts * 7)} t={ts} />
          </group>
          <group position={[FACE, CREEK.axis, 0]}>{children}</group>
        </CreekScale>
      </DayStage>
    </Freeze>
  );
};

// ---- geometry without the three namespace: convex slabs from arrays ------------------------------------------------

/** a convex polygon in (sx, y) (sx = -z: the far side of the cut) extruded along x from x0 for `len`: positions and
 * flat normals, triangle by triangle (caps fanned from the centroid, a quad per edge) */
function slabArrays(poly: [number, number][], x0: number, len: number): { pos: Float32Array; nor: Float32Array } {
  const P: number[] = [], N: number[] = [];
  const n = poly.length;
  const cx = poly.reduce((a, p) => a + p[0], 0) / n, cy = poly.reduce((a, p) => a + p[1], 0) / n;
  const w = (x: number, p: [number, number]): [number, number, number] => [x, p[1], -p[0]];
  const tri = (a: number[], b: number[], c: number[], nn: number[]) => { P.push(...a, ...b, ...c); N.push(...nn, ...nn, ...nn); };
  // orientation of the polygon in (sx, y): the world normal of a cap depends on it
  let area = 0;
  for (let i = 0; i < n; i++) { const a = poly[i]!, b = poly[(i + 1) % n]!; area += a[0] * b[1] - b[0] * a[1]; }
  const ccw = area > 0;
  for (let i = 0; i < n; i++) {
    const a = poly[i]!, b = poly[(i + 1) % n]!;
    const [p, q] = ccw ? [a, b] : [b, a];
    // caps: front (x0 + len, normal +x) and back (x0, normal -x); winding chosen per cap
    tri(w(x0 + len, [cx, cy]), w(x0 + len, q), w(x0 + len, p), [1, 0, 0]);
    tri(w(x0, [cx, cy]), w(x0, p), w(x0, q), [-1, 0, 0]);
    // the side along this edge, its outward normal in (sx, y) → world (0, ny, -nsx)
    const ex = q[0] - p[0], ey = q[1] - p[1], L = Math.hypot(ex, ey) || 1;
    const nsx = ey / L, ny = -ex / L;
    const nn = [0, ny, -nsx];
    const a0 = w(x0, p), b0 = w(x0, q), a1 = w(x0 + len, p), b1 = w(x0 + len, q);
    tri(a0, a1, b1, nn);
    tri(a0, b1, b0, nn);
  }
  return { pos: new Float32Array(P), nor: new Float32Array(N) };
}
/** the far half of a disc of radius r below the level `hi`, as a convex polygon in (sx, y), counter-clockwise */
function halfDiscBelow(r: number, hi: number, n = 40): [number, number][] {
  const h = Math.min(r - 0.001, Math.max(-r + 0.05, hi));
  const a1 = Math.asin(h / r);
  const out: [number, number][] = [[0, -r]];
  for (let i = 0; i <= n; i++) { const a = -PI / 2 + (a1 + PI / 2) * (i / n); out.push([r * Math.cos(a), r * Math.sin(a)]); }
  out.push([0, h]);
  return out;
}
const q = (v: number, n = 25) => Math.round(v * n) / n;
const slabCache = new Map<string, { pos: Float32Array; nor: Float32Array }>();
const Slab: React.FC<{ k: string; make: () => { pos: Float32Array; nor: Float32Array }; children: React.ReactNode; renderOrder?: number }> = ({ k, make, children, renderOrder }) => {
  let a = slabCache.get(k);
  if (!a) { a = make(); slabCache.set(k, a); }
  return (
    <mesh renderOrder={renderOrder}>
      <bufferGeometry key={k}>
        <bufferAttribute attach="attributes-position" args={[a.pos, 3]} />
        <bufferAttribute attach="attributes-normal" args={[a.nor, 3]} />
      </bufferGeometry>
      {children}
    </mesh>
  );
};

/** the model's slurry colour in section (translucent, so the cutterhead's spokes show in it) */
const SlurryCut: React.FC = () => <meshStandardMaterial color="#86643e" roughness={0.3} metalness={0.05} transparent opacity={0.72} side={2} depthWrite={false} />;
const SlurryWet: React.FC = () => <meshPhysicalMaterial color="#7a5a37" roughness={0.18} metalness={0.05} clearcoat={0.8} clearcoatRoughness={0.2} />;

// ---- slurry ---------------------------------------------------------------------------------------------------------

/** the slurry in the gap: through the cutterhead's openings to the clay face, up to `level` (y) */
export const GapSlurry: React.FC<{ level: number }> = ({ level }) => {
  if (level < -RI + 0.05) return null;
  const lv = q(level);
  const x0 = -MS.headDepth - 0.02, len = GAP - 0.01 - x0;
  return <Slab k={`c73gap${lv}`} make={() => slabArrays(halfDiscBelow(MS.R - 0.03, lv), x0, len)}><SlurryCut /></Slab>;
};

type PlaneRef = { attributes: { position: { count: number; getX(i: number): number; getY(i: number): number; setZ(i: number, v: number): void; needsUpdate: boolean } }; computeVertexNormals(): void };
/** a rippled, glistening level on the excavation chamber's slurry (and the gap), rings spreading from x = `at` */
export const Level: React.FC<{ level: number; t: number; at?: number; k?: number }> = ({ level, t, at = -1.85, k = 1 }) => {
  const ref = useRef<PlaneRef | null>(null);
  const x1 = EX[1];
  const len = GAP - x1;
  const chord = Math.sqrt(Math.max(0, RI * RI - level * level));
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5;
      const x = x1 + u * len, z = -v * chord;
      const r = Math.hypot(x - at, z + 0.35);
      p.setZ(i, (k * 0.07 * Math.sin(r * 7 - t * 9) * Math.exp(-r * 0.6) + 0.015 * Math.sin(x * 5 + t * 3) * Math.cos(z * 3 - t * 2)) / Math.max(0.2, chord));
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  });
  if (level < -RI + 0.1 || level > RI - 0.1 || chord < 0.2) return null;
  return (
    <mesh position={[x1 + len / 2, level + 0.01, -chord / 2]} rotation-x={-PI / 2} scale={[len, chord, chord]}>
      <planeGeometry ref={ref as never} args={[1, 1, 40, 24]} />
      <SlurryWet />
    </mesh>
  );
};

/** the slurry jetting out of the feed line's nozzle (the crown of the excavation chamber) and falling to `level`;
 * `k` 0..1 how much is coming (the jet grows out on its word), splashes where it lands */
export const Pour: React.FC<{ f: number; k: number; level: number }> = ({ f, k, level }) => {
  if (k < 0.01) return null;
  const nz: V3 = [-2.34, 4.2, -0.25];
  const land = Math.max(level, -RI + 0.3);
  const reach = clamp01(k * 1.6);
  const drop = nz[1] - land;
  const N = 16;
  const pts: V3[] = Array.from({ length: N + 1 }, (_, i) => {
    const u = (i / N) * reach;
    const wob = 0.035 * Math.sin(f * 0.6 + u * 9);
    return [nz[0] + 0.55 * u + wob, nz[1] - drop * u * u - 0.12 * u, nz[2] + wob * 0.6];
  });
  const r = 0.19 * (0.6 + 0.4 * clamp01(k));
  const end = pts[N]!;
  return (
    <group>
      {pts.slice(0, -1).map((a, i) => {
        const b = pts[i + 1]!;
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        const rr = r * (1 - 0.25 * (i / N)) * (1 + 0.06 * Math.sin(f * 0.9 + i * 1.7));
        return (
          <group key={i}>
            <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation-z={Math.atan2(dy, dx) - PI / 2} scale={[rr, L * 1.04, rr]}>
              <cylinderGeometry args={[1, 1, 1, 14]} /><SlurryWet />
            </mesh>
            <mesh position={b} scale={rr}><sphereGeometry args={[1, 14, 10]} /><SlurryWet /></mesh>
          </group>
        );
      })}
      {reach >= 0.99 && Array.from({ length: 14 }, (_, i) => {
        const ph = (f * 0.07 + random(`c73pd${i}`)) % 1;
        const a = random(`c73pa${i}`) * TAU;
        const v = 0.5 + random(`c73pv${i}`) * 0.8;
        const y = land + 1.6 * v * ph - 2.4 * ph * ph;
        if (y < land - 0.05) return null;
        const s = 0.05 + 0.04 * random(`c73ps${i}`);
        return <mesh key={`d${i}`} position={[end[0] + Math.cos(a) * v * ph * 0.9, y, end[2] + Math.sin(a) * v * ph * 0.5 - 0.1]} scale={s}><sphereGeometry args={[1, 10, 8]} /><SlurryWet /></mesh>;
      })}
    </group>
  );
};

/** slurry grains streaming from the air cushion's chamber down, under the submerged wall and forward through the
 * cutterhead to the face (`k` 0..1 how many, `speed` how fast); drawn just in front of the cut */
export const Stream: React.FC<{ f: number; k: number; top: number; speed?: number; n?: number }> = ({ f, k, top, speed = 0.012, n = 36 }) => {
  if (k < 0.02) return null;
  const paths: [number, number][][] = [0, 1, 2].map((j) => {
    const o = j * 0.45;
    return [[-3.95 - o * 0.3, Math.min(top - 0.4, 1.5) - o], [-4.0 - o * 0.2, -4.4 - o * 0.3], [-3.6, -5.75 - o * 0.25], [-2.8, -5.85 - o * 0.2], [-2.1, -4.9 - o * 0.2], [-1.0, -3.1 + o * 0.4], [-0.2, -1.6 + o * 1.4], [GAP - 0.12, -0.9 + o * 2.4]];
  });
  const lens = paths.map((p) => { const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1])); return l; });
  const along = (j: number, u: number): [number, number] => {
    const p = paths[j]!, l = lens[j]!, d = u * l[l.length - 1]!;
    let i = 1;
    while (i < l.length - 1 && l[i]! < d) i++;
    const a = p[i - 1]!, b = p[i]!, t = clamp01((d - l[i - 1]!) / Math.max(1e-6, l[i]! - l[i - 1]!));
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const m = Math.round(n * clamp01(k));
  return (
    <group>
      {Array.from({ length: m }, (_, i) => {
        const u = (f * speed + random(`c73st${i}`)) % 1;
        const [x, y] = along(i % 3, u);
        const s = (0.06 + 0.05 * random(`c73ss${i}`)) * Math.min(1, u * 8, (1 - u) * 8);
        return (
          <mesh key={i} position={[x, y, 0.06]} scale={[s * 1.4, s, s]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color={i % 4 === 0 ? "#c9b08a" : "#4b3624"} roughness={0.8} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- the chamber traced, the wall lit ----------------------------------------------------------------------------

/** the excavation chamber traced on the section, a warm line drawn round it (`k` 0..1), a pulse on `hit` */
export const Outline: React.FC<{ f: number; k: number; hit?: number; out?: number }> = ({ f, k, hit, out = 1 }) => {
  if (k < 0.01 || out < 0.01) return null;
  const x0 = EX[1] + 0.04, x1 = EX[0] - 0.04, y0 = -RI + 0.12, y1 = RI - 0.12;
  const segs: [number, number, number, number][] = [[x0, y1, x1, y1], [x1, y1, x1, y0], [x1, y0, x0, y0], [x0, y0, x0, y1]];
  const total = segs.reduce((a, s) => a + Math.hypot(s[2] - s[0], s[3] - s[1]), 0);
  let left = clamp01(k) * total;
  const pulse = hit === undefined ? 0 : bump(f, hit, 16);
  const w = 0.09 * (1 + 0.5 * pulse);
  return (
    <group position={[0, 0, 0.12]}>
      <mesh position={[(x0 + x1) / 2, 0, -0.02]} scale={[x1 - x0, y1 - y0, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#ffd56a" transparent opacity={(0.08 + 0.14 * pulse) * out * clamp01(k)} depthWrite={false} toneMapped={false} />
      </mesh>
      {segs.map((s, i) => {
        const L = Math.hypot(s[2] - s[0], s[3] - s[1]);
        const u = clamp01(left / L);
        left -= L;
        if (u <= 0) return null;
        const ex = s[0] + (s[2] - s[0]) * u, ey = s[1] + (s[3] - s[1]) * u;
        return (
          <mesh key={i} position={[(s[0] + ex) / 2, (s[1] + ey) / 2, 0]} scale={[Math.abs(ex - s[0]) + w, Math.abs(ey - s[1]) + w, 0.04]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color="#ffd56a" transparent opacity={0.95 * out} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** a light passing down the submerged wall's cut edge (`at` the frame it starts, over `len`): the edge glows warm where
 * it is, a lamp travels with it, and the edge keeps a faint sheen after */
export const WallSweep: React.FC<{ f: number; at: number; len?: number }> = ({ f, at, len = 26 }) => {
  const n = 22;
  const u = (f - at) / len;
  const yTop = RI - 0.1, yBot = MS.wallOpen + 0.05;
  const ys = (yy: number) => yTop - (yTop - yBot) * yy;
  const sweepY = ys(clamp01(u));
  const after = clamp01(u) >= 1 ? 0.25 * (1 - clamp01((f - at - len) / 50)) : 0;
  const lampK = u < -0.05 || u > 1.1 ? 0 : Math.sin(clamp01(u) * PI) * 0.8 + 0.2;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = ys(i / n), b = ys((i + 1) / n);
        const mid = (a + b) / 2;
        if (Math.abs(mid) < 3.05) return null;
        const near = u < 0 || u > 1.15 ? 0 : Math.exp(-((mid - sweepY) ** 2) / 1.2);
        return (
          <mesh key={i} position={[MS.wallX - 0.06, mid, 0.02]} scale={[0.15, Math.abs(a - b) + 0.01, 0.04]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#e9e6de" emissive="#ffcf7a" emissiveIntensity={2.4 * near + after} roughness={0.3} metalness={0.6} />
          </mesh>
        );
      })}
      {lampK > 0.01 && <pointLight position={[MS.wallX + 0.6, sweepY, 1.4]} intensity={0.09 * lampK} distance={0.8} decay={2} color="#ffd9a0" />}
    </group>
  );
};

// ---- the air cushion --------------------------------------------------------------------------------------------

/** the air cushion: a big silver bubble filling the chamber behind the submerged wall, from the slurry's level `level`
 * to the crown; `k` 0..1 how present (it swells into place from the crown down), a slow breath, `swell` a push */
export const AirBubble: React.FC<{ level: number; k: number; t: number; swell?: number }> = ({ level, k, t, swell = 0 }) => {
  if (k < 0.01) return null;
  const kk = clamp01(k);
  const top = RI - 0.25;
  const hy = Math.max(0.3, (top - level) / 2) * (0.85 + 0.15 * kk) * (1 + 0.012 * Math.sin(t * 2.2) + 0.16 * swell);
  const cx = (CU[0] + CU[1]) / 2, hx = (CU[0] - CU[1]) / 2 - 0.05;
  return (
    <group>
      <mesh position={[cx, top - hy, -0.55]} scale={[hx * (1 + 0.12 * swell), hy, 1.25 * (1 + 0.15 * swell)]}>
        <sphereGeometry args={[1, 48, 32]} />
        <meshPhysicalMaterial color="#dfe7ee" metalness={0.55} roughness={0.07} clearcoat={1} clearcoatRoughness={0.04} transparent opacity={0.86 * kk} envMapIntensity={1.6} />
      </mesh>
      {/* a bright sheen line down its front, where the work light catches it */}
      <mesh position={[cx - hx * 0.25, top - hy * 0.9, 0.68 * (1 + 0.1 * swell)]} scale={[hx * 0.16, hy * 0.7, 0.02]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.45 * kk} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** the chamber behind the wall kept dark (the air cushion not shown yet), `k` 0..1: a dark core with soft edges */
export const Shade: React.FC<{ k: number }> = ({ k }) => {
  if (k < 0.01) return null;
  const cx = (CU[0] + CU[1]) / 2, w = CU[0] - CU[1];
  const tex = glowTexture();
  return (
    <group position={[cx, 0.6, 0.9]}>
      <mesh scale={[w + 0.1, 2 * RI - 2.2, 1]} renderOrder={4}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#0c0a08" transparent opacity={0.8 * clamp01(k)} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.01]} scale={[w * 2.2, 2 * RI + 1.5, 1]} renderOrder={4}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} color="#000000" transparent opacity={0.7 * clamp01(k)} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** a glint of silver in the dark: a star of light twinkling at `at` */
export const Glint: React.FC<{ f: number; at: V3; k: number; s?: number }> = ({ f, at, k, s = 0.9 }) => {
  if (k < 0.01) return null;
  const tw = 0.55 + 0.45 * Math.max(0, Math.sin(f * 0.21)) ** 3;
  const o = clamp01(k) * tw;
  const sp = (sx: number, sy: number, key: string) => (
    <sprite key={key} scale={[sx, sy, 1]} renderOrder={6}>
      <spriteMaterial map={glowTexture()} color="#eaf3ff" transparent opacity={o} depthWrite={false} depthTest={false} toneMapped={false} />
    </sprite>
  );
  return <group position={at}>{[sp(s * tw, s * tw, "a"), sp(s * 2.4 * tw, s * 0.12, "b"), sp(s * 0.12, s * 2.0 * tw, "c")]}</group>;
};

/** the air valve's handwheel on the supply line behind the bulkhead (turns `turn` radians), and the air hissing out
 * of the line's end into the cushion (`jet` 0..1) */
export const AirValve: React.FC<{ f: number; turn: number; jet: number }> = ({ f, turn, jet }) => {
  const vx = -5.6, vy = 5.6, vz = -1.2;
  const shake = jet > 0.05 ? 0.012 * Math.sin(f * 2.3) * jet : 0;
  const end: V3 = [MS.wallX - 0.5 + 0.02, 5.6, -1.2];
  const red = <meshStandardMaterial color="#c4281d" roughness={0.4} metalness={0.4} />;
  const steel = <meshStandardMaterial color="#9aa0a6" roughness={0.3} metalness={0.85} />;
  return (
    <group>
      <group position={[vx + shake, vy + 0.55, vz]} scale={2}>
        <mesh position={[0, -0.1, 0]} scale={[0.04, 0.25, 0.04]}><cylinderGeometry args={[1, 1, 1, 12]} />{steel}</mesh>
        <group rotation-y={turn}>
          <mesh rotation-x={PI / 2}><torusGeometry args={[0.3, 0.04, 10, 40]} />{red}</mesh>
          {[0, 1, 2].map((i) => <mesh key={i} rotation-y={(i / 3) * PI} scale={[0.6, 0.03, 0.04]}><boxGeometry args={[1, 1, 1]} />{red}</mesh>)}
          <mesh scale={[0.06, 0.06, 0.06]}><cylinderGeometry args={[1, 1, 1, 12]} />{steel}</mesh>
          <mesh position={[0.3, 0.05, 0]} scale={0.045}><sphereGeometry args={[1, 10, 8]} />{red}</mesh>
        </group>
      </group>
      {jet > 0.01 && Array.from({ length: 16 }, (_, i) => {
        const u = (f * 0.06 + i / 16) % 1;
        const a = random(`c73aj${i}`) * 0.9 - 0.45;
        const s = (0.45 + u * 1.4) * clamp01(jet);
        return (
          <sprite key={i} position={[end[0] - 0.05 - u * (0.45 + 0.2 * a), end[1] - 0.25 - u * (1.5 + a), end[2] + 0.2 + u * 0.9 + a * 0.4]} scale={[s, s, 1]}>
            <spriteMaterial map={glowTexture()} color="#f2f8ff" transparent opacity={0.75 * clamp01(jet) * (1 - u * 0.6)} depthWrite={false} depthTest={false} toneMapped={false} />
          </sprite>
        );
      })}
    </group>
  );
};

// ---- the pushes -------------------------------------------------------------------------------------------------------

export type Arrow = { from: [number, number]; to: [number, number] };
/** the creek water's push (blue) and the slurry's push (its own brown, lighter so it reads on the slurry) */
export const CREEK_BLUE = "#3d9be0";
export const SLURRY_TAN = "#d08f45";
/** the slurry's push once it matches the creek's (the studied vector-pressure-diagram: yellow against blue) */
export const PUSH_YELLOW = "#f2c21b";
/** a colour between two hex colours */
export const mixHex = (a: string, b: string, t: number): string => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const c = (i: number) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * clamp01(t)).toString(16).padStart(2, "0");
  return `#${c(0)}${c(1)}${c(2)}`;
};
/** where the two pushes meet: a soft glowing core on the face at each arrow row, `k` 0..1, a flare on `hit` */
export const MeetGlow: React.FC<{ f: number; k: number; hit?: number }> = ({ f, k, hit }) => {
  if (k < 0.01) return null;
  const flare = hit === undefined ? 0 : bump(f, hit, 18);
  return (
    <group>
      {[-4.4, -2.2, 0, 2.2, 4.4].map((y, i) => {
        const s = (0.9 + 0.08 * Math.sin(f * 0.23 + i)) * (1 + 0.6 * flare);
        return (
          <sprite key={i} position={[GAP, y, 0.45]} scale={[s, s, 1]} renderOrder={6}>
            <spriteMaterial map={glowTexture()} color="#fff3c4" transparent opacity={clamp01(k) * (0.7 + 0.3 * flare)} depthWrite={false} toneMapped={false} />
          </sprite>
        );
      })}
    </group>
  );
};
/** seconds into the video where each of these beats starts (so the cutterhead keeps turning across them) */
export const T0 = { wall: 11.5, pump: 15, even: 18.5, hold: 22.5 };
/** the creek's push on the face, from the ground ahead (deeper rows a little longer: the water presses harder lower down) */
export const CREEK_ARROWS: Arrow[] = [-4.4, -2.2, 0, 2.2, 4.4].map((y) => ({ from: [GAP + 4.0 + Math.max(0, -y) * 0.12, y], to: [GAP + 0.2, y] }));
/** the slurry's push on the face, from inside the chamber, head to head with the creek's */
export const SLURRY_ARROWS: Arrow[] = [-4.4, -2.2, 0, 2.2, 4.4].map((y) => ({ from: [-2.75, y], to: [GAP - 0.2, y] }));

/** thick round arrows lying just in front of the section: `k` 0..1 how far they have grown (and how solid), `w` the
 * shaft's radius (metres; thicker = harder), pushing gently while they live, shoving forward on `hit`; `alpha` dims */
export const PushArrows: React.FC<{ f: number; list: Arrow[]; k: number; w: number; color: string; hit?: number | number[]; z?: number; seed?: number; alpha?: number; xray?: boolean }> = ({
  f, list, k, w, color, hit, z = 0.35, seed = 0, alpha = 1, xray = false,
}) => {
  if (k < 0.01) return null;
  const o = Math.min(1, 0.35 + 0.75 * clamp01(k)) * clamp01(alpha);
  const hits = hit === undefined ? [] : Array.isArray(hit) ? hit : [hit];
  const shove = hits.reduce((a, h) => a + bump(f, h, 14), 0);
  const mat = <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} roughness={0.35} metalness={0.1} transparent opacity={o} depthWrite={!xray && o > 0.6} depthTest={!xray} />;
  return (
    <group position={[0, 0, z]}>
      {list.map((a, i) => {
        const dx = a.to[0] - a.from[0], dy = a.to[1] - a.from[1];
        const L = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const grow = clamp01(k * 1.15 - i * 0.03);
        const hl = Math.min(L * 0.4, w * 3.4), hw = w * 2.3;
        const ls = Math.max(0.001, L * grow - hl);
        const push = (0.08 * Math.sin(f * 0.19 + i * 1.3 + seed) - 0.08 + 0.18 * shove) * grow;
        const ww = w * (1 + 0.15 * shove);
        return (
          <group key={i} position={[a.from[0] + Math.cos(ang) * push, a.from[1] + Math.sin(ang) * push, 0]} rotation-z={ang}>
            <mesh position={[ls / 2, 0, 0]} rotation-z={-PI / 2} scale={[ww, ls, ww]} renderOrder={xray ? 9 : 0}><cylinderGeometry args={[1, 1, 1, 18]} />{mat}</mesh>
            <mesh position={[ls + hl / 2, 0, 0]} rotation-z={-PI / 2} scale={[hw, hl, hw]} renderOrder={xray ? 9 : 0}><coneGeometry args={[1, 1, 22]} />{mat}</mesh>
          </group>
        );
      })}
    </group>
  );
};

// ---- the face ------------------------------------------------------------------------------------------------------

const ClayWet: React.FC<{ flat?: boolean }> = ({ flat = false }) => <meshPhysicalMaterial color="#6f6150" roughness={0.5} clearcoat={0.45} clearcoatRoughness={0.35} side={2} flatShading={flat} />;
/** the clay face bulging toward the cutter: `b` metres at the middle (0 flat), its section at the cut, a tremble `shake` */
export const Bulge: React.FC<{ b: number; f: number; shake?: number }> = ({ b, f, shake = 0 }) => {
  const bb = Math.max(0, b) + shake * 0.03 * Math.sin(f * 1.7);
  if (bb < 0.015) return null;
  return (
    <group position={[GAP, 0.3, 0]}>
      <mesh scale={[bb, 3.2, 3.0]}><sphereGeometry args={[1, 40, 24, 1.5 * PI, 0.5 * PI, 0, PI]} /><ClayWet /></mesh>
      <mesh position={[0, 0, 0.004]} scale={[bb, 3.2, 1]}><circleGeometry args={[1, 40, PI / 2, PI]} /><meshStandardMaterial color="#8a7b64" roughness={0.9} side={2} /></mesh>
    </group>
  );
};

/** the slurry's skin on the clay face (the thin cake the pressed slurry leaves on it), glistening; `k` how present,
 * `glow` a flash where something meets it */
export const Skin: React.FC<{ k: number; glow?: number }> = ({ k, glow = 0 }) => {
  if (k < 0.01) return null;
  const th = 0.11 * clamp01(k);
  return (
    <mesh position={[GAP - th / 2 - 0.005, 0, -0.4]} scale={[th, 2 * (MS.R - 0.15), 0.84]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshPhysicalMaterial color="#a2825a" roughness={0.16} clearcoat={1} clearcoatRoughness={0.08} metalness={0.05} emissive="#ffb56a" emissiveIntensity={0.5 * glow} />
    </mesh>
  );
};

/** a clod of clay on the face at (x, y): `loose` 0..1 the crack round it opening and the clod easing out, `sag` metres
 * it has dropped, `tilt` radians (three lumps stuck together, so it reads as a broken clod, not a ball) */
export const Clod: React.FC<{ at: [number, number]; loose: number; sag: number; tilt: number }> = ({ at, loose, sag, tilt }) => {
  const out = 0.16 * clamp01(loose);
  return (
    <group position={[at[0], at[1], 0]}>
      {loose > 0.01 && (
        <mesh position={[0, 0, 0.012]} scale={[0.42, 0.5, 1]}>
          <ringGeometry args={[0.98, 1.14, 48, 1, PI / 2, PI]} />
          <meshBasicMaterial color="#1d1712" transparent opacity={0.9 * clamp01(loose)} depthWrite={false} />
        </mesh>
      )}
      <group position={[-out, -sag, -0.12]} rotation-z={tilt}>
        <mesh scale={[0.32, 0.4, 0.38]} rotation={[0.4, 0.7, 0.2]} castShadow><icosahedronGeometry args={[1, 3]} /><ClayWet /></mesh>
        <mesh position={[-0.08, 0.2, 0.05]} scale={[0.2, 0.22, 0.24]} rotation={[1.1, 0.2, 0.9]}><icosahedronGeometry args={[1, 2]} /><ClayWet /></mesh>
        <mesh position={[0.02, -0.22, 0.08]} scale={[0.22, 0.18, 0.22]} rotation={[0.3, 1.4, 0.5]}><icosahedronGeometry args={[1, 0]} /><ClayWet flat /></mesh>
      </group>
    </group>
  );
};

/** the bead's way through the clay to the face (machine x, y) */
export const BEAD_PATH: [number, number][] = [[2.55, 1.5], [2.15, 1.18], [1.78, 1.3], [1.42, 1.02], [1.08, 1.12], [GAP + 0.13, 1.02]];
function onPath(u: number): [number, number] {
  const p = BEAD_PATH;
  const l = [0];
  for (let i = 1; i < p.length; i++) l.push(l[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]));
  const d = clamp01(u) * l[l.length - 1]!;
  let i = 1;
  while (i < l.length - 1 && l[i]! < d) i++;
  const a = p[i - 1]!, b = p[i]!, t = clamp01((d - l[i - 1]!) / Math.max(1e-6, l[i]! - l[i - 1]!));
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
const Wet: React.FC = () => <meshBasicMaterial color="#2c2a26" transparent opacity={0.55} depthWrite={false} />;
/** a bead of creek water seeping through the clay toward the face: `born` 0..1 it swells out of a pore, `u` 0..1 along
 * its way, a dark wet trail behind it; `squash` 0..1 it flattens against the skin */
export const Bead: React.FC<{ f: number; born: number; u: number; squash: number }> = ({ f, born, u, squash }) => {
  if (born < 0.01) return null;
  const [x, y] = onPath(u);
  const r = 0.12 * clamp01(born) * (1 + 0.04 * Math.sin(f * 0.5));
  const trail = Array.from({ length: 26 }, (_, i) => i / 25).filter((v) => v <= u + 0.001);
  return (
    <group>
      {trail.map((v, i) => { const [tx, ty] = onPath(v); return <mesh key={i} position={[tx, ty, 0.03]} scale={[0.09, 0.07, 1]}><circleGeometry args={[1, 18]} /><Wet /></mesh>; })}
      <mesh position={[BEAD_PATH[0]![0] + 0.04, BEAD_PATH[0]![1], 0.03]} scale={[0.16 * born, 0.1 * born, 1]}><circleGeometry args={[1, 18]} /><Wet /></mesh>
      <mesh position={[x + 0.02 * squash, y, 0.1]} scale={[r * (1 - 0.35 * squash), r * (1 + 0.18 * squash), r * (1 + 0.15 * squash)]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshPhysicalMaterial color="#a9dcf5" roughness={0.04} metalness={0.15} clearcoat={1} clearcoatRoughness={0.02} emissive="#2a86c8" emissiveIntensity={0.35} transparent opacity={0.95} />
      </mesh>
    </group>
  );
};

/** a soft flash of light at a point (where the bead meets the skin) */
export const Flash: React.FC<{ at: V3; k: number; s?: number; color?: string }> = ({ at, k, s = 0.8, color = "#ffe7b8" }) => {
  if (k < 0.01) return null;
  return (
    <sprite position={at} scale={[s, s, 1]} renderOrder={6}>
      <spriteMaterial map={glowTexture()} color={color} transparent opacity={clamp01(k)} depthWrite={false} toneMapped={false} />
    </sprite>
  );
};

export default {};
