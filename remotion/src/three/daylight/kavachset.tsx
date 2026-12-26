// The Kavach set's stage and small pieces (first made for v-20261226-71, how Kavach stops two trains on one line), next
// to the models (kavachloco.tsx, kavachtrack.tsx, kavachstation.tsx, kavachcab.tsx, kavachcoach.tsx; never edited
// here): a winter dawn in thick fog (the sky hidden behind the fog colour, the sun low and dim) that can clear to a dry
// daylight; flat winter fields with rows of wheat and mustard and trees fading into the fog, or dry scrub country; the
// overhead line's masts, cantilevers and contact wire (a WAP-7 runs under the wire); and the pieces the story acts
// with: a headlight or signal lamp seen through fog (a soft halo that does not fade with the fog), a bead of light
// running along a path with its thread drawn behind it, radio rings spreading from an antenna, and pulses travelling
// from one antenna to another. Units: metres; the track runs along x with its centre line at z = 0, ground y = 0. Pure
// functions of their props (no clocks, no Math.random: seeded `random` only); no figure is typed here.
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { finish } from "../materials";
import { barkMap, galvanised, leafMap } from "./materials";
import { DayStage } from "./stage";
import type { V3 } from "./stage";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0..1..0 over `len` frames from `hit` (a flash or swell on a spoken word) */
const kick = (f: number, hit: number | undefined, len = 14) => (hit === undefined || f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));

// ---- the stage ---------------------------------------------------------------------------------------------------------

/** the dawn fog's colour (a cool grey with a little warmth from the low sun) and the clear day's haze */
export const FOG_COLOR = "#74828f";
export const HAZE_COLOR = "#dfe3e2";
/** fog ranges: inside the cab and under the engine, along the line, high over it, the thinning payoff, a clear day */
export const FOG = {
  thick: { near: 4, far: 62 },
  line: { near: 10, far: 130 },
  high: { near: 40, far: 330 },
  thin: { near: 80, far: 520 },
  clear: { near: 260, far: 1500 },
};
/** the low winter sun behind the fog, from the -x, +z quarter */
export const DAWN_SUN: V3 = [-30, 10, 26];
/** the dry day's sun, high */
export const DAY_SUN: V3 = [-14, 34, 18];

/** hides the painted sky while the fog is thick (the fog colour fills the background) and dims the sun to `sunK` */
const FogSky: React.FC<{ hide: boolean; color: string; sunK: number }> = ({ hide, color, sunK }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.traverse((o) => { if (o.userData && (o.userData as { sky?: boolean }).sky) o.visible = !hide; });
    scene.background = hide ? new THREE.Color(color) : null;
    const sun = scene.getObjectByName("sun") as THREE.DirectionalLight | undefined;
    if (sun) sun.intensity = 3.9 * sunK;
  });
  return null;
};

/** The Kavach stage. `clear` 0 is the foggy winter dawn with `fog` (a FOG range), 1 the dry clear day; between, the fog
 * thins out (the range grows) and the sky comes back once it has nearly gone. `shadowBox` in metres round `look`. */
export const KavachWorld: React.FC<{
  f: number; look: V3; fog?: { near: number; far: number }; clear?: number; shadowBox?: number; exposure?: number;
  overlay?: React.ReactNode; focus?: V3 | null; children: React.ReactNode;
}> = ({ f, look, fog = FOG.line, clear = 0, shadowBox = 14, exposure, overlay, focus = null, children }) => {
  const c = clamp01(clear);
  const e = c * c;
  const range = { near: lerp(fog.near, FOG.clear.near, e), far: lerp(fog.far, FOG.clear.far, e) };
  const color = `#${new THREE.Color(FOG_COLOR).lerp(new THREE.Color(HAZE_COLOR), c).getHexString()}`;
  const sun: V3 = [lerp(DAWN_SUN[0], DAY_SUN[0], c), lerp(DAWN_SUN[1], DAY_SUN[1], c), lerp(DAWN_SUN[2], DAY_SUN[2], c)];
  return (
    <Freeze frame={f}>
      <DayStage sun={sun} fog={range} fogColor={color} shadowBox={shadowBox} shadowAt={look} quality="fast" softShadows={0}
        exposure={exposure ?? lerp(1.0, 1.25, c)} overlay={overlay} focus={focus}
        grade={{ base: "day", saturation: lerp(0.82, 1.1, c), warmth: lerp(-0.06, 0.08, c), contrast: lerp(0.22, 0.34, c) }}>
        <FogSky hide={c < 0.85} color={color} sunK={lerp(0.32, 1, c)} />
        {children}
      </DayStage>
    </Freeze>
  );
};

// ---- glow textures -----------------------------------------------------------------------------------------------------

let glowT: THREE.CanvasTexture | null = null;
function glowTex(): THREE.CanvasTexture {
  if (glowT) return glowT;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 2, 128, 128, 126);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.12, "rgba(255,255,255,0.85)");
  gr.addColorStop(0.35, "rgba(255,255,255,0.28)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  glowT = new THREE.CanvasTexture(c);
  return glowT;
}
let ringT: THREE.CanvasTexture | null = null;
function ringTex(): THREE.CanvasTexture {
  if (ringT) return ringT;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 90, 128, 128, 126);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.55, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  ringT = new THREE.CanvasTexture(c);
  return ringT;
}
const glowMats = new Map<string, THREE.SpriteMaterial>();
function glowMat(key: string, color: string, tex: THREE.Texture): THREE.SpriteMaterial {
  let m = glowMats.get(key);
  if (!m) {
    m = new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
    glowMats.set(key, m);
  }
  return m;
}

/** A lamp seen through fog: a soft halo `s` metres across round `at`, with a bright core and a faint horizontal flare,
 * that the fog does not swallow (a headlight hundreds of metres off still reads as a growing glow). `k` 0..1 how bright;
 * on `hit` (frame `f`) it flares up and settles. */
export const FogLamp: React.FC<{ at: V3; k: number; s?: number; color?: string; flare?: number; id: string; f?: number; hit?: number; xray?: boolean; solid?: boolean }> = ({ at, k, s: s0 = 6, color = "#fff2d0", flare = 1, id, f = 0, hit, xray = false, solid = false }) => {
  // `xray`: the glow shows through whatever stands in front of it (a reader under the bogie, a valve under the desk)
  // `solid`: the halo tints what is behind it (normal blending) instead of adding light: a red lamp still reads red
  // against white fog
  const halo = useMemo(() => new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false, depthTest: !xray, blending: solid ? THREE.NormalBlending : THREE.AdditiveBlending, fog: false, toneMapped: false }), [color, xray, solid]);
  const core = useMemo(() => new THREE.SpriteMaterial({ map: glowTex(), color: "#ffffff", transparent: true, depthWrite: false, depthTest: !xray, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }), [xray]);
  const kh = kick(f, hit, 16);
  const kk = clamp01(k * (1 + 0.5 * kh));
  const s = s0 * (1 + 0.45 * kh);
  if (kk < 0.01) return null;
  halo.opacity = 0.75 * kk; core.opacity = kk;
  return (
    <group position={at} name={`lamp-${id}`}>
      <sprite material={halo} scale={[s, s, 1]} />
      <sprite material={core} scale={[s * 0.22, s * 0.22, 1]} />
      {flare > 0 && <sprite material={halo} scale={[s * 2.6 * flare, s * 0.09, 1]} />}
    </group>
  );
};

/** Brake sparks seen as light: a flickering orange glow at each wheel's rail contact (`at`, world points), `k` 0..1 how
 * hard the blocks bite; seeded flicker, so the same frame always glows the same. Reads from far off, where the loco's
 * own spark streaks are too thin to see. */
export const WheelGlow: React.FC<{ at: V3[]; k: number; f: number; id: string; s?: number }> = ({ at, k, f, id, s = 1.1 }) => {
  if (k < 0.01) return null;
  return (
    <group name={`wheelglow-${id}`}>
      {at.map((p, i) => {
        const fl = 0.55 + 0.45 * random(`${id}-${i}-${f}`);
        return <FogLamp key={i} id={`${id}${i}`} at={p} k={k * fl} s={s * (0.8 + 0.4 * random(`${id}-s-${i}-${f}`))} color="#ffa23a" flare={0} />;
      })}
    </group>
  );
};

// ---- light that travels --------------------------------------------------------------------------------------------------

const Y_UP = new THREE.Vector3(0, 1, 0);
function rod(a: V3, b: V3): { p: V3; q: THREE.Quaternion; len: number } {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(Y_UP, len > 1e-6 ? d.clone().normalize() : Y_UP);
  return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q, len };
}
/** the point `u` 0..1 of the way along a polyline, and how far along each corner is */
export function along(pts: V3[], u: number): V3 {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1], p[2] - pts[i]![2]));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = clamp01(u) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]! || i === seg.length - 1) {
      const k = seg[i]! > 0 ? Math.min(1, d / seg[i]!) : 0;
      const a = pts[i]!, b = pts[i + 1]!;
      return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
    }
    d -= seg[i]!;
  }
  return pts[pts.length - 1]!;
}

const rodGeo = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
/** A bead of light running along `pts` (`k` 0..1 how far it has got) with its thread drawn behind it from the start;
 * `fade` 0..1 dims the whole thread away. `r` is the thread's radius, the bead `r * 9` across; on `hit` (frame `f`) the
 * bead flares as it sets off. */
export const LightBead: React.FC<{ pts: V3[]; k: number; r?: number; color?: string; fade?: number; id: string; f?: number; hit?: number; xray?: boolean }> = ({ pts, k, r = 0.04, color = "#3fd2ff", fade = 0, id, f = 0, hit, xray = false }) => {
  const thread = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, depthTest: !xray, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }), [color, xray]);
  const bead = glowMat(`bead|${color}|${xray ? "x" : ""}`, color, glowTex());
  bead.depthTest = !xray;
  const kk = clamp01(k), op = 1 - clamp01(fade);
  if (kk < 0.005 || op < 0.01) return null;
  thread.opacity = 0.8 * op;
  // the thread: each corner-to-corner piece up to the bead
  const head = along(pts, kk);
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1], p[2] - pts[i]![2]));
  const total = seg.reduce((a, b) => a + b, 0);
  let left = kk * total;
  const pieces: [V3, V3][] = [];
  for (let i = 0; i < seg.length && left > 0; i++) {
    const a = pts[i]!, b = pts[i + 1]!;
    if (left >= seg[i]!) { pieces.push([a, b]); left -= seg[i]!; }
    else { const t = left / seg[i]!; pieces.push([a, [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]]); left = 0; }
  }
  return (
    <group name={`bead-${id}`}>
      {pieces.map(([a, b], i) => { const R = rod(a, b); return <mesh key={i} geometry={rodGeo} material={thread} position={R.p} quaternion={R.q} scale={[r, R.len, r]} />; })}
      {kk < 1 && <sprite material={bead} position={head} scale={[r * 9 * (1 + 0.8 * kick(f, hit, 12)), r * 9 * (1 + 0.8 * kick(f, hit, 12)), 1]} />}
      {kk >= 1 && <sprite material={bead} position={head} scale={[r * 6 * op, r * 6 * op, 1]} />}
    </group>
  );
};

/** Radio rings spreading from `at` in a flat plane (`tilt` from the horizontal), each growing to `R` metres and fading,
 * one every `every` frames while `k` > 0. */
export const RadioRings: React.FC<{ at: V3; t: number; k: number; R?: number; every?: number; color?: string; tilt?: number; id: string; xray?: boolean }> = ({ at, t, k, R = 12, every = 14, color = "#7fe3ff", tilt = 0, id, xray = false }) => {
  const mats = useMemo(() => [0, 1, 2, 3].map(() => new THREE.MeshBasicMaterial({ map: ringTex(), color, transparent: true, depthWrite: false, depthTest: !xray, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, side: THREE.DoubleSide })), [color, xray]);
  const kk = clamp01(k);
  if (kk < 0.01) return null;
  const life = every * 4;
  return (
    <group position={at} rotation-x={-Math.PI / 2 + tilt} name={`rings-${id}`}>
      {mats.map((m, i) => {
        const u = (((t + i * every) % life) + life) % life / life;
        m.opacity = kk * (1 - u) * 0.9;
        const s = 0.3 + u * R * 2;
        return <mesh key={i} material={m} scale={[s, s, 1]}><planeGeometry args={[1, 1]} /></mesh>;
      })}
    </group>
  );
};

/** Pulses of light travelling from `a` to `b` (radio between two antennas): `n` beads spaced along the line, moving
 * `speed` of the way per frame; `k` 0..1 how many have set off (they leave one after another); on `hit` they swell. */
export const Pulses: React.FC<{ a: V3; b: V3; t: number; k: number; n?: number; speed?: number; s?: number; color?: string; id: string; hit?: number }> = ({ a, b, t, k, n = 5, speed = 0.02, s = 1.2, color = "#7fe3ff", id, hit }) => {
  const m = glowMat(`pulse|${color}`, color, glowTex());
  const kk = clamp01(k);
  if (kk < 0.01) return null;
  return (
    <group name={`pulses-${id}`}>
      {Array.from({ length: n }, (_, i) => {
        if (i / n > kk) return null;
        const u = ((t * speed + i / n) % 1 + 1) % 1;
        const p: V3 = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * 0.06 * Math.hypot(b[0] - a[0], b[2] - a[2]), lerp(a[2], b[2], u)];
        const sc = s * (0.7 + 0.6 * Math.sin(u * Math.PI)) * (1 + 0.6 * kick(t, hit, 16));
        return <sprite key={i} material={m} position={p} scale={[sc, sc, 1]} />;
      })}
    </group>
  );
};

// ---- the land ----------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function fieldTex(dry: boolean): THREE.CanvasTexture {
  const key = dry ? "dry" : "wet";
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  const rr = (i: number) => random(`kfield${key}${i}`);
  if (dry) {
    g.fillStyle = "#b08a5c"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 2600; i++) {
      g.globalAlpha = 0.25 + rr(i) * 0.35;
      g.fillStyle = rr(i + 9000) > 0.6 ? "#8c6a43" : rr(i + 9100) > 0.5 ? "#c7a376" : "#7c7a48";
      const s = 3 + rr(i + 5000) * 16;
      g.beginPath(); g.arc(rr(i + 1000) * 1024, rr(i + 2000) * 1024, s, 0, Math.PI * 2); g.fill();
    }
  } else {
    // fields in strips of different crops (young wheat, mustard in flower, ploughed earth), furrows across each
    const cols = ["#5f7d3a", "#7c8f3c", "#c8b23a", "#6a5a40", "#56763a"];
    let y = 0, i = 0;
    while (y < 1024) {
      const h = 90 + rr(i) * 170;
      g.fillStyle = cols[Math.floor(rr(i + 50) * cols.length)]!; g.fillRect(0, y, 1024, h);
      g.globalAlpha = 0.18; g.fillStyle = "#2c2a1c";
      for (let x = 0; x < 1024; x += 9) g.fillRect(x, y, 3, h);
      g.globalAlpha = 0.5; g.fillStyle = "#4b4330"; g.fillRect(0, y + h - 4, 1024, 5);
      g.globalAlpha = 1; y += h; i++;
    }
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

/** Instanced meshes from a list of matrices (and colours). */
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; list: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geo, mat, list, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    list.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [list, colors]);
  return <instancedMesh ref={ref} args={[geo, mat, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const mtx = (p: V3, ry = 0, s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(...s));

const trunkGeo = new THREE.CylinderGeometry(0.16, 0.26, 1, 7);
const crownGeo = new THREE.IcosahedronGeometry(1, 1);
const bushGeo = new THREE.IcosahedronGeometry(1, 1);

/** Flat country either side of the line: winter fields in strips with trees and their crowns in clumps (or, `dry`, ochre
 * scrub with low thorn bushes), kept clear of the track (`clear` metres either side) and of the station's yard
 * (x `yard[0]..yard[1]`, out to `yardZ` on the -z side). `R` the half-size of the land. */
export const Fields: React.FC<{ dry?: boolean; R?: number; clear?: number; yard?: [number, number]; yardZ?: number; trees?: number; seed?: string }> = ({ dry = false, R = 300, clear = 9, yard = [-24, 30], yardZ = -22, trees = 160, seed = "kf" }) => {
  const ground = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: fieldTex(dry), roughness: 0.95, metalness: 0 }), "clay"), [dry]);
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ map: barkMap(), roughness: 0.9 }), []);
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ map: leafMap(), roughness: 0.85, color: dry ? "#9a9a6a" : "#ffffff" }), [dry]);
  const { trunks, crowns, tints } = useMemo(() => {
    const trunks: THREE.Matrix4[] = [], crowns: THREE.Matrix4[] = [], tints: THREE.Color[] = [];
    let n = 0, i = 0;
    while (n < trees && i < trees * 6) {
      i++;
      const x = (random(`${seed}x${i}`) * 2 - 1) * R;
      const z = (random(`${seed}z${i}`) * 2 - 1) * R;
      if (Math.abs(z) < clear + 6) continue;
      if (x > yard[0] && x < yard[1] && z < 0 && z > yardZ) continue;
      const h = dry ? 1.2 + random(`${seed}h${i}`) * 1.4 : 6 + random(`${seed}h${i}`) * 7;
      const w = dry ? 1 + random(`${seed}w${i}`) * 1.2 : 2.6 + random(`${seed}w${i}`) * 2.6;
      if (!dry) trunks.push(mtx([x, h * 0.35, z], 0, [1, h * 0.7, 1]));
      for (let j = 0; j < (dry ? 2 : 3); j++) {
        const a = random(`${seed}a${i}${j}`) * Math.PI * 2, d = w * 0.45 * random(`${seed}d${i}${j}`);
        crowns.push(mtx([x + Math.cos(a) * d, dry ? w * 0.45 : h * 0.72 + j * w * 0.22, z + Math.sin(a) * d], a, [w * (0.8 + 0.3 * (j % 2)), w * 0.75, w * 0.9]));
        tints.push(new THREE.Color().setHSL(dry ? 0.16 : 0.24 + random(`${seed}c${i}${j}`) * 0.06, dry ? 0.18 : 0.35, dry ? 0.42 : 0.3 + random(`${seed}l${i}${j}`) * 0.12));
      }
      n++;
    }
    return { trunks, crowns, tints };
  }, [dry, R, clear, yard, yardZ, trees, seed]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]} material={ground} receiveShadow><planeGeometry args={[R * 2, R * 2]} /></mesh>
      {trunks.length > 0 && <Inst geo={trunkGeo} mat={bark} list={trunks} />}
      <Inst geo={dry ? bushGeo : crownGeo} mat={leaf} list={crowns} colors={tints} />
    </group>
  );
};

// ---- the overhead line ---------------------------------------------------------------------------------------------------

const mastGeo = new THREE.BoxGeometry(0.22, 1, 0.3);
const armGeo = new THREE.CylinderGeometry(0.04, 0.04, 1, 8);
const insGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.45, 10);
const wireGeo = new THREE.CylinderGeometry(0.008, 0.008, 1, 5);

/** The 25 kV overhead line along the track from `x0` to `x1`: galvanised masts every `every` metres on the `side` of the
 * line (z), each with its cantilever (stay and register arms) and insulators, the messenger wire and the contact wire at
 * `wireY` (rail top + the WAP-7's 5.3 m), droppers between them. */
export const Catenary: React.FC<{ x0: number; x1: number; every?: number; side?: number; wireY: number; skip?: [number, number][] }> = ({ x0, x1, every = 55, side = 3.6, wireY, skip = [] }) => {
  const galv = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: galvanised(), roughness: 0.5, metalness: 0.7 }), "metal"), []);
  const wire = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6a5236", roughness: 0.45, metalness: 0.8 }), []);
  const ins = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a4a2a", roughness: 0.35, metalness: 0 }), []);
  const H = wireY + 2.4;
  const xs = useMemo(() => {
    const o: number[] = [];
    for (let x = x0; x <= x1; x += every) if (!skip.some(([a, b]) => x > a && x < b)) o.push(x);
    return o;
  }, [x0, x1, every, skip]);
  const { masts, arms, stays, insl, drops } = useMemo(() => {
    const masts: THREE.Matrix4[] = [], arms: THREE.Matrix4[] = [], stays: THREE.Matrix4[] = [], insl: THREE.Matrix4[] = [], drops: THREE.Matrix4[] = [];
    const rodM = (a: V3, b: V3, r = 1) => { const R = rod(a, b); return new THREE.Matrix4().compose(new THREE.Vector3(...R.p), R.q, new THREE.Vector3(r, R.len, r)); };
    for (const x of xs) {
      masts.push(mtx([x, H / 2, side], 0, [1, H, 1]));
      arms.push(rodM([x, wireY + 0.15, side - 0.1], [x, wireY + 0.15, -0.3]));
      stays.push(rodM([x, H - 0.2, side - 0.1], [x, wireY + 1.2, 0.2]));
      insl.push(mtx([x, wireY + 0.15, side - 0.45], 0), mtx([x, H - 0.35, side - 0.3], 0));
    }
    for (let x = x0; x < x1; x += 9) drops.push(mtx([x, wireY + 0.6, 0], 0, [1, 1.2, 1]));
    return { masts, arms, stays, insl, drops };
  }, [xs, H, side, wireY, x0, x1]);
  const len = x1 - x0, mid = (x0 + x1) / 2;
  return (
    <group>
      <Inst geo={mastGeo} mat={galv} list={masts} />
      <Inst geo={armGeo} mat={galv} list={arms} />
      <Inst geo={armGeo} mat={galv} list={stays} />
      <Inst geo={insGeo} mat={ins} list={insl} shadow={false} />
      <Inst geo={wireGeo} mat={wire} list={drops} shadow={false} />
      {[wireY, wireY + 1.2].map((y) => (
        <mesh key={y} geometry={wireGeo} material={wire} position={[mid, y, 0]} rotation-z={Math.PI / 2} scale={[y === wireY ? 1.6 : 1.3, len, y === wireY ? 1.6 : 1.3]} />
      ))}
    </group>
  );
};

export default {};
