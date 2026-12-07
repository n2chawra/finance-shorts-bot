// Explanation devices for the daylight kit (study rules, 2026-12-04): a wrong idea that morphs and gives
// way, one part lit bright while the rest goes dark, stress particles at a contact, a body that fades
// while the camera goes in to the gears, a machine's history morphing stage to stage, and the old
// design's fault (friction, a leak) shown in bright colour. They wrap the video's own models (made per
// video, see README): pass them in as children or nodes. Pure functions of the frame (`f`, default the
// Sequence's); randomness seeded; no text drawn.
import { useFrame } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Easing, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { clamp01, cue, fadeTree, lerp, rnd } from "../core";
import { ShotCamera, type V3 } from "./stage";

type Base = { color?: THREE.Color; emissive?: THREE.Color; ei: number; opacity: number; transparent: boolean };
type Std = THREE.MeshStandardMaterial;

// Each mesh under `root` gets its own copy of its materials once (tagged `tag`); `fn` sets them from
// their saved base values every frame.
function eachOwn(root: THREE.Object3D | null, tag: string, fn: (m: Std, b: Base) => void): void {
  root?.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || o.userData.noFade) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const own = mats.map((m) => {
      if (m.userData[tag] === mesh.uuid) return m;
      const c = m.clone() as Std;
      const b: Base = { color: c.color?.clone(), emissive: c.emissive?.clone(), ei: c.emissiveIntensity ?? 0, opacity: c.opacity, transparent: c.transparent };
      c.userData = { ...m.userData, [tag]: mesh.uuid, [`${tag}Base`]: b };
      return c;
    });
    mesh.material = Array.isArray(mesh.material) ? own : own[0]!;
    for (const m of own) fn(m as Std, m.userData[`${tag}Base`] as Base);
  });
}

// paint toward `to` by k (colour and a glow of `glow`), and/or darken by `dark` (0..1)
function paint(m: Std, b: Base, to: THREE.Color | null, k: number, glow: number, dark: number): void {
  if (b.color && m.color) m.color.copy(b.color).lerp(to ?? b.color, k).multiplyScalar(1 - dark);
  if (b.emissive && m.emissive) {
    if (to && k > 0) { m.emissive.copy(to); m.emissiveIntensity = glow * k; } else { m.emissive.copy(b.emissive); m.emissiveIntensity = b.ei * (1 - dark); }
  }
}

const useF = (f?: number) => { const own = useCurrentFrame(); return f ?? own; };

// Instanced little spheres at the given points (radius each), drawn in one call.
const Dots: React.FC<{ pts: { p: V3; s: number }[]; max: number; color: string; glow?: number; through?: boolean }> = ({ pts, max, color, glow = 0.6, through = false }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const n = Math.min(max, pts.length);
    for (let i = 0; i < n; i++) im.setMatrixAt(i, m4.makeScale(pts[i]!.s, pts[i]!.s, pts[i]!.s).setPosition(...pts[i]!.p));
    im.count = n;
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, max]} frustumCulled={false} castShadow={!through} renderOrder={through ? 20 : 0} userData={{ noFade: true }}>
      <sphereGeometry args={[1, 12, 10]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.35} depthTest={!through} transparent={through} />
    </instancedMesh>
  );
};

// ---------------------------------------------------------------------- MisconceptionMorph

/** Counter-example morph: when addressing a common misconception, the primary model morphs into the
 * alternative geometry (the wrong idea) and then a force is applied: an arrow presses on it and it buckles
 * or sags. `alt` must have segments along x to bend (e.g. a boxGeometry with 24 width segments). */
export const MisconceptionMorph: React.FC<{
  model: React.ReactNode;
  alt: React.ReactNode;
  morphAt: number;
  morphDur?: number;
  forceAt: number;
  forceDur?: number;
  // alt's extent along local x, how far it gives at the end, "sag" (smooth) or "buckle" (kinks)
  span?: [number, number];
  sag?: number;
  mode?: "sag" | "buckle";
  // where the force presses (local); null = no arrow
  push?: V3 | null;
  arrow?: string;
  f?: number;
}> = ({ model, alt, morphAt, morphDur = 24, forceAt, forceDur = 30, span = [-1, 1], sag = 0.35, mode = "sag", push = [0, 0.6, 0], arrow = "#d8262a", f }) => {
  const frame = useF(f);
  const k = cue(frame, morphAt, morphDur);
  const kf = cue(frame, forceAt, forceDur, Easing.in(Easing.quad));
  const group = useRef<THREE.Group>(null), mRef = useRef<THREE.Group>(null), aRef = useRef<THREE.Group>(null);
  const u = useMemo(() => ({ bG: { value: new THREE.Matrix4() }, bGInv: { value: new THREE.Matrix4() }, bSag: { value: 0 }, bSpan: { value: new THREE.Vector2() }, bSharp: { value: 0 } }), []);
  u.bSag.value = sag * kf;
  u.bSpan.value.set(span[0], span[1]);
  u.bSharp.value = mode === "buckle" ? 1 : 0;
  useLayoutEffect(() => fadeTree(mRef.current, 1 - k));
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    g.updateWorldMatrix(true, false);
    u.bG.value.copy(g.matrixWorld);
    u.bGInv.value.copy(g.matrixWorld).invert();
    eachOwn(aRef.current, "bend", (m, b) => {
      if (!m.userData.bendPatched) {
        m.userData.bendPatched = true;
        m.onBeforeCompile = (sh) => {
          Object.assign(sh.uniforms, u);
          sh.vertexShader = "uniform mat4 bG; uniform mat4 bGInv; uniform float bSag; uniform vec2 bSpan; uniform float bSharp;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
  vec4 bw = bGInv * modelMatrix * vec4(transformed, 1.0);
  float bu = clamp((bw.x - bSpan.x) / (bSpan.y - bSpan.x), 0.0, 1.0);
  bw.y -= bSag * mix(4.0 * bu * (1.0 - bu), 1.0 - abs(2.0 * bu - 1.0), bSharp);
  transformed = (inverse(modelMatrix) * bG * bw).xyz;`);
        };
        m.customProgramCacheKey = () => "bend";
        m.needsUpdate = true;
      }
      const fading = k < 0.999;
      m.opacity = b.opacity * k;
      if (m.transparent !== (fading || b.transparent)) { m.transparent = fading || b.transparent; m.needsUpdate = true; }
    });
  }, -1);
  const px = push ? clamp01((push[0] - span[0]) / (span[1] - span[0])) : 0;
  const give = sag * kf * (mode === "buckle" ? 1 - Math.abs(2 * px - 1) : 4 * px * (1 - px));
  const pop = 0.6 + 0.4 * cue(frame, morphAt + morphDur * 0.3, morphDur * 0.7, Easing.out(Easing.back(1.8)));
  const ain = cue(frame, forceAt - 10, 10);
  return (
    <group ref={group}>
      {k < 1 && <group ref={mRef} scale={[1 + 0.08 * k, 1 - 0.4 * k, 1 + 0.08 * k]}>{model}</group>}
      <group ref={aRef} scale={[1, k > 0 ? pop : 0.001, 1]} visible={k > 0}>{alt}</group>
      {push && ain > 0 && (
        <group position={[push[0], push[1] - give + 0.15 + (1 - ain) * 0.6 - kf * 0.05, push[2]]}>
          <mesh position={[0, 0.12, 0]} rotation-x={Math.PI}><coneGeometry args={[0.12, 0.24, 20]} /><meshStandardMaterial color={arrow} emissive={arrow} emissiveIntensity={0.35} transparent opacity={ain} /></mesh>
          <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.045, 0.045, 0.55, 14]} /><meshStandardMaterial color={arrow} emissive={arrow} emissiveIntensity={0.35} transparent opacity={ain} /></mesh>
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------- SegmentSpotlight

/** Cross-section highlight: isolate one model segment (the mechanical part the line explains): it turns
 * a bright solid colour and lifts out a little while the surroundings darken. */
export const SegmentSpotlight: React.FC<{
  // the rest of the machine
  children: React.ReactNode;
  // the segment to isolate
  part: React.ReactNode;
  start: number;
  end?: number;
  color?: string;
  // how dark the rest goes (0..1)
  dim?: number;
  // how far the part lifts out (local)
  lift?: V3;
  f?: number;
}> = ({ children, part, start, end, color = "#ffc21a", dim = 0.72, lift = [0, 0, 0], f }) => {
  const frame = useF(f);
  const k = cue(frame, start, 12) * (end === undefined ? 1 : 1 - cue(frame, end - 12, 12));
  const rest = useRef<THREE.Group>(null), seg = useRef<THREE.Group>(null);
  const col = useMemo(() => new THREE.Color(color), [color]);
  useLayoutEffect(() => {
    eachOwn(rest.current, "spotDim", (m, b) => paint(m, b, null, 0, 0, dim * k));
    eachOwn(seg.current, "spotLit", (m, b) => paint(m, b, col, k, 0.55, 0));
  });
  return (
    <group>
      <group ref={rest}>{children}</group>
      <group ref={seg} position={[lift[0] * k, lift[1] * k, lift[2] * k]}>{part}</group>
    </group>
  );
};

// ---------------------------------------------------------------------- ContactStress

/** Particle stress visualization: where two parts press on each other, small red sphere particles spawn
 * at the contact point and move downwards (along `dir`) through the part, spreading a little, while a red
 * ring pulses at the contact. Use when discussing contact forces, load or pressure. */
export const ContactStress: React.FC<{
  at: V3;
  start: number;
  end?: number;
  dir?: V3;
  // particles a second, their speed (units/s) and how far they go
  rate?: number;
  speed?: number;
  depth?: number;
  spread?: number;
  size?: number;
  color?: string;
  // draw the particles through the part they travel in (default)
  through?: boolean;
  seed?: string;
  f?: number;
}> = ({ at, start, end, dir = [0, -1, 0], rate = 40, speed = 0.8, depth = 1, spread = 0.35, size = 0.025, color = "#e3201b", through = true, seed = "stress", f }) => {
  const frame = useF(f);
  const { fps } = useVideoConfig();
  const life = (depth / speed) * fps, gap = fps / rate, max = Math.ceil(life / gap) + 2;
  const stop = end ?? Infinity;
  const pts: { p: V3; s: number }[] = [];
  const i0 = Math.max(0, Math.floor((frame - start - life) / gap));
  for (let i = i0; i < i0 + max; i++) {
    const t0 = start + i * gap, age = frame - t0;
    if (age < 0 || age > life || t0 > stop) continue;
    const d = (age / fps) * speed, a = rnd(seed, i) * Math.PI * 2, r = rnd(seed, i + 7e4) * spread * d;
    pts.push({ p: [at[0] + dir[0] * d + Math.cos(a) * r, at[1] + dir[1] * d, at[2] + dir[2] * d + Math.sin(a) * r], s: size * (1 - 0.6 * (age / life)) });
  }
  const on = cue(frame, start, 6) * (end === undefined ? 1 : 1 - cue(frame, end, 10));
  const pulse = ((frame - start) % 20) / 20;
  return (
    <group>
      <Dots pts={pts} max={max} color={color} through={through} />
      {on > 0 && (
        <mesh position={at} rotation-x={-Math.PI / 2} scale={0.06 + pulse * 0.18}>
          <torusGeometry args={[1, 0.08, 8, 40]} />
          <meshBasicMaterial color={color} transparent opacity={on * (1 - pulse)} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------- CutawayReveal

/** Internal cutaway reveal: to explain a hidden mechanical operation, the body parts (`shell`) slide off
 * and fade one after another while the camera zooms into the internal gears (`inside`). The camera moves
 * only when `cam` is given (a glide from its first pose to its second over `dur` frames). */
export const CutawayReveal: React.FC<{
  shell: { node: React.ReactNode; slide?: V3 }[];
  inside: React.ReactNode;
  start: number;
  stagger?: number;
  fade?: number;
  // what is left of the body (0 = gone, 0.15 = a faint ghost)
  ghost?: number;
  cam?: { pos: [V3, V3]; look: [V3, V3]; fov?: [number, number]; dur?: number };
  f?: number;
}> = ({ shell, inside, start, stagger = 6, fade = 18, ghost = 0.12, cam, f }) => {
  const frame = useF(f);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const ks = shell.map((_, i) => cue(frame, start + i * stagger, fade));
  useLayoutEffect(() => { ks.forEach((k, i) => fadeTree(refs.current[i] ?? null, lerp(1, ghost, k))); });
  return (
    <group>
      {cam && <ShotCamera frame={frame} shots={[{ from: start, to: start + (cam.dur ?? 45), pos: cam.pos, look: cam.look, fov: cam.fov }]} />}
      {shell.map((s, i) => (
        <group key={i} ref={(g) => { refs.current[i] = g; }} position={[(s.slide?.[0] ?? 0) * ks[i]!, (s.slide?.[1] ?? 0) * ks[i]!, (s.slide?.[2] ?? 0) * ks[i]!]}>{s.node}</group>
      ))}
      {inside}
    </group>
  );
};

// ---------------------------------------------------------------------- EvolutionTimeline

const ClipTo: React.FC<{ plane: THREE.Plane | null; tag: string; children: React.ReactNode }> = ({ plane, tag, children }) => {
  const ref = useRef<THREE.Group>(null);
  const world = useMemo(() => new THREE.Plane(), []);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    if (plane) { g.parent?.updateWorldMatrix(true, false); world.copy(plane).applyMatrix4(g.parent?.matrixWorld ?? new THREE.Matrix4()); }
    eachOwn(g, tag, (m) => { const n = plane ? 1 : 0; if ((m.clippingPlanes?.length ?? 0) !== n) m.needsUpdate = true; m.clippingPlanes = plane ? [world] : []; m.side = THREE.DoubleSide; });
  }, -1);
  return <group ref={ref}>{children}</group>;
};

/** Mechanical evolution timeline: the key historical iterations of a machine appear in sequence, each
 * morphing into the next (a glowing line rises through the model: the new design below it, the old above);
 * every earlier iteration then steps back onto a row behind, small, so the progression stays in view.
 * Use when explaining historical technical progression. Each stage takes over on its own spoken word (`at`). */
export const EvolutionTimeline: React.FC<{
  stages: { node: React.ReactNode; at: number }[];
  // frames each morph takes, and the heights the line rises between (local y)
  wipe?: number;
  y?: [number, number];
  // the ring's radius at the line
  r?: number;
  // where earlier stages stand, per step back (null = no row), and their size there
  row?: V3 | null;
  small?: number;
  color?: string;
  f?: number;
}> = ({ stages, wipe = 20, y = [0, 1.6], r = 0.9, row = [-1.1, 0, -1.4], small = 0.45, color = "#ffb340", f }) => {
  const frame = useF(f);
  let cur = 0;
  stages.forEach((s, i) => { if (frame >= s.at) cur = i; });
  const t = cur > 0 ? clamp01((frame - stages[cur]!.at) / wipe) : 1;
  const h = lerp(y[0], y[1], Easing.inOut(Easing.cubic)(t));
  const below = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []), above = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  below.constant = h; above.constant = -h;
  const wiping = t < 1;
  return (
    <group>
      <ClipTo key={`n${cur}`} tag={`evo${cur}`} plane={wiping ? below : null}>{stages[cur]!.node}</ClipTo>
      {wiping && cur > 0 && <ClipTo key={`o${cur - 1}`} tag={`evoOld${cur - 1}`} plane={above}>{stages[cur - 1]!.node}</ClipTo>}
      {wiping && cur > 0 && (
        <mesh position={[0, h, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[r, 0.015, 8, 64]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
      )}
      {row && stages.slice(0, cur).map((s, j) => {
        const back = cue(frame, stages[j + 1]!.at + wipe, 16, Easing.out(Easing.cubic));
        const steps = cur - j - 1 + back;
        if (back <= 0) return null;
        return <group key={`r${j}`} position={[row[0] * steps, row[1] * steps, row[2] * steps]} scale={lerp(1, small, Math.min(1, steps))}>{s.node}</group>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------------- FaultHighlight

/** Problem highlighting animation: before the solution, the old technology's fault is shown in bright
 * colours: `friction` makes the rubbing part (children) glow hot red-orange and throws sparks at the
 * contact; `leak` makes it glow and squirts bright fluid droplets from the leak that pool on the floor.
 * Use when explaining why old technology failed. It fades out at `end`, where the fix comes in. */
export const FaultHighlight: React.FC<{
  kind: "friction" | "leak";
  children?: React.ReactNode;
  at: V3;
  // spark tangent / jet direction
  dir?: V3;
  start: number;
  end?: number;
  color?: string;
  // the floor's height for the puddle and where drops stop (local)
  floor?: number;
  seed?: string;
  f?: number;
}> = ({ kind, children, at, dir = kind === "leak" ? [1, 0.4, 0] : [1, 0.6, 0], start, end, color, floor = 0, seed = "fault", f }) => {
  const frame = useF(f);
  const { fps } = useVideoConfig();
  const leak = kind === "leak";
  const hue = color ?? (leak ? "#12b6ff" : "#ff3d14");
  const on = cue(frame, start, 8) * (end === undefined ? 1 : 1 - cue(frame, end - 10, 10));
  const pulse = 0.7 + 0.3 * Math.sin((frame - start) * 0.5);
  const part = useRef<THREE.Group>(null);
  const col = useMemo(() => new THREE.Color(hue), [hue]);
  useLayoutEffect(() => eachOwn(part.current, "fault", (m, b) => paint(m, b, col, on * (leak ? 0.35 : 0.8), 0.9 * pulse, 0)));
  const life = leak ? 24 : 10, gap = leak ? 1.5 : 0.7, g = 9.8, speed = leak ? 1.6 : 2.8, max = Math.ceil(life / gap) + 2;
  const pts: { p: V3; s: number }[] = [];
  const i0 = Math.max(0, Math.floor((frame - start - life) / gap));
  for (let i = i0; i < i0 + max; i++) {
    const t0 = start + i * gap, age = (frame - t0) / fps;
    if (age < 0 || age * fps > life || (end !== undefined && t0 > end - 10)) continue;
    const j = (n: number) => (rnd(seed, i * 5 + n) - 0.5) * (leak ? 0.25 : 1.1);
    const v: V3 = [(dir[0] + j(0)) * speed, (dir[1] + j(1)) * speed, (dir[2] + j(2)) * speed];
    const p: V3 = [at[0] + v[0] * age, at[1] + v[1] * age - 0.5 * g * age * age, at[2] + v[2] * age];
    if (p[1] < floor) continue;
    pts.push({ p, s: (leak ? 0.03 : 0.022) * (1 - 0.5 * (age * fps) / life) });
  }
  const pool = leak ? clamp01((frame - start) / (fps * 3)) * on : 0;
  const land = Math.sqrt(Math.max(0, 2 * (at[1] - floor) / g)) * 0.8;
  return (
    <group>
      <group ref={part}>{children}</group>
      {on > 0 && <Dots pts={pts} max={max} color={hue} glow={leak ? 0.8 : 3} />}
      {on > 0 && (
        <mesh position={at} scale={0.12 + 0.05 * pulse}>
          <sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color={hue} transparent opacity={0.35 * on} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {pool > 0 && (
        <mesh position={[at[0] + dir[0] * speed * land, floor + 0.005, at[2] + dir[2] * speed * land]} rotation-x={-Math.PI / 2} scale={0.05 + pool * 0.45}>
          <circleGeometry args={[1, 40]} /><meshPhysicalMaterial color={hue} emissive={hue} emissiveIntensity={0.4} roughness={0.05} clearcoat={1} transparent opacity={0.85 * on} />
        </mesh>
      )}
    </group>
  );
};
