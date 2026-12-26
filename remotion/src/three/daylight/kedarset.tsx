// The Kedarnath flood set's stage and small pieces (first made for v-20261226-72), in metres in the valley's frame
// (kedarvalley.tsx: the temple at the origin facing +z, the glacier up the valley at -z, east +x). Additive: it only
// imports the valley, temple and rock kits and never changes how they draw.
// - `KedarWorld`: the DayStage for a time of day (`night` 0..1 from `kedarStage`), its fog kept in metres whatever the
//   scale the set is drawn at (`s` stage units per metre: 0.05 for the whole valley, 0.25 for the temple yard), plus a
//   lightning `flash` that lifts the exposure.
// - `KedarSpace`: the group that draws metres at scale `s`; `KS(s)` makes camera keys in metres for that scale.
// - `templeAt`: the temple model turned into the valley's frame (its door from +x to +z) and helpers for its faces.
// - `Lightning` (+ `flashAt`): a jagged bolt over the ridge on each hit frame, flickering for a few frames.
// - `FlowArrows`: chevrons streaming along a path (the way water runs), `k` how present, `hit` a surge.
// - `CourseLines`: thin warm lines tracing slab courses across a wall face, writing on from the bottom course up.
// - `PathBoard`: a green painted path sign on two steel posts, a small label over a big line, both from props.
// - `Billboard`: turns its children to face the camera (for a '?' over the flood seen from above).
// - `SprayVeil`: a standing cloud of spray and mist over a point (the hidden parting point), churning.
// - `ChipScar`: a fresh, lighter chip knocked out of a stone face with two hairline cracks, appearing on `hit`.
// - `Pilgrim`: a `Person` with a shawl over the shoulders.
// - `FineRain`: thin, short, faint rain streaks in a box round the camera, thinned out right in front of the lens
//   (the valley's rain reads as bars close up); its drops keep the same size on screen at any drawing scale.
// Pure functions of their props and the frame (no clocks, no Math.random; seeded random only); no figure is typed here.
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage } from "./stage";
import type { V3 } from "./stage";
import type { PathKey } from "./jamnagar";
import { KV, kedarStage } from "./kedarvalley";
import { KT } from "./kedarnath";
import { Person } from "./models";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const R = (s: string) => random(`kset${s}`);

// ---- the stage ------------------------------------------------------------------------------------------------------

/** the stage for the set: `night` 0 (morning sun) .. 1 (the night of the flood), `s` the scale the set is drawn at,
 * `flash` 0..1 a lightning flash, `look` the camera's target (stage units) for the shadow box */
export const KedarWorld: React.FC<{ f: number; look: V3; night?: number; s?: number; flash?: number; shadowBox?: number; children: React.ReactNode }> = ({
  f, look, night = 0, s = KV.S, flash = 0, shadowBox = 12, children,
}) => {
  const st = kedarStage(night);
  const fs = s / KV.S;
  // the night is read by the viewer, not only felt (animator, 2026-12-26): a brighter, less blue night than the
  // valley's own stage so the brown flood, the grey stone and the rock read on a phone; a flash lifts it, never whites out
  const n = clamp01(night);
  const exposure = st.exposure * (1 + 0.75 * n) * (1 + 0.7 * clamp01(flash));
  const grade = n > 0.5 ? { base: "night" as const, warmth: -0.07, saturation: 1.18, contrast: 0.36, lift: 0.004, gain: 1.04 } : st.grade;
  return (
    <Freeze frame={f}>
      <DayStage sun={st.sun} fog={{ near: st.fog.near * fs, far: Math.min(590, st.fog.far * fs) }} fogColor={st.fogColor} grade={grade}
        shadowBox={shadowBox} shadowAt={look} quality="fast" softShadows={0} exposure={exposure}>
        {children}
      </DayStage>
    </Freeze>
  );
};

/** metres drawn at `s` stage units per metre */
export const KedarSpace: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => <group scale={s}>{children}</group>;

/** camera keys in metres for a set drawn at scale `s` */
export const KS = (s: number) => (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({
  at, pos: [pos[0] * s, pos[1] * s, pos[2] * s], look: [look[0] * s, look[1] * s, look[2] * s], fov, ...(glide !== undefined ? { glide } : {}),
});

// ---- the temple in the valley's frame -------------------------------------------------------------------------------

/** the turn that puts the temple model (door +x) in the valley (door +z) */
export const TEMPLE_YAW = -Math.PI / 2;
/** a point of the temple model (its own metres) in the valley's frame */
export const templeAt = (p: V3): V3 => [-p[2], p[1], p[0]];
/** the sanctum's back wall in the valley: its face plane z, half width, foot and top */
export const BACK = { z: KT.backWall.x, half: KT.backWall.z1, y0: KT.backWall.y0, y1: KT.backWall.y1 };
/** the sanctum's west face (the model's near +z wall, the one with the lit slab) in the valley: plane x, z range */
export const WEST = { x: -KT.sanctum.z, z0: KT.sanctum.x0, z1: KT.sanctum.x1, y0: KT.platformH, y1: KT.sanctum.top };

// ---- lightning ------------------------------------------------------------------------------------------------------

/** how bright the lightning is at frame `f` for strikes at `hits` (0..1): a hard flash, a flicker, then gone */
export function flashAt(f: number, hits: number[]): number {
  let v = 0;
  for (const h of hits) {
    const d = f - h;
    if (d < 0 || d > 9) continue;
    const k = d < 1 ? 1 : d < 3 ? 0.35 : d < 4 ? 0.8 : Math.exp(-(d - 4) / 1.6) * 0.6;
    v = Math.max(v, k);
  }
  return v;
}

const glowMat = (color: string) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false, fog: false });

/** a lightning bolt from `at` (its top, metres) down `len` metres, a new jagged shape for each strike in `hits` */
export const Lightning: React.FC<{ f: number; hits: number[]; at: V3; len?: number; width?: number; seed?: string }> = ({ f, hits, at, len = 600, width = 5, seed = "bolt" }) => {
  const core = useMemo(() => glowMat("#f4f2ff"), []);
  const halo = useMemo(() => glowMat("#9fb4ff"), []);
  const unit = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6, 1), []);
  let idx = -1, k = 0;
  hits.forEach((h, i) => { const v = flashAt(f, [h]); if (v > k) { k = v; idx = i; } });
  if (idx < 0 || k < 0.05) return null;
  core.opacity = clamp01(k * 1.2);
  halo.opacity = 0.35 * k;
  // the bolt: a main channel of 14 kinks and two forks
  const pts: V3[] = [at];
  for (let i = 1; i <= 14; i++) {
    const prev = pts[i - 1]!;
    pts.push([prev[0] + (R(`${seed}${idx}x${i}`) - 0.5) * len * 0.12, at[1] - (len * i) / 14, prev[2] + (R(`${seed}${idx}z${i}`) - 0.5) * len * 0.06]);
  }
  const segs: [V3, V3, number][] = [];
  for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1]!, pts[i]!, width]);
  for (const j of [4, 8]) {
    let p = pts[j]!;
    for (let i = 1; i <= 4; i++) {
      const q: V3 = [p[0] + (R(`${seed}${idx}f${j}${i}`) - 0.3) * len * 0.1, p[1] - len * 0.05, p[2]];
      segs.push([p, q, width * 0.5]);
      p = q;
    }
  }
  return (
    <group>
      {segs.map(([a, b, w], i) => {
        const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const L = d.length();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
        const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        return (
          <group key={i} position={mid} quaternion={q}>
            <mesh geometry={unit} material={core} scale={[w * 0.5, L, w * 0.5]} />
            <mesh geometry={unit} material={halo} scale={[w * 2.6, L, w * 2.6]} />
          </group>
        );
      })}
    </group>
  );
};

// ---- flow arrows ----------------------------------------------------------------------------------------------------

const CHEV = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0.5); s.lineTo(0.55, -0.15); s.lineTo(0.55, -0.5); s.lineTo(0, 0.12); s.lineTo(-0.55, -0.5); s.lineTo(-0.55, -0.15); s.lineTo(0, 0.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
  g.translate(0, 0, -0.06);
  g.rotateX(-Math.PI / 2); // lying flat, pointing -z ... turned to +z below
  g.rotateY(Math.PI);
  return g;
})();

/** chevrons streaming along `path` (metres), lying flat a little over it and pointing the way it runs: the way the water
 * goes. `k` 0..1 how present (they write on from the start of the path), `n` chevrons, `s` their size (metres), `speed`
 * path lengths per frame, `hit` a surge (they swell and speed up for a moment) */
export const FlowArrows: React.FC<{ f: number; path: V3[]; k: number; n?: number; s?: number; speed?: number; color?: string; hit?: number; lift?: number }> = ({
  f, path, k, n = 8, s = 4, speed = 0.006, color = "#7fd4ff", hit, lift = 1,
}) => {
  const mat = useMemo(() => glowMat(color), [color]);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(p[0], p[1] + lift, p[2]))), [path, lift]);
  const kk = clamp01(k);
  if (kk < 0.01) return null;
  const surge = hit === undefined || f < hit || f > hit + 18 ? 0 : Math.sin(((f - hit) / 18) * Math.PI);
  mat.opacity = 0.9 * Math.min(1, kk * 2);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = (i / n + f * speed * (1 + surge)) % 1;
        if (u > kk) return null;
        const p = curve.getPointAt(u), tg = curve.getTangentAt(u);
        const yaw = Math.atan2(tg.x, tg.z);
        const fade = Math.min(1, u / 0.08, (1 - u) / 0.08);
        const sc = s * (0.6 + 0.4 * fade) * (1 + 0.35 * surge);
        return <mesh key={i} geometry={CHEV} material={mat} position={p} rotation-y={yaw} scale={[sc, sc, sc]} />;
      })}
    </group>
  );
};

// ---- slab courses ---------------------------------------------------------------------------------------------------

/** warm lines along the bed joints of a wall face: from `a` along `dir` for `w` metres, one every `step` from y0 for `n`
 * courses; `k` 0..1 writes them on from the bottom course up; `hit` makes them pulse once; `off` pushes them off the face
 * along its normal `nrm` */
export const CourseLines: React.FC<{ a: V3; dir: V3; nrm: V3; w: number; y0: number; step: number; n: number; k: number; f: number; hit?: number; color?: string; off?: number }> = ({
  a, dir, nrm, w, y0, step, n, k, f, hit, color = "#ffc46a", off = 0.06,
}) => {
  const mat = useMemo(() => glowMat(color), [color]);
  if (k < 0.01) return null;
  const pulse = hit === undefined || f < hit || f > hit + 16 ? 0 : Math.sin(((f - hit) / 16) * Math.PI);
  mat.opacity = 0.55 + 0.4 * pulse;
  const d = new THREE.Vector3(...dir).normalize();
  const yaw = Math.atan2(d.x, d.z);
  return (
    <group>
      {Array.from({ length: n + 1 }, (_, i) => {
        const ki = clamp01(k * (n + 1) - i);
        if (ki <= 0) return null;
        const L = w * ki;
        const p: V3 = [a[0] + d.x * L / 2 + nrm[0] * off, y0 + i * step, a[2] + d.z * L / 2 + nrm[2] * off];
        return <mesh key={i} position={p} rotation-y={yaw} material={mat}><boxGeometry args={[0.07 * (1 + pulse), 0.07 * (1 + pulse), L]} /></mesh>;
      })}
    </group>
  );
};

// ---- the path board -------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

/** a green painted path sign on two steel posts (its bottom edge `h0` over the ground at `at`, metres): a small `label`
 * over a big `text`, both from props. `k` 0..1 swings it up from flat; `hit` a shudder; `yaw` turns it to the camera;
 * `lamp` 0..1 lights it from a small lamp on top (at night) */
export const PathBoard: React.FC<{ at: V3; label: string; text: string; k: number; f: number; hit?: number; yaw?: number; w?: number; h0?: number; lamp?: number; wet?: number }> = ({
  at, label, text, k, f, hit, yaw = 0, w = 2.4, h0 = 1.1, lamp = 0, wet = 0,
}) => {
  const tex = useMemo(() => canvasTex(`kset-board-${label}-${text}`, 1024, 640, (g) => {
    g.fillStyle = "#1f5a3a"; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = "#f2efe4"; g.lineWidth = 18; g.strokeRect(22, 22, 980, 596);
    // weathering: rust specks and rain streaks
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(90,60,30,${0.15 + R(`bw${i}`) * 0.3})`; g.fillRect(R(`bx${i}`) * 1024, R(`by${i}`) * 640, 3 + R(`bs${i}`) * 8, 2 + R(`bt${i}`) * 5); }
    for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(R(`sx${i}`) * 1024, 40, 3, 200 + R(`sl${i}`) * 400); }
    g.fillStyle = "#f2efe4"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 130px 'Noto Sans Devanagari', Poppins, Arial, sans-serif"; g.fillText(label, 512, 170);
    g.font = "bold 300px Poppins, 'Noto Sans Devanagari', Arial, sans-serif";
    const tw = g.measureText(text).width;
    const fs = Math.min(300, Math.floor((300 * 900) / Math.max(1, tw)));
    g.font = `bold ${fs}px Poppins, 'Noto Sans Devanagari', Arial, sans-serif`; g.fillText(text, 512, 430);
  }), [label, text]);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8d9296", roughness: 0.45, metalness: 0.6 }), []);
  const face = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }), [tex]);
  const glow = useMemo(() => new THREE.SpriteMaterial({ map: glowTexture(), color: "#ffd89a", transparent: true, opacity: 0, depthWrite: false }), []);
  face.roughness = 0.55 - 0.35 * clamp01(wet);
  face.emissive = new THREE.Color("#fff1d0"); face.emissiveMap = tex; face.emissiveIntensity = 0.55 * clamp01(lamp);
  if (k <= 0.01) return null;
  const h = w * 0.625;
  const up = clamp01(k);
  const shud = hit === undefined || f < hit || f > hit + 20 ? 0 : Math.sin((f - hit) * 1.4) * Math.exp(-(f - hit) / 6) * 0.06;
  glow.opacity = 0.7 * clamp01(lamp);
  return (
    <group position={at} rotation-y={yaw}>
      {[-w * 0.4, w * 0.4].map((x) => (
        <mesh key={x} position={[x, (h0 + h) / 2, -0.06]} castShadow material={steel}><cylinderGeometry args={[0.045, 0.05, h0 + h, 12]} /></mesh>
      ))}
      <group position={[0, h0, 0]} rotation-x={(1 - up) * -1.4 + shud}>
        <mesh position={[0, h / 2, -0.03]} castShadow material={steel}><boxGeometry args={[w + 0.08, h + 0.08, 0.04]} /></mesh>
        <mesh position={[0, h / 2, 0]} material={face}><planeGeometry args={[w, h]} /></mesh>
        {lamp > 0.01 && (
          <group position={[0, h + 0.18, 0.12]}>
            <mesh material={steel}><boxGeometry args={[0.3, 0.06, 0.18]} /></mesh>
            <sprite material={glow} scale={[0.9, 0.9, 1]} position={[0, -0.05, 0.05]} />
            <pointLight color="#ffd8a0" intensity={3 * lamp} distance={5} position={[0, -0.1, 0.4]} />
          </group>
        )}
      </group>
    </group>
  );
};

// ---- a billboard ----------------------------------------------------------------------------------------------------

/** its children always face the camera (the parents above it must not rotate) */
export const Billboard: React.FC<{ at: V3; children: React.ReactNode }> = ({ at, children }) => {
  const camera = useThree((s) => s.camera);
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => { if (ref.current) { ref.current.quaternion.copy(camera.quaternion); ref.current.updateMatrixWorld(); } });
  return <group ref={ref} position={at} quaternion={camera.quaternion.clone()}>{children}</group>;
};

const qTex = () => canvasTex("kset-q", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#ffcf3a"; g.strokeStyle = "#1b1d20"; g.lineWidth = 14;
  g.font = "bold 220px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.strokeText("?", 128, 136); g.fillText("?", 128, 136);
});
/** a yellow '?' over a hidden thing, facing the camera, `s` metres tall; `k` 0..1 how present (it pops), `t` the frame,
 * `hit` a frame it punches bigger and settles */
export const Query: React.FC<{ at: V3; k: number; s?: number; t: number; hit?: number }> = ({ at, k, s = 20, t, hit }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: qTex(), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false }), []);
  if (k < 0.02) return null;
  mat.opacity = clamp01(k);
  const punch = hit === undefined || t < hit || t > hit + 14 ? 0 : Math.sin(((t - hit) / 14) * Math.PI);
  const sc = s * (0.4 + 0.6 * clamp01(k)) * (1 + 0.04 * Math.sin(t * 0.15) + 0.3 * punch);
  return (
    <Billboard at={[at[0], at[1] + Math.sin(t * 0.1) * s * 0.03, at[2]]}>
      <mesh scale={[sc, sc, sc]} material={mat} renderOrder={10}><planeGeometry args={[1, 1]} /></mesh>
    </Billboard>
  );
};

// ---- spray ----------------------------------------------------------------------------------------------------------

const sprayMats = new Map<string, THREE.SpriteMaterial>();
const sprayMat = (color: string, o: number) => {
  const q = Math.round(clamp01(o) * 20) / 20, key = `${color}|${q}`;
  let m = sprayMats.get(key);
  if (!m) { m = new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity: q, depthWrite: false }); sprayMats.set(key, m); }
  return m;
};
/** a standing cloud of spray over `at` (metres), `s` its radius: puffs that boil up and fall back, churning; `k` 0..1;
 * `hit` a frame it bursts up higher and thicker for a moment */
export const SprayVeil: React.FC<{ t: number; at: V3; k: number; s?: number; color?: string; hit?: number }> = ({ t, at, k: k0, s: s0 = 18, color = "#e6dccb", hit }) => {
  const burst = hit === undefined || t < hit || t > hit + 24 ? 0 : Math.sin(((t - hit) / 24) * Math.PI);
  const k = Math.min(1, k0 * (1 + 0.5 * burst)), s = s0 * (1 + 0.35 * burst);
  if (k < 0.02) return null;
  return (
    <group position={at}>
      {Array.from({ length: 26 }, (_, i) => {
        const life = 46 + R(`vl${i}`) * 30;
        const u = ((t + R(`vp${i}`) * life) % life) / life;
        const a = R(`va${i}`) * TAU, r = s * (0.15 + 0.7 * R(`vr${i}`));
        const x = Math.cos(a) * r * (0.7 + 0.5 * u), z = Math.sin(a) * r * (0.7 + 0.5 * u);
        const y = s * (0.15 + 0.9 * Math.sin(u * Math.PI) * (0.5 + R(`vh${i}`)));
        const sc = s * (0.5 + 0.6 * u) * (0.6 + 0.6 * R(`vs${i}`));
        const o = k * 0.32 * Math.sin(u * Math.PI);
        return <sprite key={i} position={[x, y, z]} scale={[sc, sc * 0.8, 1]} material={sprayMat(color, o)} />;
      })}
    </group>
  );
};

// ---- a chip in the stone ---------------------------------------------------------------------------------------------

/** a fresh chip knocked out of a stone face at `at` (metres), the face turned `yaw` (its normal along +z of that turn):
 * a lighter, rough scoop with two hairline cracks running from it; it appears on `hit` (a frame), `s` its size */
export const ChipScar: React.FC<{ at: V3; yaw?: number; f: number; hit: number; s?: number }> = ({ at, yaw = 0, f, hit, s = 0.6 }) => {
  const scoop = useMemo(() => {
    const g = new THREE.CircleGeometry(1, 18);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 1; i < p.count; i++) { const r = 0.7 + 0.5 * R(`cs${i}`); p.setXYZ(i, p.getX(i) * r, p.getY(i) * r * 0.8, 0); }
    p.setZ(0, -0.25);
    g.computeVertexNormals();
    return g;
  }, []);
  const fresh = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b9b5ac", roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), []);
  const crack = useMemo(() => new THREE.MeshBasicMaterial({ color: "#1c1a18" }), []);
  if (f < hit) return null;
  const k = clamp01((f - hit) / 3);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh geometry={scoop} material={fresh} scale={[s * k, s * k, s]} position={[0, 0, 0.02]} />
      {[[0.9, -0.3, 0.5], [-0.8, 0.5, -0.7]].map(([x, y, a], i) => (
        <mesh key={i} material={crack} position={[x! * s * 0.9, y! * s * 0.9, 0.025]} rotation-z={a!}><boxGeometry args={[s * 1.3 * k, 0.018, 0.005]} /></mesh>
      ))}
    </group>
  );
};

// ---- a pilgrim ------------------------------------------------------------------------------------------------------

/** a `Person` (feet at `feet`, facing +x turned by `yaw`, hands to `hands`) with a woollen shawl over the shoulders */
export const Pilgrim: React.FC<React.ComponentProps<typeof Person> & { shawl?: string }> = ({ shawl = "#8a2b2b", ...p }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: shawl, roughness: 0.95, side: THREE.DoubleSide }), [shawl]);
  const lean = p.lean ?? 0.1, crouch = p.crouch ?? 0;
  const hipY = 0.93 - crouch * 0.12;
  const c: V3 = [Math.sin(lean) * 0.4, hipY + Math.cos(lean) * 0.4, 0];
  return (
    <group>
      <Person {...p} />
      <group position={p.feet} rotation-y={p.yaw ?? 0}>
        <group position={c} rotation-z={-lean}>
          <mesh material={mat} castShadow position={[0, 0.02, 0]}><cylinderGeometry args={[0.235, 0.27, 0.34, 24, 1, true, Math.PI * 0.62, Math.PI * 1.76]} /></mesh>
          <mesh material={mat} castShadow position={[0, 0.2, 0]} scale={[1, 0.32, 1]}><sphereGeometry args={[0.235, 20, 8, 0, TAU, 0, Math.PI / 2]} /></mesh>
        </group>
      </group>
    </group>
  );
};

// ---- fine rain ------------------------------------------------------------------------------------------------------

/** thin, faint rain streaks falling in a box round the camera (the set drawn at `scale` stage units per metre), `k` 0..1
 * how hard; drops within a few metres of the lens are left out so nothing streaks across the frame */
export const FineRain: React.FC<{ t: number; k: number; scale: number; n?: number }> = ({ t, k, scale, n = 2400 }) => {
  const camera = useThree((st) => st.camera);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#aab8cc", transparent: true, opacity: 0.16, depthWrite: false }), []);
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = Math.round(n * clamp01(k));
  // one drop's size and the box, in metres, grown with the scale so the streaks look the same on screen
  const g = 0.25 / scale;
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const c = camera.position.clone().divideScalar(scale);
    const box: V3 = [36 * g, 22 * g, 36 * g];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, 0, 0.03));
    const sc = new THREE.Vector3(0.007 * g, 0.32 * g, 0.007 * g), p = new THREE.Vector3(), zero = new THREE.Vector3(0, 0, 0);
    for (let i = 0; i < count; i++) {
      // fixed in the world (not following the camera), wrapped into the box round it
      const wrap = (v: number, c0: number, w: number) => c0 - w / 2 + ((((v - (c0 - w / 2)) % w) + w) % w);
      const x = wrap(R(`fx${i}`) * 997 * g, c.x, box[0]), z = wrap(R(`fz${i}`) * 991 * g, c.z, box[2]);
      const y = wrap(R(`fy${i}`) * 983 * g - t * 0.6 * g, c.y, box[1]);
      p.set(x, y, z);
      const near = p.distanceTo(c) < 4 * g;
      m.compose(p, q, near ? zero : sc);
      im.setMatrixAt(i, m);
    }
    im.count = count;
    im.instanceMatrix.needsUpdate = true;
  });
  if (count < 1) return null;
  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} />;
};

export default {};
