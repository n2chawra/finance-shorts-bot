// The Kashmir winter set and the cold-weather parts of a train (first made for v-20261209-71, how the Kashmir
// Vande Bharat keeps running at minus twenty): a snow-covered valley with white peaks, snowy deodars and falling
// snow; an ice-caked signal post; powder-snow puffs and sprays; a windscreen whose frost creeps in from the edges
// and melts back from heating lines inside the glass; an under-floor water tank and pipe cut open, whose water
// freezes from the walls inward and splits the pipe, kept warm by a heating pad and a wire wound round the pipe;
// a wheel-disc brake with its air pipe, water drops that freeze into a plug, and a heated air dryer that drips them
// out; a yellow snow-clearing machine with a V-plough; and a deep-arch rail bridge over a snowy gorge with a height
// line and a board. Units: metres; x along the track (trains run toward +x), y up, z across (the camera side +z).
// Pure functions of their props; no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { concreteMap, paintedIron } from "./materials";
import type { V3 } from "./stage";
import { VBX } from "./vandebharat";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** a clear winter morning: the sun low from the south-east, behind-left of the usual camera */
export const KASHMIR_SUN: V3 = [-20, 15, 12];
export const KASHMIR_FOG = { near: 90, far: 420 };
export const KASHMIR_FOG_COLOR = "#e4ebf2";

// ---- materials -----------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  texCache.set(key, t);
  return t;
}
const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.MeshStandardMaterial, see = 0): THREE.Material {
  const s = q(see);
  const k = `${key}|${s}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = make();
  if (s > 0) { m.transparent = true; m.opacity = 1 - 0.85 * s; m.depthWrite = s < 0.5; }
  matCache.set(k, m);
  return m;
}
const std = (color: string, rough = 0.5, metal = 0.1) => () => finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
function glowMat(base: string, color: string, k: number, rough = 0.5, metal = 0.3): THREE.Material {
  const s = q(k, 8);
  const key = `kglow${base}${color}${s}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color: base, roughness: rough, metalness: metal, emissive: color, emissiveIntensity: s * 2.4 });
  matCache.set(key, m);
  return m;
}
function basic(color: string, opacity = 1): THREE.Material {
  const o = Math.round(opacity * 20) / 20;
  const key = `kbasic${color}${o}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
  matCache.set(key, m);
  return m;
}
/** see-through glass for a cut-open part */
function glassMat(color: string, opacity: number): THREE.Material {
  const o = Math.round(opacity * 20) / 20;
  const key = `kglass${color}${o}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.15, metalness: 0.1, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  matCache.set(key, m);
  return m;
}

function snowTex() {
  return canvasTex("snow", 1024, 1024, (g) => {
    g.fillStyle = "#f3f6fa"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 900; i++) {
      g.globalAlpha = 0.05 + random(`sn${i}`) * 0.1;
      g.fillStyle = random(`sc${i}`) > 0.5 ? "#c9d6e6" : "#ffffff";
      const r = 10 + random(`sr${i}`) * 70;
      g.beginPath(); g.ellipse(random(`sx${i}`) * 1024, random(`sy${i}`) * 1024, r, r * 0.5, random(`sa${i}`) * 3, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }, [30, 30]);
}
const SNOW = () => mat("snow", () => new THREE.MeshStandardMaterial({ map: snowTex(), color: "#ffffff", roughness: 0.92, metalness: 0 }));
const ROCK = () => mat("rock", () => new THREE.MeshStandardMaterial({ map: concreteMap([3, 3], "#7d7f86"), color: "#9a9ca3", roughness: 1, flatShading: true }));

// ---- the valley ----------------------------------------------------------------------------------------

/** a snowy deodar: a dark trunk and four tiers of needles, each with snow lying on top */
export const Deodar: React.FC<{ at: V3; s?: number; seed: string }> = ({ at, s = 1, seed }) => {
  const green = mat("deodar", std("#24402f", 0.95));
  const trunk = mat("dtrunk", std("#4a3526", 0.95));
  const lean = (random(`${seed}l`) - 0.5) * 0.06;
  return (
    <group position={at} scale={s} rotation-z={lean} rotation-y={random(`${seed}y`) * TAU}>
      <mesh position={[0, 1, 0]} material={trunk} castShadow><cylinderGeometry args={[0.18, 0.25, 2, 7]} /></mesh>
      {[0, 1, 2, 3].map((i) => {
        const r = 2.3 - i * 0.48, h = 2.6 - i * 0.35, y = 1.9 + i * 1.55;
        return (
          <group key={i}>
            <mesh position={[0, y + h / 2, 0]} material={green} castShadow receiveShadow><coneGeometry args={[r, h, 9]} /></mesh>
            <mesh position={[0, y + h * 0.62, 0]} material={SNOW()} castShadow><coneGeometry args={[r * 0.82, h * 0.5, 9]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** the snowy valley along the line: a white floor, snow banks by the track, deodars and a ring of white peaks.
 * `x0..x1` is the stretch of line it dresses; the peaks stand around (cx, 0). */
export const SnowValley: React.FC<{ x0?: number; x1?: number; cx?: number; trees?: number }> = ({ x0 = -250, x1 = 450, cx = 100, trees = 46 }) => {
  const peaks = useMemo(() => Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * TAU + random(`pa${i}`) * 0.25;
    const d = 230 + random(`pd${i}`) * 50;
    return { x: cx + Math.cos(a) * d * 1.3, z: Math.sin(a) * d, h: 70 + random(`ph${i}`) * 80, r: 60 + random(`pr${i}`) * 40, rot: random(`pt${i}`) * TAU };
  }), [cx]);
  const len = x1 - x0, mid = (x0 + x1) / 2;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[cx, -0.16, 0]} material={SNOW()} receiveShadow><planeGeometry args={[900, 700]} /></mesh>
      {/* snow banks along both sides of the line */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[mid, 0.02, VBX.vbZ + s * 2.6]} scale={[1, 0.35, 1]} rotation-z={Math.PI / 2} material={SNOW()} receiveShadow>
          <cylinderGeometry args={[0.9, 0.9, len, 10]} />
        </mesh>
      ))}
      {peaks.map((p, i) => (
        <group key={i} position={[p.x, -2, p.z]} rotation-y={p.rot}>
          <mesh position={[0, p.h / 2, 0]} material={ROCK()}><coneGeometry args={[p.r, p.h, 7]} /></mesh>
          <mesh position={[0, p.h - p.h * 0.31, 0]} material={SNOW()}><coneGeometry args={[p.r * 0.63, p.h * 0.62, 7]} /></mesh>
        </group>
      ))}
      {Array.from({ length: trees }, (_, i) => {
        const x = x0 + (i / trees) * len + random(`dx${i}`) * 10;
        const side = i % 3 === 0 ? 1 : -1;
        const z = side * (13 + random(`dz${i}`) * 55) + (side < 0 ? VBX.vbZ : 0);
        return <Deodar key={i} at={[x, -0.1, z]} s={1.1 + random(`ds${i}`) * 0.9} seed={`kd${i}`} />;
      })}
    </group>
  );
};

/** falling snow in a box around `c`: flakes fall and drift with the frame `t` (round, soft) */
export const Snowfall: React.FC<{ c: V3; t: number; n?: number; box?: V3; size?: number; speed?: number; seed?: string; cam?: V3; clear?: number }> = ({
  c, t, n = 900, box = [60, 30, 40], size = 0.028, speed = 0.06, seed = "flake", cam, clear = 2.5,
}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const base = useMemo(() => Array.from({ length: n }, (_, i) => [random(`${seed}x${i}`), random(`${seed}y${i}`), random(`${seed}z${i}`), random(`${seed}s${i}`)] as const), [n, seed]);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    base.forEach(([bx, by, bz, bs], i) => {
      const fall = ((by * box[1] + t * speed * (0.7 + bs * 0.6)) % box[1] + box[1]) % box[1];
      // wrap each flake into the box around c, so the box can follow the camera
      // world-fixed flakes, wrapped into the box around c (so it can follow the camera without them sliding)
      const wrap = (v: number, w: number) => ((v % w) + w) % w;
      const wx = wrap(bx * box[0] + Math.sin(t * 0.03 + i) * 0.6 - (c[0] - box[0] / 2), box[0]);
      const wz = wrap(bz * box[2] - (c[2] - box[2] / 2), box[2]);
      o.position.set(c[0] - box[0] / 2 + wx, c[1] + box[1] / 2 - fall, c[2] - box[2] / 2 + wz);
      // no flake right in front of the lens
      const near = cam ? Math.hypot(o.position.x - cam[0], o.position.y - cam[1], o.position.z - cam[2]) < clear : false;
      o.scale.setScalar(near ? 0 : size * (0.6 + bs * 0.9));
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} material={basic("#ffffff", 0.9)} userData={{ noClip: true }} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 4]} />
    </instancedMesh>
  );
};

/** powder snow thrown from a point: a burst at frame `at` (or a steady stream while `on`), flying along `dir`
 * with spread, falling and fading */
export const SnowSpray: React.FC<{ from: V3; dir: V3; t: number; at?: number; on?: [number, number]; n?: number; spread?: number; speed?: number; size?: number; seed?: string }> = ({
  from, dir, t, at, on, n = 60, spread = 0.6, speed = 0.25, size = 0.12, seed = "spray",
}) => {
  const life = 34;
  const flakes: { p: V3; s: number }[] = [];
  const emit = (i: number, t0: number) => {
    const age = t - t0;
    if (age < 0 || age > life) return;
    const j = (k: number) => (random(`${seed}${i}:${k}`) - 0.5) * 2 * spread;
    const v: V3 = [(dir[0] + j(0)) * speed, (dir[1] + Math.abs(j(1)) * 0.6) * speed, (dir[2] + j(2)) * speed];
    const drag = 1 - age / (life * 2.2);
    flakes.push({ p: [from[0] + v[0] * age * drag, from[1] + v[1] * age - 0.004 * age * age, from[2] + v[2] * age * drag], s: size * (0.6 + random(`${seed}s${i}`)) * (1 + age / life) * (1 - Math.pow(age / life, 3)) });
  };
  if (at !== undefined) for (let i = 0; i < n; i++) emit(i, at + random(`${seed}d${i}`) * 6);
  if (on) {
    const [a, b] = on;
    const i0 = Math.max(0, Math.floor((t - life - a) * 2));
    for (let i = i0; i < i0 + life * 2 + 2; i++) { const t0 = a + i / 2; if (t0 <= b) { emit(i * 3, t0); emit(i * 3 + 1, t0 + 0.2); emit(i * 3 + 2, t0 + 0.35); } }
  }
  if (!flakes.length) return null;
  return (
    <group userData={{ noClip: true }}>
      {flakes.map((fl, i) => (
        <mesh key={i} position={fl.p} scale={fl.s} material={basic("#ffffff", 0.85)}><sphereGeometry args={[1, 8, 6]} /></mesh>
      ))}
    </group>
  );
};

/** a lineside signal post (mast, head with two lamps) that ices over on `ice` 0..1: a white crust and icicles */
export const IceSignal: React.FC<{ at: V3; ice: number; yaw?: number }> = ({ at, ice, yaw = Math.PI / 2 }) => {
  const iron = mat("sigiron", std("#3b3f44", 0.6, 0.6));
  const crust = mat("crust", () => new THREE.MeshStandardMaterial({ color: "#eef6ff", roughness: 0.35, metalness: 0, transparent: true, opacity: 0.92 }));
  const icicle = mat("icicle", () => new THREE.MeshStandardMaterial({ color: "#cfe8ff", roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.8 }));
  const k = clamp01(ice);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 2.4, 0]} material={iron} castShadow><cylinderGeometry args={[0.09, 0.12, 4.8, 10]} /></mesh>
      <RoundedBox args={[0.6, 1.3, 0.4]} radius={0.08} position={[0, 4.9, 0]} material={iron} castShadow />
      <mesh position={[0, 5.15, 0.21]} rotation-x={Math.PI / 2} material={basic("#ff3b2f")}><cylinderGeometry args={[0.15, 0.15, 0.03, 18]} /></mesh>
      <mesh position={[0, 4.7, 0.21]} rotation-x={Math.PI / 2} material={basic("#2f3a33")}><cylinderGeometry args={[0.15, 0.15, 0.03, 18]} /></mesh>
      {k > 0.02 && (
        <group>
          <mesh position={[0, 5.58 + 0.06 * k, 0]} scale={[1, k, 1]} material={crust}><BevelGeometry args={[0.72, 0.18, 0.52]} /></mesh>
          <mesh position={[-0.12, 2.4, 0.02]} scale={[1, k, 1]} material={crust}><BevelGeometry args={[0.08, 4.4, 0.14]} /></mesh>
          {Array.from({ length: 7 }, (_, i) => {
            const len = (0.25 + random(`ic${i}`) * 0.45) * clamp01(k * 1.4 - i * 0.05);
            return len > 0.01 ? <mesh key={i} position={[-0.27 + i * 0.09, 4.25 - len / 2, 0.18]} rotation-x={Math.PI} material={icicle}><coneGeometry args={[0.035, len, 6]} /></mesh> : null;
          })}
        </group>
      )}
    </group>
  );
};

// ---- the frosted windscreen ----------------------------------------------------------------------------

const frostVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const frostFrag = `
uniform float frost; uniform float melt; uniform float heat; uniform float wires; uniform float lines;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*noise(p); p *= 2.03; a *= 0.5; } return v; }
void main(){
  vec2 uv = vUv;
  float e = min(min(uv.x, 1.0-uv.x), min(uv.y, 1.0-uv.y));
  float n = fbm(uv*vec2(5.0, 8.0));
  float reach = frost*0.62;
  float cover = 1.0 - smoothstep(reach-0.04, reach+0.01, e + (n-0.5)*0.22);
  float d = abs(fract(uv.x*lines) - 0.5)/lines;
  float clearR = melt*0.6/lines;
  cover *= smoothstep(clearR-0.004, clearR+0.012, d + (n-0.5)*0.012);
  float cr = fbm(uv*vec2(46.0, 70.0));
  float fern = smoothstep(0.45, 0.75, fbm(uv*vec2(18.0, 26.0) + cr));
  float a = cover*(0.86 + 0.14*fern);
  vec3 col = mix(vec3(0.80, 0.88, 0.96), vec3(1.0), 0.45 + 0.55*fern);
  float wire = (1.0 - smoothstep(0.0012, 0.0035, d)) * wires;
  vec3 wcol = mix(vec3(0.30, 0.26, 0.22), vec3(1.0, 0.48, 0.12)*2.4, heat);
  gl_FragColor = vec4(mix(col, wcol, wire), max(a, wire*0.95));
}`;

/** a pane `w` × `h` (lying in its local x–z plane, facing +y) whose frost creeps in from the edges on `frost`
 * 0..1 and melts back from `lines` heating lines on `melt` 0..1; `wires` 0..1 shows the lines, `heat` 0..1 makes
 * them glow orange */
export const FrostGlass: React.FC<{ w: number; h: number; frost: number; melt: number; wires: number; heat: number; lines?: number }> = ({
  w, h, frost, melt, wires, heat, lines = 9,
}) => {
  const m = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: frostVert, fragmentShader: frostFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { frost: { value: 0 }, melt: { value: 0 }, heat: { value: 0 }, wires: { value: 0 }, lines: { value: lines } },
  }), [lines]);
  m.uniforms.frost!.value = frost;
  m.uniforms.melt!.value = melt;
  m.uniforms.heat!.value = heat;
  m.uniforms.wires!.value = wires;
  return <mesh rotation-x={-Math.PI / 2} material={m} renderOrder={20} userData={{ noClip: true }}><planeGeometry args={[w, h]} /></mesh>;
};

/** where the Vande Bharat's windscreen is, from the nose tip: put FrostGlass inside this group */
export const ScreenFrame: React.FC<{ head: number; z?: number; children: React.ReactNode }> = ({ head, z = VBX.vbZ, children }) => (
  <group position={[head - VBX.noseLen + 3.4, 3.86, z]} rotation-z={-0.4}>{children}</group>
);
/** the windscreen as the driver sees it from the cab (the nose hidden): a pane leaning forward over the desk;
 * put FrostGlass (w = SCREEN_W, h = SCREEN_H) inside it */
export const CAB_PANE = { dx: 3.25 - VBX.noseLen, y: 3.3, tilt: Math.PI / 2 - 0.5 };
export const CabPane: React.FC<{ head: number; z?: number; children: React.ReactNode }> = ({ head, z = VBX.vbZ, children }) => (
  <group position={[head + CAB_PANE.dx, CAB_PANE.y, z]} rotation-z={CAB_PANE.tilt}>
    {children}
    {/* its frame */}
    {[-1, 1].map((s) => <mesh key={s} position={[0, -0.01, s * (SCREEN_H / 2 + 0.04)]} material={mat("paneframe", std("#2b2f34", 0.6, 0.3))}><BevelGeometry args={[SCREEN_W + 0.1, 0.06, 0.09]} /></mesh>)}
    {[-1, 1].map((s) => <mesh key={s} position={[s * (SCREEN_W / 2 + 0.04), -0.01, 0]} material={mat("paneframe", std("#2b2f34", 0.6, 0.3))}><BevelGeometry args={[0.09, 0.06, SCREEN_H + 0.16]} /></mesh>)}
  </group>
);
export const SCREEN_W = 1.9;
export const SCREEN_H = VBX.width - 0.5;

// ---- tracers ---------------------------------------------------------------------------------------------

/** beads running along a polyline at frame t (water, air, current) */
export const Beads: React.FC<{ pts: V3[]; t: number; k?: number; n?: number; speed?: number; r?: number; color: string; opacity?: number; seed?: string }> = ({
  pts, t, k = 1, n = 14, speed = 0.012, r = 0.025, color, opacity = 1, seed = "bead",
}) => {
  if (k <= 0.01 || pts.length < 2) return null;
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!, b = pts[i]!;
    seg.push(seg[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  }
  const total = seg[seg.length - 1]!;
  const at = (u: number): V3 => {
    const d = u * total;
    let i = 1;
    while (i < seg.length - 1 && seg[i]! < d) i++;
    const a = pts[i - 1]!, b = pts[i]!;
    const w = (d - seg[i - 1]!) / Math.max(1e-6, seg[i]! - seg[i - 1]!);
    return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
  };
  return (
    <group userData={{ noClip: true }}>
      {Array.from({ length: n }, (_, i) => {
        const u = (i / n + random(`${seed}${i}`) * 0.03 + t * speed) % 1;
        if (u > k) return null;
        return <mesh key={i} position={at(u)} scale={r} material={basic(color, opacity)}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

// ---- the water tank and its pipe -------------------------------------------------------------------------

export const TANK = { len: 2.6, r: 0.34, pipeR: 0.075, pipeLen: 2.8, pipeY: -0.14, split: 2.0 };

/** a half shell (the far half of a tube along x), red cut edges at its rim */
const HalfTube: React.FC<{ len: number; r: number; mat: THREE.Material; edge?: boolean }> = ({ len, r, mat: m, edge = true }) => (
  <group>
    <mesh rotation-z={Math.PI / 2} material={m} receiveShadow>
      <cylinderGeometry args={[r, r, len, 32, 1, true, Math.PI / 2, Math.PI]} />
    </mesh>
    {edge && [-1, 1].map((s) => (
      <mesh key={s} position={[0, s * r, 0]} material={mat("cutedge", std("#c0392b", 0.5, 0.2))}><BevelGeometry args={[len, 0.025, 0.03]} /></mesh>
    ))}
  </group>
);
/** a half rod (the far half of a solid along x): its flat face toward +z */
const HalfRod: React.FC<{ len: number; r: number; mat: THREE.Material; z?: number }> = ({ len, r, mat: m, z = 0 }) => (
  <group>
    <mesh rotation-z={Math.PI / 2} position={[0, 0, z - 0.004]} material={m}>
      <cylinderGeometry args={[r, r, len, 32, 1, true, Math.PI / 2, Math.PI]} />
    </mesh>
    {/* the cut face toward the camera */}
    <mesh position={[0, 0, z]} material={m}><planeGeometry args={[len, 2 * r]} /></mesh>
  </group>
);

let helixGeo: THREE.TubeGeometry | null = null;
function getHelix(): THREE.TubeGeometry {
  if (helixGeo) return helixGeo;
  const turns = 16, R = TANK.pipeR + 0.018;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= turns * 24; i++) {
    const a = (i / 24) * TAU;
    pts.push(new THREE.Vector3((i / (turns * 24)) * (TANK.pipeLen - 0.15), Math.cos(a) * R, Math.sin(a) * R));
  }
  helixGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 24, 0.012, 6, false);
  return helixGeo;
}
/** the helix drawn up to `k` 0..1 of its length (its own copy of the shared geometry's draw range) */
const Helix: React.FC<{ k: number; m: THREE.Material }> = ({ k, m }) => {
  const g = useMemo(() => {
    const src = getHelix();
    const c = new THREE.BufferGeometry();
    c.setIndex(src.getIndex());
    for (const name of Object.keys(src.attributes)) c.setAttribute(name, src.getAttribute(name));
    return c;
  }, []);
  const count = g.getIndex()!.count;
  g.setDrawRange(0, Math.floor((count / 6) * clamp01(k)) * 6);
  return <mesh geometry={g} material={m} userData={{ noClip: true }} />;
};

/**
 * A water tank slung under a coach floor and its pipe, cut open toward +z, built at the tank's middle: water
 * inside (`water` 0..1 level), ice that grows from the walls inward on `freeze` 0..1 (in the pipe too), the pipe
 * swelling at its split point on `swell` 0..1 and split on `split` 0..1, a heating pad that slides in under the
 * tank on `pad` (0..1) and glows on `padHeat`, a heating wire wound round the pipe on `wrap` 0..1 glowing on
 * `wireHeat`, water beads flowing along the pipe on `flow`, mounting straps up to the floor.
 */
export const TankRig: React.FC<{ t: number; freeze: number; pipeFreeze?: number; swell?: number; split?: number; pad?: number; padHeat?: number; wrap?: number; wireHeat?: number; flow?: number }> = ({
  t, freeze, pipeFreeze, swell = 0, split = 0, pad = 0, padHeat = 0, wrap = 0, wireHeat = 0, flow = 0,
}) => {
  const L = TANK.len, R = TANK.r;
  const steel = mat("tanksteel", () => new THREE.MeshStandardMaterial({ map: paintedIron("#8f9aa3", "tank"), roughness: 0.45, metalness: 0.5, side: THREE.DoubleSide }));
  const waterM = mat("tankwater", () => new THREE.MeshStandardMaterial({ color: "#2f8fd8", roughness: 0.1, metalness: 0, emissive: "#0d4f8a", emissiveIntensity: 0.5 }));
  const iceM = mat("tankice", () => new THREE.MeshStandardMaterial({ color: "#e8f6ff", roughness: 0.25, metalness: 0, emissive: "#9fd4ff", emissiveIntensity: 0.25 }));
  const fz = clamp01(freeze);
  const pf = clamp01(pipeFreeze ?? freeze);
  const px0 = L / 2 - 0.05;
  const sx = TANK.split;
  const bulge = clamp01(swell);
  return (
    <group>
      {/* straps up to the floor */}
      {[-L / 2 + 0.4, L / 2 - 0.4].map((x) => (
        <group key={x}>
          <mesh position={[x, R + 0.2, -0.05]} material={mat("strap", std("#3c4046", 0.6, 0.6))}><BevelGeometry args={[0.08, 0.42, 0.08]} /></mesh>
          <mesh position={[x, 0, 0]} rotation-z={Math.PI / 2} material={mat("strapring", std("#3c4046", 0.6, 0.6))}><torusGeometry args={[R + 0.02, 0.025, 6, 32, Math.PI]} /></mesh>
        </group>
      ))}
      {/* the tank, its far half and its two end caps */}
      <HalfTube len={L} r={R} mat={steel} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * L / 2, 0, 0]} rotation-y={s * Math.PI / 2} material={steel}><circleGeometry args={[R, 32, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI]} /></mesh>
      ))}
      {/* ice from the walls inward, the water in the middle; flat faces toward the camera */}
      {fz > 0.01 && <HalfRod len={L - 0.04} r={R - 0.012} mat={iceM} />}
      {fz < 0.99 && <HalfRod len={L - 0.06} r={(R - 0.012) * (1 - 0.97 * fz)} mat={waterM} z={0.003} />}
      {/* the pipe: from the tank's end along +x */}
      <group position={[px0 + TANK.pipeLen / 2, TANK.pipeY, 0]}>
        <HalfTube len={TANK.pipeLen} r={TANK.pipeR} mat={steel} edge={false} />
        {pf > 0.01 && <HalfRod len={TANK.pipeLen - 0.02} r={TANK.pipeR - 0.008} mat={iceM} />}
        {pf < 0.99 && <HalfRod len={TANK.pipeLen - 0.02} r={(TANK.pipeR - 0.008) * (1 - 0.95 * pf)} mat={waterM} z={0.002} />}
      </group>
      {/* the swelling and the split */}
      {bulge > 0.01 && (
        <group position={[px0 + sx, TANK.pipeY, 0]}>
          <mesh scale={[0.16 + 0.1 * bulge, TANK.pipeR * (1 + 0.6 * bulge), TANK.pipeR * (1 + 0.6 * bulge)]} material={glowMat("#b9c3ca", "#ff3b1f", bulge * 0.9)}>
            <sphereGeometry args={[1, 20, 14]} />
          </mesh>
          {split > 0.02 && (
            <mesh position={[0, TANK.pipeR * 0.9, 0.02]} rotation-z={0.3} scale={[0.04 + 0.16 * split, 0.012 + 0.03 * split, 1]} material={basic("#1b1b1b")}>
              <BevelGeometry args={[1, 1, 0.16]} />
            </mesh>
          )}
        </group>
      )}
      {/* the heating pad under the tank */}
      {pad > 0.01 && (
        <group position={[0, -R - 0.06, (1 - clamp01(pad)) * 1.6]}>
          <RoundedBox args={[L * 0.8, 0.06, 0.5]} radius={0.02} material={glowMat("#d06a2a", "#ff6a14", padHeat * 0.8, 0.7, 0.1)} />
          <mesh position={[L * 0.4 + 0.1, 0, 0.1]} material={mat("padcable", std("#222", 0.7))}><BevelGeometry args={[0.25, 0.03, 0.03]} /></mesh>
        </group>
      )}
      {padHeat > 0.05 && (
        <mesh position={[0, -R + 0.02, 0.05]} scale={[L * 0.45, 0.06 + 0.04 * padHeat, 0.25]} material={basic("#ff7a2a", 0.25 * padHeat)}><sphereGeometry args={[1, 20, 10]} /></mesh>
      )}
      {/* the heating wire wound round the pipe */}
      {wrap > 0.01 && (
        <group position={[px0 + 0.05, TANK.pipeY, 0]}>
          <Helix k={wrap} m={glowMat("#3a3530", "#ff6a14", wireHeat * 0.9, 0.5, 0.4)} />
        </group>
      )}
      <Beads pts={[[-L / 2 + 0.3, -0.05, 0.02], [px0, TANK.pipeY, 0.02], [px0 + TANK.pipeLen, TANK.pipeY, 0.02]]} t={t} k={flow} n={22} speed={0.012} r={0.022} color="#9fdcff" />
    </group>
  );
};

// ---- the brake and its air ---------------------------------------------------------------------------------

export const BRAKE = { discR: 0.3, dryerX: -2.4, compX: -3.8, pipeY: 0.4 };

/**
 * A wheel-disc brake and its air line, built at a wheel's centre on its outer face (+z): the disc on the wheel
 * (turning on `roll`), a caliper whose pads clamp the disc on `clamp` 0..1 (a brake cylinder behind it), the air
 * pipe from the compressor box through the air dryer to the cylinder, cut open (see-through) so air beads run
 * through it (`air`), water drops ride along on `wet`, freeze into a plug on `plug` 0..1, the dryer's heater glows
 * on `dryHeat`, its case turns see-through on `open`, drops caught in it drip from its drain on `drip`.
 */
export const BrakeRig: React.FC<{ t: number; roll: number; clamp: number; air: number; wet: number; plug: number; dryHeat?: number; open?: number; drip?: number; dryOnly?: number }> = ({
  t, roll, clamp, air, wet, plug, dryHeat = 0, open = 0, drip = 0, dryOnly = 0,
}) => {
  const D = BRAKE.discR;
  const steel = mat("discsteel", std("#9da3a8", 0.3, 0.9));
  const iron = mat("brakeiron", std("#353a40", 0.55, 0.6));
  const pipeGlass = glassMat("#4f7896", 0.55);
  const cy = 0.34; // the brake cylinder sits at cy + 0.06 above the axle, level with the pipe
  const cz = 0.16;
  const pin = 0.09 * (1 - clamp01(clamp));
  // the air path: compressor -> dryer -> along under the floor -> down to the cylinder
  const py = BRAKE.pipeY;
  const pz = 0.32;
  const path: V3[] = [[BRAKE.compX + 0.45, py, pz], [BRAKE.dryerX, py, pz], [-0.55, py, pz], [-0.4, cy + 0.06, cz + 0.05]];
  const plugX = -1.1;
  const pl = clamp01(plug);
  return (
    <group>
      {/* the disc on the wheel's face, turning with it */}
      <group position={[0, 0, cz]} rotation-z={-roll / VBX.wheelR}>
        <mesh rotation-x={Math.PI / 2} material={steel} castShadow><cylinderGeometry args={[D, D, 0.05, 40]} /></mesh>
        {Array.from({ length: 10 }, (_, i) => (
          <mesh key={i} position={[Math.cos((i / 10) * TAU) * D * 0.62, Math.sin((i / 10) * TAU) * D * 0.62, 0.03]} material={iron}><cylinderGeometry args={[0.025, 0.025, 0.02, 10]} /></mesh>
        ))}
      </group>
      {/* the caliper over the disc's top-rear edge, two pads either side of it */}
      <group position={[-0.12, cy - 0.12, cz]} rotation-z={0.35}>
        <RoundedBox args={[0.26, 0.2, 0.22]} radius={0.03} material={glowMat("#c0392b", "#ff2d1a", pl * 0.6, 0.5, 0.3)} position={[0, 0.05, 0]} />
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, -0.02, s * (0.045 + pin)]} material={mat("pad", std("#e08a2c", 0.7, 0.2))}><BevelGeometry args={[0.2, 0.14, 0.04]} /></mesh>
        ))}
      </group>
      {/* the brake cylinder feeding it */}
      <group position={[-0.28, cy + 0.06, cz + 0.05]}>
        <mesh rotation-z={Math.PI / 2} material={iron}><cylinderGeometry args={[0.07, 0.07, 0.22, 16]} /></mesh>
        <mesh position={[0.13 - 0.04 * (1 - clamp01(clamp)), 0, 0]} rotation-z={Math.PI / 2} material={steel}><cylinderGeometry args={[0.02, 0.02, 0.12, 8]} /></mesh>
      </group>
      {/* the compressor box */}
      <RoundedBox args={[0.8, 0.5, 0.6]} radius={0.05} position={[BRAKE.compX, py - 0.05, 0]} material={iron} castShadow />
      {/* the pipe, see-through, along the path */}
      {path.slice(1).map((b, i) => {
        const a = path[i]!;
        const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
        const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        return (
          <mesh key={i} position={mid} quaternion={qn} material={pipeGlass} userData={{ noClip: true }}>
            <cylinderGeometry args={[0.07, 0.07, len, 16, 1, true]} />
          </mesh>
        );
      })}
      {/* the air dryer: a tall canister on the line */}
      <group position={[BRAKE.dryerX, py - 0.25, 0.1]}>
        <mesh material={open > 0.05 ? glassMat("#9aa5ad", 0.85 - 0.6 * clamp01(open)) : mat("dryer", std("#59616a", 0.45, 0.6))} castShadow>
          <cylinderGeometry args={[0.17, 0.17, 0.7, 24, 1, false]} />
        </mesh>
        <mesh position={[0, 0.38, 0]} material={iron}><cylinderGeometry args={[0.19, 0.19, 0.07, 24]} /></mesh>
        <mesh position={[0, -0.38, 0]} material={iron}><cylinderGeometry args={[0.19, 0.12, 0.08, 24]} /></mesh>
        {/* the heater coil inside */}
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[0, -0.25 + i * 0.1, 0]} rotation-x={Math.PI / 2} material={glowMat("#5a4a40", "#ff6a14", dryHeat * 0.9, 0.5, 0.4)}>
            <torusGeometry args={[0.12, 0.012, 6, 24]} />
          </mesh>
        ))}
        {dryHeat > 0.05 && <mesh scale={[0.3, 0.45, 0.3]} material={basic("#ff8a3a", 0.18 * dryHeat)}><sphereGeometry args={[1, 16, 12]} /></mesh>}
        {/* the drain at its foot and the drops it lets go */}
        <mesh position={[0, -0.47, 0]} material={steel}><cylinderGeometry args={[0.025, 0.025, 0.1, 8]} /></mesh>
        {drip > 0.01 && Array.from({ length: 5 }, (_, i) => {
          const ph = ((t * 0.045 + i / 5) % 1);
          return <mesh key={i} position={[0, -0.52 - ph * 0.7, 0]} scale={0.03 * (1 - ph * 0.4) * clamp01(drip * 2)} material={basic("#3aa8ff")}><sphereGeometry args={[1, 10, 8]} /></mesh>;
        })}
      </group>
      {/* air and water in the pipe */}
      {/* air runs the whole line, or only up to the plug once it blocks the pipe */}
      <Beads pts={pl > 0.5 ? [path[0]!, path[1]!, [plugX - 0.2, py, pz]] : dryOnly > 0.5 ? path.slice(1) : path} t={t} k={air} n={26} speed={0.016} r={0.026} color="#ffffff" seed="air" />
      {/* water drops: blue, turning to white ice as the plug forms, piling up at it */}
      <Beads pts={pl > 0.05 ? [path[0]!, path[1]!, [plugX - 0.15, py, pz]] : path.slice(0, 3)} t={t} k={wet * (1 - clamp01(dryOnly))} n={9} speed={0.014} r={0.045} color={pl > 0.3 ? "#ffffff" : "#1e8bff"} seed="drop" />
      {/* the ice plug in the pipe */}
      {pl > 0.01 && (
        <group position={[plugX, py, pz]}>
          {/* ice crystals gather into a solid white plug that fills the pipe */}
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * TAU, rr = 0.05 * (1 - pl);
            return <mesh key={i} position={[(random(`ip${i}`) - 0.5) * 0.4, Math.cos(a) * rr, Math.sin(a) * rr]} scale={0.03 + 0.02 * pl} material={basic("#ffffff")}><octahedronGeometry args={[1, 0]} /></mesh>;
          })}
          <mesh rotation-z={Math.PI / 2} scale={[1, 0.3 + 0.7 * pl, 1]} material={mat("iceplug", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3, emissive: "#d8f0ff", emissiveIntensity: 0.6 }))}>
            <cylinderGeometry args={[0.072 * pl, 0.072 * pl, 0.5, 14]} />
          </mesh>
          <mesh rotation-y={Math.PI / 2} material={basic("#ff3b1f", 0.9 * clamp01(pl * 2 - 1))}><torusGeometry args={[0.11, 0.012, 8, 32]} /></mesh>
        </group>
      )}
    </group>
  );
};

// ---- the snow-clearing machine ---------------------------------------------------------------------------

const YELLOW = "#f2b705";

/** snow lying on the line from x0 to x1 (its depth `d`), over the track at z */
export const SnowCover: React.FC<{ x0: number; x1: number; z?: number; d?: number }> = ({ x0, x1, z = VBX.vbZ, d = 0.55 }) => {
  if (x1 - x0 < 0.05) return null;
  return (
    <mesh position={[(x0 + x1) / 2, d / 2 - 0.05, z]} material={mat("snowcover", () => new THREE.MeshStandardMaterial({ map: snowTex(), color: "#dfe7f1", roughness: 0.95 }))} receiveShadow castShadow>
      <BevelGeometry args={[x1 - x0, d, 4.2]} />
    </mesh>
  );
};

/** a yellow snow-clearing machine on the track at z with its V-plough's tip at `head`, wheels turning on `roll`,
 * an amber beacon turning with `t` */
export const SnowPlough: React.FC<{ head: number; z?: number; roll: number; t: number }> = ({ head, z = VBX.vbZ, roll, t }) => {
  const body = mat("ploughbody", () => new THREE.MeshStandardMaterial({ map: paintedIron(YELLOW, "plough"), roughness: 0.45, metalness: 0.3 }));
  const dark = mat("ploughdark", std("#2c2f33", 0.6, 0.5));
  const blade = mat("ploughblade", std("#d2452b", 0.45, 0.5));
  const plough = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(-2.2, 1.9); sh.lineTo(-2.2, -1.9); sh.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 1.7, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const x = head - 2.2;
  const len = 12;
  const cx = x - len / 2;
  const rot = -roll / 0.45;
  return (
    <group>
      {/* the V-plough */}
      <mesh geometry={plough} position={[head, 0.12, z]} material={blade} castShadow />
      <mesh position={[x + 0.2, 0.9, z]} material={dark}><BevelGeometry args={[0.5, 1.1, 2.4]} /></mesh>
      {/* the frame, the engine housing and the cab at the front */}
      <mesh position={[cx, 1.15, z]} material={dark} castShadow><BevelGeometry args={[len, 0.4, 2.9]} /></mesh>
      <RoundedBox args={[len - 4.5, 1.9, 2.6]} radius={0.12} position={[cx - 1.6, 2.3, z]} material={body} castShadow receiveShadow />
      <RoundedBox args={[3.2, 2.6, 2.9]} radius={0.15} position={[x - 1.8, 2.65, z]} material={body} castShadow receiveShadow />
      <mesh position={[x - 0.18, 3.1, z]} material={mat("ploughglass", std("#1b2733", 0.1, 0.7))}><BevelGeometry args={[0.05, 1.1, 2.5]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[x - 1.8, 3.1, z + s * 1.46]} material={mat("ploughglass", std("#1b2733", 0.1, 0.7))}><BevelGeometry args={[2.4, 1.0, 0.03]} /></mesh>)}
      {/* snow on its roof */}
      <mesh position={[x - 1.8, 4.0, z]} material={SNOW()}><BevelGeometry args={[3.0, 0.12, 2.7]} /></mesh>
      {/* black-and-yellow stripes on the plough's back plate */}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[x + 0.47, 0.9, z - 1.0 + i * 0.4]} rotation-x={0.6} material={i % 2 ? dark : body}><BevelGeometry args={[0.02, 1.0, 0.2]} /></mesh>
      ))}
      {/* the beacon */}
      <mesh position={[x - 1.8, 4.2, z]} material={basic("#ff9d1a", 0.6 + 0.4 * Math.abs(Math.sin(t * 0.25)))}><sphereGeometry args={[0.16, 14, 10]} /></mesh>
      {/* two bogies of two axles */}
      {[x - 2.6, cx - 3.4].map((bx) => [-0.9, 0.9].map((dx) => [-1, 1].map((s) => (
        <group key={`${bx}${dx}${s}`} position={[bx + dx, 0.45 + 0.2, z + (s * VBX.gauge) / 2]} rotation-z={rot}>
          <mesh rotation-x={Math.PI / 2} material={dark}><cylinderGeometry args={[0.45, 0.45, 0.12, 20]} /></mesh>
          <mesh position={[0.25, 0, s * 0.07]} material={blade}><BevelGeometry args={[0.12, 0.08, 0.02]} /></mesh>
        </group>
      ))))}
    </group>
  );
};

// ---- the deep-arch bridge over the gorge -----------------------------------------------------------------

/** proportions (simplified; the scene is drawn small with `s`): deck height above the riverbed, arch span */
export const ARCH = { deck: 359, span: 467, spring: 150, crownGap: 14, ribZ: 9, len: 1300 };

/** the arch's centre-line height at x (0 at the middle) */
export const archY = (x: number) => {
  const h = ARCH.deck - ARCH.crownGap - ARCH.spring;
  const u = x / (ARCH.span / 2);
  return ARCH.spring + h * (1 - u * u);
};
/** the gorge floor and walls: the ground height at x (the river at 0) */
export const gorgeY = (x: number) => {
  const a = Math.abs(x);
  if (a < 40) return 0;
  return Math.min(ARCH.deck - 18, Math.pow((a - 40) / 300, 1.25) * (ARCH.deck - 18) + 0.15 * (a - 40));
};

/**
 * The gorge and the arch bridge, in real metres (scale the group to draw it small): the river at the bottom
 * flowing on `t`, the gorge walls in rock and snow, two steel arch ribs with bracing, posts up to the deck, the
 * deck at `ARCH.deck` (its track runs along x at z = VBX.vbZ; put the train in a group at y = ARCH.deck), piers
 * of the approaches, a height line from the riverbed to the deck drawn on `line` 0..1 at x = `lineX`.
 */
export const ArchBridge: React.FC<{ t: number; line?: number; lineX?: number }> = ({ t, line = 0, lineX = 60 }) => {
  const steel = mat("archsteel", () => new THREE.MeshStandardMaterial({ map: paintedIron("#8d4a3a", "arch"), roughness: 0.5, metalness: 0.45 }));
  const deckM = mat("archdeck", () => new THREE.MeshStandardMaterial({ map: concreteMap([20, 1], "#b8b2a6"), roughness: 0.85 }));
  const pierM = mat("archpier", () => new THREE.MeshStandardMaterial({ map: concreteMap([1, 8], "#c4bdb0"), roughness: 0.9 }));
  const ribs = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 60; i++) { const x = -ARCH.span / 2 + (i / 60) * ARCH.span; pts.push(new THREE.Vector3(x, archY(x), 0)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 5.5, 10, false);
  }, []);
  const walls = useMemo(() => {
    // the gorge as a lathe-free strip: a ribbon of quads across z, its profile from gorgeY
    const nx = 180, nz = 48, W = 2200, Z = 2400;
    const g = new THREE.PlaneGeometry(W, Z, nx, nz);
    const pos = g.attributes.position!;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      const bump = Math.sin(x * 0.031 + y * 0.017) * 6 + Math.sin(x * 0.11 - y * 0.07) * 2.5;
      pos.setXYZ(i, x, gorgeY(x) + (Math.abs(x) > 45 ? bump : 0), -y);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const river = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3f7f86", roughness: 0.25, metalness: 0.1 }), []);
  const posts = Array.from({ length: 21 }, (_, i) => -ARCH.span / 2 + 30 + i * ((ARCH.span - 60) / 20));
  const piers = [-560, -480, -400, -320, 300, 380, 460, 540];
  return (
    <group>
      <mesh geometry={walls} material={SNOW()} receiveShadow />
      <mesh rotation-x={-Math.PI / 2} position={[0, 1.5, 0]} material={river}><planeGeometry args={[82, 2400]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[-30 + (i % 5) * 15, 1.7, ((i * 70 + t * 1.6) % 700) - 350]} material={basic("#d8f0f0", 0.5)}><planeGeometry args={[1.2, 24]} /></mesh>
      ))}
      {/* the two ribs and their bracing */}
      {[-1, 1].map((s) => <mesh key={s} geometry={ribs} position={[0, 0, s * ARCH.ribZ]} material={steel} castShadow />)}
      {Array.from({ length: 15 }, (_, i) => {
        const x = -ARCH.span / 2 + 25 + i * ((ARCH.span - 50) / 14);
        return <mesh key={i} position={[x, archY(x), 0]} material={steel}><BevelGeometry args={[2.5, 2.5, ARCH.ribZ * 2]} /></mesh>;
      })}
      {/* posts from the arch up to the deck */}
      {posts.map((x) => {
        const y0 = archY(x), h = ARCH.deck - 3 - y0;
        return h > 2 ? [-1, 1].map((s) => <mesh key={`${x}${s}`} position={[x, y0 + h / 2, s * ARCH.ribZ]} material={steel} castShadow><BevelGeometry args={[2.6, h, 2.6]} /></mesh>) : null;
      })}
      {/* piers of the approaches, on the gorge walls */}
      {piers.map((x) => {
        const y0 = gorgeY(x) - 4, h = ARCH.deck - 3 - y0;
        return h > 1 ? <mesh key={x} position={[x, y0 + h / 2, 0]} material={pierM} castShadow><BevelGeometry args={[8, h, 14]} /></mesh> : null;
      })}
      {/* the deck */}
      <mesh position={[0, ARCH.deck - 1.6, 0]} material={deckM} castShadow receiveShadow><BevelGeometry args={[ARCH.len, 3.2, 15]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, ARCH.deck + 0.6, s * 7.3]} material={steel}><BevelGeometry args={[ARCH.len, 1.2, 0.3]} /></mesh>)}
      {/* the height line from the riverbed up to the deck */}
      {line > 0.01 && (
        <group position={[lineX, 0, 12]} userData={{ noClip: true }}>
          <mesh position={[0, (ARCH.deck * clamp01(line)) / 2, 0]} material={basic("#ffcf3a")}><boxGeometry args={[1.6, ARCH.deck * clamp01(line), 1.6]} /></mesh>
          {[0, 1].map((e) => (e === 0 || line > 0.98) && (
            <mesh key={e} position={[0, e * ARCH.deck, 0]} material={basic("#ffcf3a")}><BevelGeometry args={[14, 1.6, 1.6]} /></mesh>
          ))}
          <mesh position={[0, ARCH.deck * clamp01(line), 0]} material={basic("#ffffff")}><sphereGeometry args={[2.4, 14, 10]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** a board on a post: a label strip and a big figure (both props), lit on `k` */
export const HeightBoard: React.FC<{ at: V3; label: string; text: string; k: number; w?: number; yaw?: number }> = ({ at, label, text, k, w = 6, yaw = 0 }) => {
  const tex = useMemo(() => canvasTex(`kboard-${label}-${text}`, 1024, 600, (g) => {
    g.fillStyle = "#0f1a24"; g.fillRect(0, 0, 1024, 600);
    g.fillStyle = "#1d4f9c"; g.fillRect(0, 0, 1024, 170);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    let lf = 88;
    g.font = `bold ${lf}px Poppins, Arial, sans-serif`;
    while (lf > 40 && g.measureText(label).width > 960) { lf -= 4; g.font = `bold ${lf}px Poppins, Arial, sans-serif`; }
    g.fillText(label, 512, 88);
    g.fillStyle = "#ffcf3a";
    g.font = "bold 300px Poppins, Arial, sans-serif";
    const tw = g.measureText(text).width;
    const fs = Math.min(300, Math.floor((300 * 920) / Math.max(1, tw)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(text, 512, 390);
  }), [label, text]);
  const h = w * (600 / 1024);
  return (
    <group position={at} rotation-y={yaw}>
      {[-w * 0.35, w * 0.35].map((x) => <mesh key={x} position={[x, -h / 2 - 1.2, -0.1]} material={mat("bpost", std("#555", 0.5, 0.7))}><BevelGeometry args={[0.12 * w / 6, 2.4, 0.12 * w / 6]} /></mesh>)}
      <mesh position={[0, 0, -0.08 * w / 6]} material={mat("bbox", std("#2a2d31", 0.5, 0.5))} castShadow><BevelGeometry args={[w * 1.04, h * 1.06, 0.14 * w / 6]} /></mesh>
      <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.25 + 0.75 * clamp01(k))} /></mesh>
      <mesh position={[0, h * 0.55, 0]} material={SNOW()}><BevelGeometry args={[w * 1.06, 0.12 * w / 6, 0.3 * w / 6]} /></mesh>
    </group>
  );
};

/** warm glows (heaters at work) at points, on `k` */
export const WarmGlow: React.FC<{ pts: V3[]; k: number; r?: number }> = ({ pts, k, r = 0.5 }) => {
  if (k <= 0.02) return null;
  return (
    <group userData={{ noClip: true }}>
      {pts.map((p, i) => (
        <group key={i} position={p}>
          <mesh scale={r} material={basic("#ff8a2a", 0.85 * k)}><sphereGeometry args={[1, 16, 12]} /></mesh>
          <mesh scale={r * 2.2} material={basic("#ffb36a", 0.22 * k)}><sphereGeometry args={[1, 16, 12]} /></mesh>
        </group>
      ))}
    </group>
  );
};
