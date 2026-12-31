// The Mumbai High set's stage and small pieces (first made for v-20261231-72, why the waves pass through the platform),
// next to the platform and seabed models (offshore.tsx, offshorebed.tsx, never edited here):
// - `SeaWorld`: the open Arabian Sea in monsoon light (a high, hazy sun, grey-green haze only far out), metres at scale 1
//   like offshore.tsx; `BedWorld`: the museum section under the sea (offshorebed.tsx draws itself at MHB.S per metre);
//   `KS`/`KB` camera keys in metres for each;
// - `Heel`: what-if only: the whole platform rolling like a boat about a pivot; `SolidWall`: what-if steel plating
//   that fills every face of the jacket from below the water to the cellar deck, growing up on `k` and fading on `alpha`;
// - `Catwalk` with a flat-capped rail and a worker's `TeaCup` on it (chai, flat, a thread of steam);
// - `Crew`: workers in orange coveralls holding the main deck's rail, staggering with `sway`; `HardHat` rolling;
// - `DepthStaff`: red and white bands painted down a leg from the surface to the seabed;
// - `SeabedCut`: the cut face of the seabed under the cut-away sea (so the section never ends in sky);
// - `ExportPipe`: the concrete-coated export line on the seabed from the riser's foot toward the shore (+x), with a
//   cut-open window and oil beads running along it (`flow`);
// - `MarkerBuoy`: a yellow pipeline marker buoy with its X topmark, bobbing on the swell;
// - `ReservoirGlow`: a soft amber glow in the bed's oil layer, `half` metres either side of the platform;
// - `WellGlow`: light running down a well's path (offshorebed.tsx `mhbWellAt`); `MudPuff`: mud kicked up by a blow;
// - `DeckOnBed`: offshore.tsx's topsides set on the bed section, with leg stubs from the bed's legs up to them;
// - `GhostBore`: what-if: a straight bore that isn't there, drawn as light;
// - `crestAt`: the `breakAt` that puts offshore.tsx's breaking crest at a chosen x.
// Pure functions of their props (frames `f` or seconds `t`, as named); no clocks, no Math.random; no figure typed here.
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import * as THREE from "three";
import { DayStage } from "./stage";
import type { V3 } from "./stage";
import type { PathKey } from "./jamnagar";
import { Plume } from "./jamnagar";
import { CD, MD, MH, Topsides, legAt } from "./offshore";
import { MHB, mb, mhbWellAt } from "./offshorebed";
import { EARTH, earthMaterial } from "./nature";
import { Person } from "./models";
import { finish } from "../materials";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const k = clamp01((x - a) / (b - a || 1)); return k * k * (3 - 2 * k); };
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---- the stages and the camera -----------------------------------------------------------------------------------------

/** a monsoon day off Mumbai: the sun high and a little behind-left of the usual camera (+z, +x side), through haze */
export const OFFSHORE_SUN: V3 = [-16, 30, -12];

/** the open sea (metres): haze only from 360 m out, a softer sun for the monsoon */
export const SeaWorld: React.FC<{ f: number; look: V3; shadowBox?: number; exposure?: number; focus?: V3 | null; children: React.ReactNode }> = ({ f, look, shadowBox = 60, exposure = 1.2, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={OFFSHORE_SUN} fog={{ near: 360, far: 1000 }} fogColor="#c4ced2" shadowBox={shadowBox} shadowAt={look}
      quality="fast" softShadows={0} exposure={exposure} focus={focus} grade="day">
      {children}
    </DayStage>
  </Freeze>
);

/** the section under the sea (stage units, MHB.S per metre): no sky, a museum light on the cut face */
export const BedWorld: React.FC<{ f: number; look: V3; shadowBox?: number; exposure?: number; children: React.ReactNode }> = ({ f, look, shadowBox = 30, exposure = 1.3, children }) => (
  <Freeze frame={f}>
    <DayStage under sun={[-14, 30, 18]} fog={{ near: 120, far: 400 }} fogColor="#141a1c" shadowBox={shadowBox} shadowAt={look}
      quality="fast" softShadows={0} exposure={exposure}>
      {children}
    </DayStage>
  </Freeze>
);

/** a camera key in sea metres */
export const KS = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos, look, fov, ...(glide !== undefined ? { glide } : {}) });
/** a camera key in the bed's metres (turned into its stage units) */
export const KB = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos: mb(pos), look: mb(look), fov, ...(glide !== undefined ? { glide } : {}) });

/** the `breakAt` (seconds) that puts offshore.tsx's breaking crest at `x` metres at `t` seconds (it runs +x from MH.crest.from) */
export const crestAt = (t: number, x: number) => t - (x - MH.crest.from) / MH.crest.speed;

/** 0..1..0 over `len` frames from `hit` */
export const kickAt = (f: number, hit: number, len = 14) => (f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));

// ---- what-if: a platform that rolls, and a jacket filled in like a wall ---------------------------------------------------

/** rolls everything inside about `pivot` (metres) by `roll` radians about z (the top toward +x for a negative roll) and
 * `pitch` about x, shifted `shift` metres along +x */
export const Heel: React.FC<{ roll: number; pitch?: number; shift?: number; pivot?: V3; children: React.ReactNode }> = ({ roll, pitch = 0, shift = 0, pivot = [0, -4, 0], children }) => (
  <group position={[pivot[0] + shift, pivot[1], pivot[2]]} rotation={[pitch, 0, roll]}>
    <group position={[-pivot[0], -pivot[1], -pivot[2]]}>{children}</group>
  </group>
);

const FACES: [number, number][] = [[4, 7], [0, 3], [0, 4], [3, 7]];
const WALL_BOTTOM = -7, WALL_TOP = CD - 1.7;
function wallGeo(a: number, b: number, top: number): THREE.BufferGeometry {
  const ny = Math.max(2, Math.round((top - WALL_BOTTOM) / 0.5)), nx = 16;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const base = new THREE.Color("#868c91"), seam = new THREE.Color("#4c5256"), rust = new THREE.Color("#7c5b45"), growth = new THREE.Color("#3e4a3e"), c = new THREE.Color();
  for (let j = 0; j <= ny; j++) {
    const y = WALL_BOTTOM + ((top - WALL_BOTTOM) * j) / ny;
    const pa = legAt(a, y), pb = legAt(b, y);
    for (let i = 0; i <= nx; i++) {
      const u = i / nx, p = lerp3(pa, pb, u);
      pos.push(p[0], p[1], p[2]);
      const band = Math.abs(((y - WALL_BOTTOM) % 3) - 1.5) > 1.35 || Math.abs(((u * 6) % 1) - 0.5) > 0.47;
      c.copy(band ? seam : base);
      c.lerp(rust, 0.5 * smooth(5, 1, y) * smooth(-3, 0, y) * (0.6 + 0.4 * Math.sin(u * 37 + y)));
      c.lerp(growth, 0.6 * smooth(-0.5, -3, y));
      col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * (nx + 1) + i;
    idx.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** what-if: solid steel plating on every face of the jacket, from 7 m under the water to under the cellar deck; it grows
 * up out of the sea as `k` goes 0 → 1 and fades on `alpha` */
export const SolidWall: React.FC<{ k: number; alpha?: number }> = ({ k, alpha = 1 }) => {
  const top = WALL_BOTTOM + (WALL_TOP - WALL_BOTTOM) * clamp01(k);
  const tq = Math.round(top * 2) / 2;
  const geos = useMemo(() => (tq <= WALL_BOTTOM + 0.6 ? [] : FACES.map(([a, b]) => wallGeo(a, b, tq))), [tq]);
  const mat = useMemo(() => finish(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.55, side: THREE.DoubleSide, transparent: true }), "paint"), []);
  mat.opacity = clamp01(alpha);
  mat.depthWrite = alpha > 0.95;
  if (alpha < 0.02 || geos.length === 0) return null;
  return <group>{geos.map((g, i) => <mesh key={i} geometry={g} material={mat} castShadow receiveShadow />)}</group>;
};

// ---- the catwalk and the tea cup -----------------------------------------------------------------------------------------

/** the catwalk along the jacket's south face (z+), between legs 6 and 7, at `CATWALK.y` */
export const CATWALK = { y: 8.5, x: [3, 21] as [number, number], z0: legAt(6, 8.5)[2] + 0.7, w: 1.0, rail: 1.1 };
/** where the flat rail cap is (the cup stands on it) at x */
export const railTop = (x: number): V3 => [x, CATWALK.y + CATWALK.rail + 0.04, CATWALK.z0 + CATWALK.w];

export const Catwalk: React.FC = () => {
  const m = useMemo(() => ({
    grate: finish(new THREE.MeshStandardMaterial({ color: "#8f8a7c", metalness: 0.6, roughness: 0.6 }), "metal"),
    rail: finish(new THREE.MeshStandardMaterial({ color: "#e2b21f", metalness: 0.3, roughness: 0.5 }), "paint"),
    bracket: finish(new THREE.MeshStandardMaterial({ color: "#d9a417", metalness: 0.35, roughness: 0.55 }), "paint"),
  }), []);
  const { y, x, z0, w, rail } = CATWALK;
  const len = x[1] - x[0], cx = (x[0] + x[1]) / 2, zOut = z0 + w;
  const posts = Array.from({ length: Math.round(len / 1.5) + 1 }, (_, i) => x[0] + (i * len) / Math.round(len / 1.5));
  return (
    <group>
      <mesh position={[cx, y, z0 + w / 2]} material={m.grate} castShadow receiveShadow><boxGeometry args={[len, 0.08, w]} /></mesh>
      {/* toe plate and the flat-capped top rail, the mid rail */}
      <mesh position={[cx, y + 0.1, zOut]} material={m.rail}><boxGeometry args={[len, 0.15, 0.02]} /></mesh>
      <mesh position={[cx, y + rail, zOut]} material={m.rail} castShadow><boxGeometry args={[len, 0.05, 0.12]} /></mesh>
      <mesh position={[cx, y + rail * 0.5, zOut]} rotation-z={Math.PI / 2} material={m.rail}><cylinderGeometry args={[0.025, 0.025, len, 8]} /></mesh>
      {posts.map((px, i) => <mesh key={i} position={[px, y + rail / 2, zOut]} material={m.rail} castShadow><cylinderGeometry args={[0.028, 0.028, rail, 8]} /></mesh>)}
      {/* brackets back to the legs */}
      {[6, 7].map((leg) => {
        const p = legAt(leg, y - 0.6);
        const a: V3 = [p[0], y - 0.6, p[2]], b: V3 = [p[0], y - 0.05, zOut];
        const l = Math.hypot(b[1] - a[1], b[2] - a[2]);
        return <mesh key={leg} position={lerp3(a, b, 0.5)} rotation-x={Math.atan2(b[2] - a[2], b[1] - a[1])} material={m.bracket} castShadow><boxGeometry args={[0.18, l, 0.18]} /></mesh>;
      })}
    </group>
  );
};

/** a worker's chai cup standing on the rail cap at `at` (its foot): white enamel, a handle, the tea's flat surface (a tilt
 * of `tilt` radians if the cup tips), a thread of steam (`f` frames) */
export const TeaCup: React.FC<{ at: V3; f: number; tilt?: number; ry?: number }> = ({ at, f, tilt = 0, ry = 0.5 }) => {
  const geo = useMemo(() => {
    const pts = [[0, 0], [0.026, 0], [0.03, 0.004], [0.036, 0.04], [0.041, 0.082], [0.043, 0.086], [0.039, 0.086], [0.0375, 0.08], [0.033, 0.04], [0.025, 0.008], [0, 0.008]]
      .map(([r, h]) => new THREE.Vector2(r, h));
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  const m = useMemo(() => ({
    cup: finish(new THREE.MeshStandardMaterial({ color: "#f3f0e8", roughness: 0.25, metalness: 0 }), "ceramic"),
    rim: new THREE.MeshStandardMaterial({ color: "#2f5f8a", roughness: 0.3 }),
    tea: new THREE.MeshStandardMaterial({ color: "#a2622f", roughness: 0.12, metalness: 0 }),
  }), []);
  const shimmer = 0.0004 * Math.sin(f * 0.9);
  return (
    <group position={at} rotation-y={ry}>
      <group rotation-z={tilt}>
        <mesh geometry={geo} material={m.cup} castShadow receiveShadow />
        <mesh position={[0, 0.0845, 0]} rotation-x={Math.PI / 2} material={m.rim}><torusGeometry args={[0.041, 0.0018, 6, 40]} /></mesh>
        <mesh position={[0.046, 0.048, 0]} material={m.cup} castShadow><torusGeometry args={[0.017, 0.0045, 10, 24, Math.PI * 1.25]} /></mesh>
        {/* the tea: flat, only a faint shimmer of light on it */}
        <mesh position={[0, 0.072 + shimmer, 0]} rotation-x={-Math.PI / 2} material={m.tea}><circleGeometry args={[0.0365, 40]} /></mesh>
      </group>
      <Plume at={[0, 0.09, 0]} t={f} k={0.55} col="#ffffff" n={8} rise={0.12} spread={0.012} size={0.03} rate={0.025} opacity={0.35} />
    </group>
  );
};

// ---- people on the deck --------------------------------------------------------------------------------------------------

/** workers in orange coveralls on the main deck by its south rail; `sway` −1..1 leans them with the deck's roll (they grab
 * the rail and crouch) */
export const CREW: { feet: V3; yaw: number }[] = [
  { feet: [-3, MD, 15.6], yaw: Math.PI / 2 },
  { feet: [1.4, MD, 15.9], yaw: Math.PI / 2 + 0.3 },
  { feet: [-9, MD, 15.2], yaw: Math.PI / 2 - 0.2 },
];
export const Crew: React.FC<{ sway: number; f: number }> = ({ sway, f }) => (
  <group>
    {CREW.map((c, i) => {
      const s = Math.abs(sway), side = Math.sign(sway) || 1;
      const reach = 1.05 - 0.25 * s;
      const hands: [V3, V3] = [[c.feet[0] - 0.35 + side * 0.2 * s, MD + reach, 16.9], [c.feet[0] + 0.35 + side * 0.2 * s, MD + reach, 16.9]];
      return (
        <group key={i}>
          <Person feet={c.feet} yaw={c.yaw} hands={hands} lean={0.08 + 0.3 * s + 0.02 * Math.sin(f * 0.07 + i)} crouch={0.35 * s} shirt={i === 1 ? "#d9661c" : "#e5751f"} />
          {/* the hard hat */}
          <mesh position={[c.feet[0] + 0.15 * s * side, MD + 1.72 - 0.25 * s, c.feet[2] + 0.1 * s]} material={HAT()} castShadow><sphereGeometry args={[0.15, 16, 10, 0, TAU, 0, Math.PI / 2]} /></mesh>
        </group>
      );
    })}
  </group>
);
let hatM: THREE.MeshStandardMaterial | null = null;
const HAT = () => (hatM ??= finish(new THREE.MeshStandardMaterial({ color: "#f2f0ea", roughness: 0.35 }), "plastic"));

/** a hard hat on the main deck: it sits at `at` until frame `hit` (of `f`), jumps loose with a little hop and then rolls
 * `roll` metres along x (it spins as it goes) */
export const HardHat: React.FC<{ at: V3; roll: number; f: number; hit: number }> = ({ at, roll, f, hit }) => {
  const r = f < hit ? 0 : roll * smooth(hit, hit + 8, f);
  const hop = 0.25 * kickAt(f, hit, 10);
  return (
  <group position={[at[0] + r, at[1] + 0.12 + hop, at[2]]} rotation={[Math.PI / 2, 0, -r / 0.15]}>
    <mesh material={HAT()} castShadow><sphereGeometry args={[0.15, 16, 10, 0, TAU, 0, Math.PI / 2]} /></mesh>
    <mesh position={[0, 0.005, 0]} material={HAT()}><cylinderGeometry args={[0.2, 0.2, 0.012, 20]} /></mesh>
  </group>
  );
};

// ---- down the leg ----------------------------------------------------------------------------------------------------------

/** red and white bands painted down leg `leg` from the surface to the seabed, on its side toward +z; `k` 0..1 paints
 * them on from the top */
export const DepthStaff: React.FC<{ leg: number; k: number; bands?: number }> = ({ leg, k, bands = 15 }) => {
  const m = useMemo(() => ({
    red: finish(new THREE.MeshStandardMaterial({ color: "#c83a26", roughness: 0.5 }), "paint"),
    white: finish(new THREE.MeshStandardMaterial({ color: "#eeeae0", roughness: 0.5 }), "paint"),
  }), []);
  const n = Math.round(bands * clamp01(k));
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const y0 = -(MH.depth * i) / bands, y1 = -(MH.depth * (i + 1)) / bands;
        const a = legAt(leg, y0), b = legAt(leg, y1);
        const c = lerp3(a, b, 0.5), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const tilt = Math.atan2(b[2] - a[2], a[1] - b[1]), lean = Math.atan2(b[0] - a[0], a[1] - b[1]);
        return (
          <mesh key={i} position={[c[0], c[1], c[2]]} rotation={[-tilt, 0, lean]} material={i % 2 ? m.white : m.red}>
            <cylinderGeometry args={[1.0, 1.0, l * 0.98, 24, 1, true, -0.7, 1.4]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** the cut face of the seabed under offshore.tsx's cut-away sea: mud and clay down `depth` metres below the mudline */
export const SeabedCut: React.FC<{ depth?: number; front?: number }> = ({ depth = 28, front = MH.cutZ }) => {
  const mat = useMemo(() => earthMaterial({ layers: EARTH.seabed, top: -MH.depth, depth }), [depth]);
  return (
    <mesh position={[0, -MH.depth - depth / 2, front - 90]} material={mat} receiveShadow>
      <boxGeometry args={[360, depth, 180]} />
    </mesh>
  );
};

// ---- the export pipeline ---------------------------------------------------------------------------------------------------

/** where the export line leaves the riser's foot (leg 6) and runs toward the shore (+x), on the mudline */
export const PIPE = { y: -MH.depth + 0.6, z: legAt(6, -MH.depth)[2] - 2.5, x0: legAt(6, -MH.depth)[0] + 3, x1: 175, r: 0.6, window: [34, 54] as [number, number] };
/** a point on the pipe's axis at x */
export const pipeAt = (x: number): V3 => [x, PIPE.y, PIPE.z];

/** the concrete-coated export line on the seabed with field joints, an elbow up to the riser, a window cut in its near
 * side between PIPE.window (red cut edges) and oil beads running toward the shore inside it (`flow` 0..1, `f` frames) */
export const ExportPipe: React.FC<{ f: number; flow: number; open?: number }> = ({ f, flow, open = 1 }) => {
  const m = useMemo(() => ({
    coat: finish(new THREE.MeshStandardMaterial({ color: "#7d7a72", roughness: 0.9 }), "concrete"),
    steel: finish(new THREE.MeshStandardMaterial({ color: "#5b5f63", metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide }), "metal"),
    cut: new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.5, side: THREE.DoubleSide }),
    inside: new THREE.MeshStandardMaterial({ color: "#1a1612", roughness: 0.6, side: THREE.BackSide }),
    oil: new THREE.MeshStandardMaterial({ color: "#2a1a0c", roughness: 0.15, metalness: 0.1 }),
    joint: finish(new THREE.MeshStandardMaterial({ color: "#3b3f42", metalness: 0.6, roughness: 0.5 }), "metal"),
  }), []);
  const { y, z, x0, x1, r, window: [w0, w1] } = PIPE;
  const seg = (a: number, b: number, key: string) => (
    <mesh key={key} position={[(a + b) / 2, y, z]} rotation-z={Math.PI / 2} material={m.coat} castShadow receiveShadow><cylinderGeometry args={[r, r, b - a, 24]} /></mesh>
  );
  const op = clamp01(open);
  const wl = w1 - w0, wc = (w0 + w1) / 2;
  const beads = Array.from({ length: 26 }, (_, i) => {
    const u = ((i / 26 + f * 0.011) % 1 + 1) % 1;
    return { x: w0 + 0.5 + u * (wl - 1), dy: 0.18 * Math.sin(i * 2.3), dz: 0.18 * Math.cos(i * 1.7), s: 0.1 + 0.06 * ((i * 7) % 3) };
  });
  const riserFoot = legAt(6, -MH.depth + 4);
  return (
    <group>
      {/* the elbow up to the riser on leg 6 */}
      <mesh position={[x0 - 1.4, y + 1.6, z + 1.2]} rotation={[0.5, 0, 0.6]} material={m.coat} castShadow><cylinderGeometry args={[r, r, 4.4, 20]} /></mesh>
      <mesh position={[riserFoot[0] + 1.6, -MH.depth + 3.8, riserFoot[2] - 1.4]} material={m.joint}><sphereGeometry args={[r * 1.1, 16, 12]} /></mesh>
      {op < 0.99 ? seg(x0, x1, "all") : [seg(x0, w0, "a"), seg(w1, x1, "b")]}
      {op >= 0.99 && (
        <group position={[wc, y, z]} rotation-z={Math.PI / 2}>
          {/* the far half of the coat and the steel wall, opened toward the camera (+z) */}
          <mesh material={m.coat} rotation-y={0}><cylinderGeometry args={[r, r, wl, 24, 1, true, Math.PI * 0.15, Math.PI * 1.7]} /></mesh>
          <mesh material={m.steel}><cylinderGeometry args={[r * 0.8, r * 0.8, wl, 24, 1, true, Math.PI * 0.15, Math.PI * 1.7]} /></mesh>
          <mesh material={m.inside}><cylinderGeometry args={[r * 0.79, r * 0.79, wl, 24, 1, true]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[0, (s * wl) / 2, 0]} rotation-x={Math.PI / 2} material={m.cut}><ringGeometry args={[r * 0.8, r, 24]} /></mesh>)}
        </group>
      )}
      {op >= 0.99 && flow > 0.01 && beads.map((b, i) => (
        <mesh key={i} position={[b.x, y + b.dy, z + b.dz]} material={m.oil} scale={b.s * clamp01(flow * 2 - (i % 4) * 0.2)}><sphereGeometry args={[1, 12, 10]} /></mesh>
      ))}
      {Array.from({ length: Math.floor((x1 - x0) / 12.2) }, (_, i) => x0 + 6 + i * 12.2).filter((x) => x < w0 - 0.5 || x > w1 + 0.5 || op < 0.99).map((x) => (
        <mesh key={x} position={[x, y, z]} rotation-z={Math.PI / 2} material={m.joint}><cylinderGeometry args={[r * 1.02, r * 1.02, 0.7, 24, 1, true]} /></mesh>
      ))}
    </group>
  );
};

/** a yellow pipeline marker buoy (a can with an X topmark and a light) at `at` on the swell, bobbing with `t` seconds */
export const MarkerBuoy: React.FC<{ at: V3; t: number }> = ({ at, t }) => {
  const m = useMemo(() => ({
    y: finish(new THREE.MeshStandardMaterial({ color: "#f1c21b", roughness: 0.5 }), "paint"),
    dark: finish(new THREE.MeshStandardMaterial({ color: "#2b2d2f", roughness: 0.6, metalness: 0.4 }), "metal"),
    lamp: new THREE.MeshStandardMaterial({ color: "#fff2b0", emissive: new THREE.Color("#ffd24a"), emissiveIntensity: 0.6 + 0.6 * 0 }),
  }), []);
  const bob = 0.5 * Math.sin(t * 1.3), rx = 0.12 * Math.sin(t * 1.1 + 0.5), rz = 0.1 * Math.sin(t * 0.9);
  const lampOn = (t * 0.5) % 1 < 0.15;
  return (
    <group position={[at[0], at[1] + bob, at[2]]} rotation={[rx, 0, rz]}>
      <mesh position={[0, 0.4, 0]} material={m.y} castShadow><cylinderGeometry args={[1.5, 1.7, 2.4, 32]} /></mesh>
      <mesh position={[0, -0.9, 0]} material={m.dark}><cylinderGeometry args={[1.7, 1.2, 0.6, 32]} /></mesh>
      <mesh position={[0, 1.7, 0]} material={m.y} castShadow><cylinderGeometry args={[0.9, 1.4, 0.4, 24]} /></mesh>
      {[-1, 1].map((s) => [0, 1].map((k) => (
        <mesh key={`${s}${k}`} position={[s * 0.6, 3.4 + k * 0.0, 0]} rotation-z={s * 0.55} material={m.y} castShadow><boxGeometry args={[0.18, 2.8, 0.18]} /></mesh>
      )))}
      <mesh position={[0, 3.3, 0]} rotation-z={0.6} material={m.y} castShadow><boxGeometry args={[0.18, 2.6, 0.18]} /></mesh>
      <mesh position={[0, 3.3, 0]} rotation-z={-0.6} material={m.y} castShadow><boxGeometry args={[0.18, 2.6, 0.18]} /></mesh>
      <mesh position={[0, 2.6, 0]} material={m.dark}><cylinderGeometry args={[0.07, 0.07, 2.4, 8]} /></mesh>
      <mesh position={[0, 4.9, 0]} material={m.lamp}><sphereGeometry args={[0.22, 12, 10]} /></mesh>
      {lampOn && (
        <sprite position={[0, 4.9, 0]} scale={[3, 3, 1]}>
          <spriteMaterial map={glowTexture()} color="#ffd24a" transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      )}
    </group>
  );
};

// ---- under the seabed ------------------------------------------------------------------------------------------------------

/** an amber glow in the bed section's oil layer (between the reservoir top and the oil-water contact), `half` metres
 * either side of x = 0, soft at its ends; `k` 0..1 its strength, `f` frames for a slow shimmer, `hit` a flare. Stage units
 * (inside BedWorld) */
export const ReservoirGlow: React.FC<{ half: number; k: number; f: number; hit?: number }> = ({ half, k: k0, f, hit }) => {
  // it flares once on `hit` (the word that names it), then settles to `k`
  const k = k0 * (1 + (hit === undefined ? 0 : 0.8 * kickAt(f, hit, 16)));
  const tex = glowTexture();
  const { top, owc } = MHB.reservoir;
  const h = top - owc, cy = (top + owc) / 2;
  const n = Math.max(1, Math.round(half / 14));
  if (k < 0.01) return null;
  return (
    <group scale={MHB.S}>
      {Array.from({ length: 2 * n + 1 }, (_, i) => {
        const x = ((i - n) / Math.max(1, n)) * Math.max(0, half - 12);
        const fl = 0.8 + 0.2 * Math.sin(f * 0.09 + i * 1.3);
        return (
          <sprite key={i} position={[x, cy, 1.5]} scale={[34, h * 2.2, 1]} renderOrder={6}>
            <spriteMaterial map={tex} color="#ffb24a" transparent opacity={0.5 * k * fl} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** light along well `i`'s path (offshorebed.tsx's mhbWellAt) from its top to `k` (0..1), on the cut plane; stage units */
export const WellGlow: React.FC<{ i: number; k: number; f: number; hit?: number; up?: boolean; color?: string; r?: number; alpha?: number }> = ({ i, k, f, hit, up = false, color = "#ffd27a", r = 0.22, alpha = 0.55 }) => {
  const n = 40, upto = Math.round(clamp01(k) * n);
  const tex = glowTexture();
  if (upto < 1) return null;
  // from `hit` a bright pulse runs along the lit part in 24 frames (down from the platform, or `up` from the toe)
  const u = hit === undefined || f < hit ? -1 : (f - hit) / 24;
  const head = up ? 1 - u : u;
  return (
    <group>
      {Array.from({ length: upto + 1 }, (_, j) => {
        const p = mhbWellAt(i, j / n);
        const near = u < 0 || u > 1.2 ? 0 : Math.max(0, 1 - Math.abs(j / Math.max(1, upto) - head) * 6);
        const s = r * (4 + 5 * near);
        return (
          <sprite key={j} position={[p[0], p[1], p[2] + 0.25]} scale={[s, s, 1]} renderOrder={7}>
            <spriteMaterial map={tex} color={color} transparent opacity={Math.min(1, alpha + 0.45 * near)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** mud kicked up round `at` (stage units) for 30 frames from `hit` */
export const MudPuff: React.FC<{ at: V3; f: number; hit: number; s?: number }> = ({ at, f, hit, s = 1 }) => {
  const u = (f - hit) / 30;
  if (u < 0 || u > 1) return null;
  const tex = glowTexture();
  return (
    <group position={at}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * TAU + 0.4;
        const d = s * (0.3 + 1.6 * Math.sqrt(u));
        return (
          <sprite key={i} position={[Math.cos(a) * d, s * (0.15 + 0.6 * u) * (0.6 + 0.4 * Math.sin(i * 2.1)), Math.sin(a) * d * 0.6 + 0.3]} scale={[s * (0.8 + 1.4 * u), s * (0.6 + 1.0 * u), 1]}>
            <spriteMaterial map={tex} color="#7a6a55" transparent opacity={0.6 * (1 - u)} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** a bed leg (offshorebed.tsx's layout: the platform's legs with the front row 4..7 upright on the cut z = 0, the back row
 * moved by the same shift) at height y, in the bed's metres */
const ZF = legAt(4, -MH.depth)[2];
const bedLeg = (i: number, y: number): V3 => { const p = legAt(i, y); return [p[0], y, i >= 4 ? 0 : p[2] - ZF]; };

/** offshore.tsx's topsides set on the bed section (both in metres, inside the bed's MHB.S scale), centred over the bed's
 * legs, on stubs from each bed leg where it leaves the water up to the deck's column over it; `t` seconds */
export const DeckOnBed: React.FC<{ t: number }> = ({ t }) => {
  const mat = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#e2b21f", metalness: 0.3, roughness: 0.5 }), "paint"), []);
  const zc = Array.from({ length: 8 }, (_, i) => bedLeg(i, MHB.top)[2]).reduce((a, b) => a + b, 0) / 8;
  const stubs = Array.from({ length: 8 }, (_, i) => {
    const top = legAt(i, CD - 0.2);
    return [bedLeg(i, MHB.top - 1), [top[0], top[1], top[2] + zc]] as [V3, V3];
  });
  return (
    <group scale={MHB.S}>
      {stubs.map(([a, b], i) => {
        const c = lerp3(a, b, 0.5), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
        return <mesh key={i} position={c} quaternion={q} material={mat} castShadow><cylinderGeometry args={[0.95, 0.95, l, 20]} /></mesh>;
      })}
      <group position={[0, 0, zc]}>
        <Topsides t={t} />
      </group>
    </group>
  );
};

/** a straight bore that isn't there (a what-if): glow from `a` to `b` (stage units) drawn on to `k` 0..1, a pulse from
 * `hit` running down it */
export const GhostBore: React.FC<{ a: V3; b: V3; k: number; f: number; hit?: number; color?: string; r?: number }> = ({ a, b, k, f, hit, color = "#ffe0a0", r = 0.22 }) => {
  const n = 40, upto = Math.round(clamp01(k) * n);
  const tex = glowTexture();
  if (upto < 1) return null;
  const u = hit === undefined || f < hit ? -1 : (f - hit) / 24;
  return (
    <group>
      {Array.from({ length: upto + 1 }, (_, j) => {
        const p = lerp3(a, b, j / n);
        const near = u < 0 || u > 1.2 ? 0 : Math.max(0, 1 - Math.abs(j / Math.max(1, upto) - u) * 6);
        const s = r * (4 + 5 * near);
        return (
          <sprite key={j} position={[p[0], p[1], p[2] + 0.25]} scale={[s, s, 1]} renderOrder={7}>
            <spriteMaterial map={tex} color={color} transparent opacity={Math.min(1, 0.45 + 0.45 * near)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </sprite>
        );
      })}
    </group>
  );
};

export default {};
