// Kaise Chalta Hai, social day 2026-12-21: the art its two items share, on the daylight kit.
// A still camera and a projector (so 2D words can point at 3D parts), cached materials and canvas textures, and
// the day's sets: the Atal Tunnel cut across inside the Pir Panjal (the horseshoe single tube, two lanes, and the
// emergency escape passage built into the same tube under the road), and Howrah Bridge (the kit's model over
// the Hooghly, with country boats, and a riveted joint of its truss seen from the footpath).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BevelGeometry } from "../../three/Bevel";
import type { V3 } from "../../three/daylight/stage";

export type Pose = { pos: V3; look: V3; fov: number };
const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** the still camera */
export const StillCam: React.FC<{ pose: Pose }> = ({ pose }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...pose.look);
    camera.fov = pose.fov;
    camera.near = 0.05; camera.far = 700;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
};

/** where a world point lands on the picture (px) */
export function toScreen(p: V3, pose: Pose, w: number, h: number): [number, number] {
  const c = new THREE.PerspectiveCamera(pose.fov, w / h, 0.05, 700);
  c.position.set(...pose.pos);
  c.up.set(0, 1, 0);
  c.lookAt(...pose.look);
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(c);
  return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
}

// ---- materials -------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number], srgb = true): THREE.CanvasTexture {
  const k = `${key}|${repeat?.join("x") ?? ""}`;
  const hit = texCache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(...repeat);
  texCache.set(k, t);
  return t;
}
const matCache = new Map<string, THREE.Material>();
function mat<M extends THREE.Material>(key: string, make: () => M): M {
  const hit = matCache.get(key);
  if (hit) return hit as M;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (color: string, rough = 0.7, metal = 0.05) => mat(`std${color}${rough}${metal}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
const glow = (color: string, opacity = 1) => mat(`glow${color}${opacity}`, () => new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }));

function speckle(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, alpha: number, y0 = 0, y1 = h) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.4 + random(`${seed}a${i}`) * 0.6);
    g.fillStyle = cols[Math.floor(random(`${seed}c${i}`) * cols.length)]!;
    const r = r0 + random(`${seed}r${i}`) * (r1 - r0);
    g.beginPath();
    g.ellipse(random(`${seed}x${i}`) * w, y0 + random(`${seed}y${i}`) * (y1 - y0), r, r * (0.5 + random(`${seed}e${i}`) * 0.6), random(`${seed}o${i}`) * 3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** a standing or walking person (about 1.65 m tall at s = 1), facing +x before `yaw` */
export const Person: React.FC<{ at: V3; yaw?: number; shirt?: string; pants?: string; s?: number; stride?: number; skin?: string; bag?: string }> = ({
  at, yaw = 0, shirt = "#b8412f", pants = "#2e3440", s = 1, stride = 0, skin = "#9a6a4a", bag,
}) => (
  <group position={at} rotation-y={yaw} scale={s}>
    {[-1, 1].map((k) => (
      <group key={k} position={[0, 0.82, k * 0.1]} rotation-z={k * stride * 0.35}>
        <mesh position={[0, -0.4, 0]} castShadow material={std(pants, 0.9)}><capsuleGeometry args={[0.075, 0.7, 4, 10]} /></mesh>
        <mesh position={[0.06, -0.8, 0]} castShadow material={std("#2a211b", 0.8)}><BevelGeometry args={[0.24, 0.07, 0.1]} /></mesh>
      </group>
    ))}
    <mesh position={[0, 1.13, 0]} castShadow material={std(shirt, 0.85)}><capsuleGeometry args={[0.19, 0.42, 6, 14]} /></mesh>
    {[-1, 1].map((k) => (
      <group key={k} position={[0, 1.36, k * 0.24]} rotation-z={-k * stride * 0.4}>
        <mesh position={[0, -0.26, 0]} castShadow material={std(shirt, 0.85)}><capsuleGeometry args={[0.055, 0.5, 4, 8]} /></mesh>
        <mesh position={[0, -0.56, 0]} castShadow material={std(skin, 0.7)}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
      </group>
    ))}
    {bag ? <mesh position={[-0.2, 1.15, 0]} castShadow material={std(bag, 0.8)}><BevelGeometry args={[0.18, 0.4, 0.34]} /></mesh> : null}
    <mesh position={[0, 1.53, 0]} castShadow material={std(skin, 0.7)}><sphereGeometry args={[0.11, 16, 12]} /></mesh>
    <mesh position={[-0.015, 1.57, 0]} castShadow material={std("#1d1712", 0.9)} scale={[1.05, 0.85, 1.05]}><sphereGeometry args={[0.112, 16, 10, 0, TAU, 0, Math.PI * 0.55]} /></mesh>
  </group>
);

// =========================================================================================================
// 1. The Atal Tunnel cut across, in metres. The section plane is z = 0 and the tube runs into the mountain along
//    -z. The road surface is y = 0. The horseshoe's inner arch: a circle of radius 5.8 about (0, 2.4), so the
//    tube is 10.56 m wide at the road and 8.2 m high at the crown; the lining is 0.7 m of concrete. Under the
//    road, inside the same tube, the emergency escape passage: 3.6 m wide, 2.25 m high (PIB).
// =========================================================================================================
export const AT = { cy: 1.2, a: 5.45, b: 7.0, c: 4.2, t: 0.7, top: 11.5, esc: { w: 3.6, h: 2.25, y0: -2.65 }, lane: 3.75, len: 260 };
/** the horseshoe: a superellipse crown (|x/a|^2.4 + |(y-cy)/b|^2.4 = 1) over a flatter invert (power 2.2, depth c);
 * `grow` offsets it outward (the lining's outer face) */
const NU = 2.1, NL = 3.2;
function horseshoe(grow = 0, n = 160): [number, number][] {
  const a = AT.a + grow, b = AT.b + grow, c = AT.c + grow, out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const th = (i / n) * TAU, cs = Math.cos(th), sn = Math.sin(th), up = sn >= 0;
    const p = up ? NU : NL;
    out.push([a * Math.sign(cs) * Math.abs(cs) ** (2 / p), AT.cy + (up ? b : c) * Math.sign(sn) * Math.abs(sn) ** (2 / p)]);
  }
  return out;
}
/** the inner wall's half-width at height y */
const halfAt = (y: number, grow = 0) => {
  const up = y >= AT.cy, p = up ? NU : NL, k = Math.abs(y - AT.cy) / ((up ? AT.b : AT.c) + grow);
  return (AT.a + grow) * Math.max(0, 1 - k ** p) ** (1 / p);
};
function polyPath<P extends THREE.Path>(p: P, pts: [number, number][], reverse = false): P {
  const q = reverse ? [...pts].reverse() : pts;
  q.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
}

function rockFaceTex() {
  return canvasTex("at-rock", 1024, 1024, (g) => {
    // Pir Panjal gneiss: grey with dark and pale bands, quartz veins, cracks
    g.fillStyle = "#6f6c68"; g.fillRect(0, 0, 1024, 1024);
    for (let b = 0; b < 30; b++) {
      const y = random(`atb${b}`) * 1024, hh = 8 + random(`atbh${b}`) * 50;
      g.globalAlpha = 0.18 + random(`atba${b}`) * 0.2;
      g.fillStyle = random(`atbc${b}`) > 0.5 ? "#4f4c49" : "#8e8a82";
      g.beginPath();
      for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + Math.sin(x * 0.006 + b) * 30 + Math.sin(x * 0.02 + b * 3) * 6);
      for (let x = 1024; x >= 0; x -= 16) g.lineTo(x, y + hh + Math.sin(x * 0.006 + b) * 30 + Math.sin(x * 0.017 + b) * 5);
      g.closePath(); g.fill();
    }
    speckle(g, "atsp", 1024, 1024, 16000, ["#3e3c3a", "#9b978e", "#5a5753", "#b8b2a6", "#7a6f62"], 0.7, 2.4, 0.55);
    speckle(g, "atbl", 1024, 1024, 260, ["#3a3836", "#8c877e", "#5d5650"], 8, 30, 0.22);
    g.globalAlpha = 0.5; g.strokeStyle = "#d9d4c8"; g.lineWidth = 3;
    for (let v = 0; v < 9; v++) {
      g.beginPath(); let x = random(`atvx${v}`) * 1024, y = random(`atvy${v}`) * 1024;
      g.moveTo(x, y);
      for (let k = 0; k < 10; k++) { x += 18 + random(`atv${v}${k}`) * 30; y += (random(`atw${v}${k}`) - 0.5) * 40; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 0.6; g.strokeStyle = "#2a2826"; g.lineWidth = 1.6;
    for (let c = 0; c < 40; c++) {
      g.beginPath(); let x = random(`atcx${c}`) * 1024, y = random(`atcy${c}`) * 1024;
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (random(`atc${c}${k}`) - 0.5) * 50; y += 10 + random(`atd${c}${k}`) * 30; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
  }, [1 / 14, 1 / 14]);
}
function cutConcreteTex() {
  return canvasTex("at-cutconc", 512, 512, (g) => {
    g.fillStyle = "#c9c3b8"; g.fillRect(0, 0, 512, 512);
    speckle(g, "atcc", 512, 512, 7000, ["#a59f94", "#dcd7cd", "#8f897f", "#b7b0a4"], 0.6, 2.2, 0.6);
    speckle(g, "atag", 512, 512, 500, ["#8b8478", "#e1dbd0", "#9d968a"], 2, 5, 0.5);
  }, [1 / 3, 1 / 3]);
}
function liningTex() {
  // the tube's inside: pale painted concrete with a ring joint every 12 m (v runs along z), a darker band low down
  return canvasTex("at-lining", 512, 1024, (g) => {
    g.fillStyle = "#d6d4cf"; g.fillRect(0, 0, 512, 1024);
    speckle(g, "atli", 512, 1024, 9000, ["#bdb9b1", "#e6e4df", "#aeaaa2"], 0.6, 2, 0.45);
    g.globalAlpha = 0.5; g.fillStyle = "#8f8b84";
    for (let y = 0; y < 1024; y += 256) g.fillRect(0, y, 512, 5);
    g.globalAlpha = 0.1; g.fillStyle = "#5a554c";
    for (let i = 0; i < 40; i++) g.fillRect(random(`atlx${i}`) * 512, random(`atly${i}`) * 1024, 40 + random(`atll${i}`) * 120, 2);
    g.globalAlpha = 1;
  }, [1 / 8, 1 / 48]);
}
function roadTex() {
  // across the road: x 0..1024 = -AT.lane..AT.lane; white centre dashes and yellow edge lines; v along z
  return canvasTex("at-road", 1024, 1024, (g) => {
    g.fillStyle = "#3b3c3e"; g.fillRect(0, 0, 1024, 1024);
    speckle(g, "atrd", 1024, 1024, 14000, ["#2c2d2f", "#56575a", "#45464a", "#6a6b6e"], 0.6, 2, 0.6);
    g.globalAlpha = 0.25; g.fillStyle = "#26272a";
    for (const x of [230, 790]) g.fillRect(x - 60, 0, 120, 1024);
    g.globalAlpha = 0.95; g.fillStyle = "#f0eee6";
    for (let y = 0; y < 1024; y += 256) g.fillRect(506, y, 12, 140);
    g.fillStyle = "#f2c14a";
    g.fillRect(18, 0, 12, 1024); g.fillRect(994, 0, 12, 1024);
    g.globalAlpha = 1;
  }, [1, 260 / 48]);
}
function snowTex() {
  return canvasTex("at-snow", 512, 512, (g) => {
    g.fillStyle = "#eef2f6"; g.fillRect(0, 0, 512, 512);
    speckle(g, "atsn", 512, 512, 3000, ["#d9e2ec", "#ffffff", "#c9d4e0"], 1, 4, 0.5);
  }, [1 / 6, 1 / 6]);
}

/** the cut face (rock with the lining's ring hole) and the rock-bolt pattern; extruded 3 m back */
function rockGeo() {
  const s = new THREE.Shape();
  s.moveTo(-70, -45); s.lineTo(70, -45); s.lineTo(70, AT.top); s.lineTo(-70, AT.top); s.closePath();
  s.holes.push(polyPath(new THREE.Path(), horseshoe(AT.t + 0.02), true));
  const g = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false, curveSegments: 96 });
  g.translate(0, 0, -3);
  return g;
}
/** the lining ring: outer circle R minus inner circle r, the full length of the tube */
function ringGeo() {
  const s = polyPath(new THREE.Shape(), horseshoe(AT.t));
  s.holes.push(polyPath(new THREE.Path(), horseshoe(0), true));
  const g = new THREE.ExtrudeGeometry(s, { depth: AT.len, bevelEnabled: false, curveSegments: 120 });
  g.translate(0, 0, -AT.len);
  return g;
}
/** the invert: the concrete inside the ring below the road, with the escape passage's hole */
function invertGeo() {
  const below = horseshoe(0, 320).filter(([, y]) => y < 0).sort((p, q) => q[0] - p[0]);
  const x0 = halfAt(0);
  const s = polyPath(new THREE.Shape(), [[-x0, 0], [x0, 0], ...below]);
  const { w, h, y0 } = AT.esc;
  const hole = new THREE.Path();
  hole.moveTo(-w / 2, y0); hole.lineTo(-w / 2, y0 + h); hole.lineTo(w / 2, y0 + h); hole.lineTo(w / 2, y0); hole.closePath();
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: AT.len, bevelEnabled: false, curveSegments: 80 });
  g.translate(0, 0, -AT.len);
  return g;
}
/** the mountain above the cut: a snowy slope rising from the face's top edge to the Pir Panjal ridge */
export const mountainY = (x: number, d: number) => {
  // a gentle snow shelf over the cut, then the Pir Panjal's jagged ridge behind it
  const back = (() => { const t = clamp01((d - 30) / 110); return t * t * (3 - 2 * t); })();
  const ridge = 20 + 12 * Math.abs(Math.sin(x * 0.033 + 0.6)) + 7 * Math.abs(Math.sin(x * 0.081 + 2.1)) + 3 * Math.abs(Math.sin(x * 0.23 + 1))
    + 16 * Math.exp(-((x + 34) ** 2) / (2 * 22 ** 2)) + 12 * Math.exp(-((x - 48) ** 2) / (2 * 26 ** 2));
  const rough = 1.2 * Math.sin(x * 0.21 + d * 0.05) * Math.sin(d * 0.13 + 1.3) + 0.6 * Math.sin(x * 0.53 + 2) * Math.sin(d * 0.37);
  return AT.top + d * 0.06 + back * ridge * 0.72 + clamp01(d / 6) * rough * (1 + back * 2);
};
function mountainGeo() {
  const nx = 200, nz = 140, W = 260, D = 200;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const snow = new THREE.Color("#eef2f7"), shade = new THREE.Color("#c7d3e2"), rock = new THREE.Color("#4e4a46"), rock2 = new THREE.Color("#6d6760");
  for (let j = 0; j <= nz; j++) {
    const d = (j / nz) ** 1.4 * D;
    for (let i = 0; i <= nx; i++) {
      const x = -W / 2 + (i / nx) * W;
      const y = mountainY(x, d);
      pos.push(x, y, -d);
      // rock shows on steep ribs, snow lies elsewhere
      const sl = Math.abs(mountainY(x + 1, d) - mountainY(x - 1, d)) / 2;
      const n = Math.sin(x * 0.37 + d * 0.11) * 0.5 + Math.sin(x * 0.9 - d * 0.3) * 0.3 + (random(`mt${i}-${j}`) - 0.5) * 0.4;
      const rk = clamp01((sl - 0.35) * 2.0 + n * 0.5 + (d > 40 ? 0.15 : -0.25)) * clamp01(d / 4);
      const c = snow.clone().lerp(shade, clamp01(0.3 + n * 0.5)).lerp(random(`mr${i}-${j}`) > 0.5 ? rock : rock2, rk);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, e = c + 1;
    idx.push(a, b, c, b, e, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** a car along z: `dir` -1 drives into the tunnel (we see its tail lights), +1 drives out toward us */
export const Car: React.FC<{ x: number; z: number; dir: 1 | -1; color: string }> = ({ x, z, dir, color }) => {
  const L = 4.2, W = 1.75;
  const body = std(color, 0.35, 0.3);
  return (
    <group position={[x, 0, z]} rotation-y={dir > 0 ? 0 : Math.PI}>
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow material={body}><BevelGeometry args={[W, 0.7, L]} radius={0.16} /></mesh>
      <mesh position={[0, 1.18, -0.25]} castShadow material={body}><BevelGeometry args={[W - 0.16, 0.5, 2.2]} radius={0.18} /></mesh>
      <mesh position={[0, 1.2, -0.25]} material={std("#1b232a", 0.12, 0.6)}><BevelGeometry args={[W - 0.12, 0.38, 2.26]} radius={0.12} /></mesh>
      {[-1, 1].map((sx) => [-1, 1].map((sz) => (
        <mesh key={`${sx}${sz}`} position={[sx * (W / 2 - 0.1), 0.33, sz * 1.35]} rotation-z={Math.PI / 2} material={std("#141414", 0.9)}><cylinderGeometry args={[0.33, 0.33, 0.24, 18]} /></mesh>
      )))}
      {/* lights: head lamps at +z, tail lamps at -z */}
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <mesh position={[sx * 0.62, 0.72, L / 2 + 0.01]} material={glow("#fff6dc")}><BevelGeometry args={[0.36, 0.14, 0.04]} /></mesh>
          <mesh position={[sx * 0.66, 0.78, -L / 2 - 0.01]} material={glow("#ff2a1a")}><BevelGeometry args={[0.32, 0.12, 0.04]} /></mesh>
        </group>
      ))}
    </group>
  );
};
/** a goods lorry along z (Indian style: a bonnet cab and a high wooden body under a tarpaulin) */
export const Lorry: React.FC<{ x: number; z: number; dir: 1 | -1 }> = ({ x, z, dir }) => {
  const cab = std("#e0a019", 0.45, 0.2), body = std("#a8492b", 0.75), tarp = std("#2f5f8a", 0.85);
  return (
    <group position={[x, 0, z]} rotation-y={dir > 0 ? 0 : Math.PI}>
      <mesh position={[0, 0.7, 0]} castShadow material={std("#2a2a2a", 0.8)}><BevelGeometry args={[1.9, 0.35, 9]} /></mesh>
      <mesh position={[0, 1.6, 3.2]} castShadow material={cab}><BevelGeometry args={[2.3, 1.7, 2.2]} radius={0.2} /></mesh>
      <mesh position={[0, 1.85, 4.32]} material={std("#1b232a", 0.12, 0.6)}><BevelGeometry args={[2.0, 0.6, 0.04]} /></mesh>
      <mesh position={[0, 2.0, -1.2]} castShadow material={body}><BevelGeometry args={[2.45, 1.9, 6.4]} /></mesh>
      <mesh position={[0, 3.25, -1.2]} castShadow material={tarp}><BevelGeometry args={[2.5, 0.7, 6.4]} radius={0.3} /></mesh>
      {[-1, 1].map((sx) => [3.3, -0.6, -3.0].map((wz) => (
        <mesh key={`${sx}${wz}`} position={[sx * 0.98, 0.5, wz]} rotation-z={Math.PI / 2} material={std("#141414", 0.9)}><cylinderGeometry args={[0.5, 0.5, 0.3, 18]} /></mesh>
      )))}
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <mesh position={[sx * 0.85, 1.0, 4.33]} material={glow("#fff6dc")}><BevelGeometry args={[0.3, 0.22, 0.04]} /></mesh>
          <mesh position={[sx * 1.0, 1.1, -4.42]} material={glow("#ff2a1a")}><BevelGeometry args={[0.25, 0.2, 0.04]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** the Atal Tunnel set; `traffic` and the people in the passage come in as children */
export const AtalWorld: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const geos = useMemo(() => ({ rock: rockGeo(), ring: ringGeo(), invert: invertGeo(), mountain: mountainGeo(), lines: [0, AT.t].map((g) => {
    const sh = polyPath(new THREE.Shape(), horseshoe(g + 0.05));
    sh.holes.push(polyPath(new THREE.Path(), horseshoe(g - 0.05), true));
    return new THREE.ShapeGeometry(sh);
  }) }), []);
  const rockFace = mat("at-rockface", () => new THREE.MeshStandardMaterial({ map: rockFaceTex(), roughness: 0.95 }));
  const cutConc = mat("at-cutc", () => new THREE.MeshStandardMaterial({ map: cutConcreteTex(), roughness: 0.92 }));
  const lining = mat("at-lin", () => new THREE.MeshStandardMaterial({ map: liningTex(), roughness: 0.75 }));
  const invertSide = mat("at-invs", () => new THREE.MeshStandardMaterial({ color: "#b9b5ad", roughness: 0.85 }));
  const road = mat("at-road", () => new THREE.MeshStandardMaterial({ map: roadTex(), roughness: 0.82 }));
  const walk = std("#a9a59c", 0.9);
  const kerb = mat("at-kerb", () => new THREE.MeshStandardMaterial({ color: "#d9d6cf", roughness: 0.8 }));
  const mountain = mat("at-mtn", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
  const snowCut = mat("at-snowcut", () => new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.85 }));
  const escWall = std("#e7e4dc", 0.8), escFloor = std("#8e8a82", 0.9);
  const red = glow("#d8432c");
  const L = AT.len;
  const x0 = halfAt(0);
  const { w: ew, h: eh, y0: ey } = AT.esc;
  const lampZ = Array.from({ length: 40 }, (_, i) => -4 - i * 6);
  return (
    <group>
      {/* the cut face of the mountain, the snow it carries, the mountain behind */}
      <mesh geometry={geos.rock} material={[rockFace, std("#4d4a46", 0.95)]} receiveShadow castShadow />
      <mesh position={[0, AT.top + 0.25, -1.5]} material={snowCut} castShadow receiveShadow><BevelGeometry args={[140, 0.5, 3]} radius={0.2} /></mesh>
      <mesh geometry={geos.mountain} material={mountain} receiveShadow castShadow />
      {/* the lining ring and the invert under the road (their cut ends are the section), red section lines */}
      <mesh geometry={geos.ring} material={[cutConc, lining]} receiveShadow castShadow />
      <mesh geometry={geos.invert} material={[cutConc, invertSide]} receiveShadow castShadow />
      {geos.lines.map((g, i) => <mesh key={i} position={[0, 0, 0.02]} geometry={g} material={red} />)}
      <mesh position={[0, -0.02, 0.02]} material={red}><planeGeometry args={[x0 * 2, 0.08]} /></mesh>
      {/* the escape passage under the road: walls, floor, a light line and green exit signs */}
      <group>
        {[-1, 1].map((s) => <mesh key={s} position={[s * (ew / 2 - 0.02), ey + eh / 2, -L / 2]} material={escWall} receiveShadow><boxGeometry args={[0.04, eh, L]} /></mesh>)}
        <mesh position={[0, ey + 0.02, -L / 2]} material={escFloor} receiveShadow><boxGeometry args={[ew, 0.04, L]} /></mesh>
        <mesh position={[0, ey + eh - 0.03, -L / 2]} material={escWall}><boxGeometry args={[ew, 0.04, L]} /></mesh>
        {Array.from({ length: 30 }, (_, i) => (
          <mesh key={i} position={[0, ey + eh - 0.07, -2 - i * 5]} material={glow("#fff3d6")}><boxGeometry args={[0.16, 0.04, 2.4]} /></mesh>
        ))}
        {[-9, -29, -49].map((z) => (
          <mesh key={z} position={[-ew / 2 + 0.05, ey + 1.7, z]} rotation-y={Math.PI / 2} material={glow("#2fd06a")}><planeGeometry args={[0.6, 0.28]} /></mesh>
        ))}
        {[-1.5, -8, -18].map((z) => <pointLight key={z} position={[0, ey + eh - 0.35, z]} intensity={16} distance={18} decay={1.4} color="#ffe9c2" />)}
      </group>
      {/* the road: two lanes, kerbs and raised walkways to the walls */}
      <mesh position={[0, 0.005, -L / 2]} rotation-x={-Math.PI / 2} material={road} receiveShadow><planeGeometry args={[AT.lane * 2, L]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (AT.lane + (x0 - AT.lane) / 2), 0.13, -L / 2]} material={walk} receiveShadow castShadow><boxGeometry args={[x0 - AT.lane, 0.26, L]} /></mesh>
          <mesh position={[s * (AT.lane + 0.08), 0.14, -L / 2]} material={kerb} receiveShadow><boxGeometry args={[0.16, 0.3, L]} /></mesh>
          {/* the lamp line high on each wall, and a reflector line low down */}
          {lampZ.map((z) => (
            <mesh key={z} position={[s * (halfAt(5.6) - 0.15), 5.6, z]} rotation-z={s * -0.5} material={glow("#fdf6e6")}><boxGeometry args={[0.12, 0.3, 1.6]} /></mesh>
          ))}
          {lampZ.filter((_, i) => i % 2 === 0).map((z) => (
            <mesh key={`r${z}`} position={[s * (halfAt(1.0) - 0.03), 1.0, z - 1]} material={glow("#ffb02e")}><boxGeometry args={[0.04, 0.1, 0.3]} /></mesh>
          ))}
          {/* green escape doors in the walkway, one on each side a little way in */}
          <mesh position={[s * (halfAt(1.2) - 0.06), 1.2, -26]} rotation-y={-s * Math.PI / 2} material={glow("#22b35a")}><planeGeometry args={[1.1, 2.1]} /></mesh>
          <mesh position={[s * (halfAt(2.55) - 0.07), 2.55, -26]} rotation-y={-s * Math.PI / 2} material={glow("#e9fff0")}><planeGeometry args={[0.9, 0.32]} /></mesh>
        </group>
      ))}
      {/* lights into the tube */}
      {[-6, -22, -42, -70].map((z, i) => <pointLight key={z} position={[0, 6.6, z]} intensity={i ? 22 : 14} distance={40} decay={1.5} color="#fff4e2" />)}
      {/* the far tube fades into the dark */}
      <mesh position={[0, 0, -L + 0.5]} material={std("#1a1a1c", 1)}><shapeGeometry args={[polyPath(new THREE.Shape(), horseshoe(0, 64))]} /></mesh>
      {children}
    </group>
  );
};

// =========================================================================================================
// 2. Howrah Bridge: a wooden country boat for the river (in the kit's 2 m units), and a riveted joint of the
//    truss beside the footpath, in metres.
// =========================================================================================================

/** a Bengal country boat (a dinghy with a curved hull, a hooped bamboo roof and a boatman), in 2 m units */
export const CountryBoat: React.FC<{ at: V3; yaw?: number; roof?: boolean }> = ({ at, yaw = 0, roof = true }) => {
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-3.4, 0.9); s.quadraticCurveTo(-2.6, -0.1, -1.2, -0.25); s.lineTo(1.2, -0.25); s.quadraticCurveTo(2.6, -0.1, 3.4, 0.9); s.lineTo(-3.4, 0.9);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 16 });
    g.translate(0, 0, -0.75);
    return g;
  }, []);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh geometry={hull} castShadow receiveShadow material={std("#5b3b22", 0.85)} />
      <mesh position={[0, 0.62, 0]} material={std("#3f2a18", 0.9)}><boxGeometry args={[4.6, 0.06, 1.4]} /></mesh>
      {roof ? (
        <mesh position={[0.2, 0.75, 0]} rotation-y={Math.PI / 2} castShadow material={std("#9b7b4a", 0.95)}>
          <cylinderGeometry args={[0.72, 0.72, 2.4, 20, 1, true, -Math.PI / 2, Math.PI]} />
        </mesh>
      ) : null}
      <group position={[-2.3, 0.6, 0]} scale={0.5}>
        <Person at={[0, 0, 0]} shirt="#e8e2d0" pants="#4a5d7a" stride={0.3} />
      </group>
      <mesh position={[-2.6, 0.9, 0.5]} rotation-z={0.9} material={std("#c9a66b", 0.8)}><cylinderGeometry args={[0.03, 0.03, 3.2, 6]} /></mesh>
    </group>
  );
};

/** the Hooghly's muddy water as a matte sheet over the kit's river (the kit's water mirrors the sky at a low
 * angle; the real river reads brown-olive); `size` and `tile` in the units it is drawn in */
export const MuddyWater: React.FC<{ y?: number; size?: number; tile?: number }> = ({ y = 0.03, size = 1400, tile = 60 }) => {
  const m = mat(`mw${tile}${size}`, () => {
    const t = canvasTex("mw-tex", 1024, 1024, (g) => {
      g.fillStyle = "#7a6d50"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 4200; i++) {
        g.globalAlpha = 0.1 + random(`mw${i}`) * 0.22;
        g.fillStyle = random(`mwc${i}`) > 0.62 ? "#b9ad88" : random(`mwd${i}`) > 0.5 ? "#5a503a" : "#8f8566";
        g.fillRect(random(`mwx${i}`) * 1024, random(`mwy${i}`) * 1024, 30 + random(`mwl${i}`) * 90, 2 + random(`mwh${i}`) * 2);
      }
      g.globalAlpha = 1;
    }).clone();
    t.needsUpdate = true;
    t.repeat.set(size / tile, size / tile);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.05, transparent: true, opacity: 0.86 });
  });
  return <mesh position={[0, y, 0]} rotation-x={-Math.PI / 2} material={m} receiveShadow><planeGeometry args={[size, size]} /></mesh>;
};

/** a dense block of old three-to-six storey houses (flat roofs, black water tanks), in 2 m units, seeded; a lane
 * of width `gap` is left open along z = 0 for the bridge's approach */
export const Rooftops: React.FC<{ x0: number; x1: number; z0: number; z1: number; n: number; seed: string; y?: number }> = ({ x0, x1, z0, z1, n, seed, y = 3 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tanks = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => Array.from({ length: n }, (_, i) => {
    const w = 4 + random(`${seed}w${i}`) * 5, d = 4 + random(`${seed}d${i}`) * 6, h = 4 + random(`${seed}h${i}`) * 7;
    return { x: x0 + random(`${seed}x${i}`) * (x1 - x0), z: z0 + random(`${seed}z${i}`) * (z1 - z0), w, d, h, c: i, tank: random(`${seed}t${i}`) > 0.45 };
  }), [x0, x1, z0, z1, n, seed]);
  const cols = ["#d9c49a", "#e6d9c0", "#cf9a78", "#e9e4d8", "#c9b07c", "#b9c2b4", "#d8a88a", "#efe2c4", "#c7b9a4", "#e0c8a8"].map((c) => new THREE.Color(c));
  const facade = mat("rt-facade", () => new THREE.MeshStandardMaterial({
    map: canvasTex("rt-win", 256, 256, (g) => {
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
      speckle(g, "rtw", 256, 256, 900, ["#d8d2c6", "#bdb6aa"], 1, 4, 0.5);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        g.fillStyle = random(`rtc${r}${c}`) > 0.3 ? "#4a443c" : "#6f8a6a";
        g.fillRect(22 + c * 58, 22 + r * 60, 26, 34);
      }
      g.globalAlpha = 0.25; g.fillStyle = "#6b5d4a";
      for (let i = 0; i < 20; i++) g.fillRect(random(`rts${i}`) * 256, 0, 3, 256);
      g.globalAlpha = 1;
    }), roughness: 0.9,
  }));
  const roof = mat("rt-roof", () => new THREE.MeshStandardMaterial({ color: "#c9c1b0", roughness: 0.95 }));
  useLayoutEffect(() => {
    const m = ref.current, t = tanks.current; if (!m || !t) return;
    let k = 0;
    items.forEach((b, i) => {
      m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(b.x, y + b.h / 2, b.z), new THREE.Quaternion(), new THREE.Vector3(b.w, b.h, b.d)));
      m.setColorAt(i, cols[b.c % cols.length]!);
      if (b.tank) t.setMatrixAt(k++, new THREE.Matrix4().compose(new THREE.Vector3(b.x + b.w * 0.25, y + b.h + 0.5, b.z - b.d * 0.2), new THREE.Quaternion(), new THREE.Vector3(0.7, 1, 0.7)));
    });
    t.count = k;
    m.instanceMatrix.needsUpdate = true; t.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={ref} args={[BOXU, [facade, facade, roof, roof, facade, facade], items.length]} castShadow receiveShadow frustumCulled={false} />
      <instancedMesh ref={tanks} args={[TANKG, std("#1f1f22", 0.7), items.length]} castShadow frustumCulled={false} />
    </group>
  );
};
const BOXU = new THREE.BoxGeometry(1, 1, 1);
const TANKG = new THREE.CylinderGeometry(1, 1, 1, 14);

// ---- the riveted joint (metres) ---------------------------------------------------------------------
// The truss plane is z = 0, the footpath runs along x outside it at z 1.2..3.6, the footpath's surface y = 0.
// A panel point at x = 0: the bottom chord along x, a vertical post and a diagonal meet on a big gusset plate.
// Members are built up from plates and angles, laced with flat bars, every joint closed with rows of rivets.

export const RJ = { chordY: 0.6, chordH: 1.3, postW: 1.0, plate: { w: 3.2, h: 3.0 }, panel: 10, walkZ: 2.3 };

type Bar = { a: V3; b: V3; w: number; t: number };
const BOXG = new THREE.BoxGeometry(1, 1, 1);
const XA = new THREE.Vector3(1, 0, 0);
function barMatrix(m: Bar): THREE.Matrix4 {
  const a = new THREE.Vector3(...m.a), b = new THREE.Vector3(...m.b);
  const d = b.clone().sub(a), len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(XA, d.normalize());
  return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(len, m.w, m.t));
}
const Bars: React.FC<{ list: Bar[]; material: THREE.Material }> = ({ list, material }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const ms = useMemo(() => list.map(barMatrix), [list]);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[BOXG, material, list.length]} castShadow receiveShadow frustumCulled={false} />;
};
const DOME = new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI / 2);
/** rivet heads: snap-head domes on a face looking +z (or along `n`) */
const Rivets: React.FC<{ pts: V3[]; material: THREE.Material; r?: number }> = ({ pts, material, r = 0.022 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1));
    pts.forEach((p, i) => m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(r, r * 0.7, r))));
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[DOME, material, pts.length]} castShadow receiveShadow frustumCulled={false} />;
};

function paintTex() {
  // Howrah Bridge's grey-silver paint, worn: streaks, older coats showing at edges, a little rust
  return canvasTex("rj-paint", 1024, 1024, (g) => {
    g.fillStyle = "#a5abad"; g.fillRect(0, 0, 1024, 1024);
    speckle(g, "rjp", 1024, 1024, 9000, ["#959b9d", "#b6bbbd", "#8a8f90", "#c2c6c7"], 0.8, 3, 0.5);
    for (let i = 0; i < 140; i++) {
      g.globalAlpha = 0.08 + random(`rjs${i}`) * 0.12;
      g.fillStyle = random(`rjsc${i}`) > 0.7 ? "#6d5a44" : "#7b8183";
      g.fillRect(random(`rjx${i}`) * 1024, random(`rjy${i}`) * 1024, 2 + random(`rjw${i}`) * 5, 40 + random(`rjl${i}`) * 220);
    }
    speckle(g, "rjr", 1024, 1024, 160, ["#7a5434", "#8f6a45"], 1.5, 5, 0.35);
    g.globalAlpha = 1;
  }, [1 / 3, 1 / 3]);
}

/** a laced built-up member from a to b (in the plane z = zf..zf+depth toward +z): two flange strips along its
 * edges, X lacing between them, rivets where each lacing bar meets a flange */
function lacedMember(a: V3, b: V3, width: number, z: number, step: number, bars: Bar[], rivets: V3[], skip0 = 0, skip1 = 0) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A), len = d.length(); d.normalize();
  const n = new THREE.Vector3(-d.y, d.x, 0); // across the member, in the plane
  const at = (s: number, k: number, dz = 0): V3 => { const p = A.clone().addScaledVector(d, s).addScaledVector(n, k); return [p.x, p.y, z + dz]; };
  const fw = 0.2;
  for (const k of [-1, 1]) {
    bars.push({ a: at(0, k * (width / 2 - fw / 2)), b: at(len, k * (width / 2 - fw / 2)), w: fw, t: 0.03 });
    // the angle's outstanding leg: a strip turned toward the viewer along the edge
    bars.push({ a: at(0, k * (width / 2 - 0.015), -0.07), b: at(len, k * (width / 2 - 0.015), -0.07), w: 0.03, t: 0.15 });
    for (let s = 0.08; s < len; s += 0.16) if (s > skip0 && s < len - skip1) rivets.push(at(s, k * (width / 2 - fw / 2), 0.016));
  }
  const inner = width - 2 * fw;
  for (let s = skip0; s + step <= len - skip1 + 1e-6; s += step) {
    bars.push({ a: at(s, -inner / 2, 0.005), b: at(s + step, inner / 2, 0.005), w: 0.12, t: 0.018 });
    bars.push({ a: at(s, inner / 2, 0.012), b: at(s + step, -inner / 2, 0.012), w: 0.12, t: 0.018 });
    for (const k of [-1, 1]) {
      rivets.push(at(s, k * (inner / 2 + 0.04), 0.03), at(s + step, k * (inner / 2 + 0.04), 0.03));
    }
    rivets.push(at(s + step / 2, 0, 0.032));
  }
}
/** a rectangular plate with a grid of rivets on it (a gusset or a splice) */
function rivetGrid(cx: number, cy: number, w: number, h: number, z: number, pitch: number, out: V3[], edge = 0.1, keep?: (x: number, y: number) => boolean) {
  for (let x = cx - w / 2 + edge; x <= cx + w / 2 - edge + 1e-6; x += pitch) for (let y = cy - h / 2 + edge; y <= cy + h / 2 - edge + 1e-6; y += pitch) {
    if (!keep || keep(x, y)) out.push([x, y, z]);
  }
}

/** the truss beside the footpath: panel points every RJ.panel m along x from x0 to x1, posts, diagonals, top and
 * bottom chords, gussets with their rivets; the hero joint is the one at x = 0 */
export function trussParts(x0: number, x1: number, topY: number) {
  const bars: Bar[] = [], rivets: V3[] = [], plates: Bar[] = [], gussets: [number, number][][] = [];
  const cy = RJ.chordY, ch = RJ.chordH, P = RJ.plate;
  const yb = cy + ch / 2; // the bottom chord's top
  // bottom chord: a deep plate girder with top and bottom flanges and stiffeners, rivet rows along both flanges
  bars.push({ a: [x0, cy, -0.02], b: [x1, cy, -0.02], w: ch, t: 0.04 });
  for (const y of [cy - ch / 2 + 0.08, cy + ch / 2 - 0.08]) {
    bars.push({ a: [x0, y, 0.03], b: [x1, y, 0.03], w: 0.16, t: 0.05 });
    bars.push({ a: [x0, y + (y > cy ? 0.08 : -0.08), -0.05], b: [x1, y + (y > cy ? 0.08 : -0.08), -0.05], w: 0.03, t: 0.3 });
    for (let x = x0 + 0.05; x < x1; x += 0.13) rivets.push([x, y - 0.035, 0.062], [x, y + 0.035, 0.062]);
  }
  for (let x = Math.ceil(x0 / 1.25) * 1.25; x < x1; x += 1.25) {
    if (Math.abs(x - Math.round(x / RJ.panel) * RJ.panel) < P.w / 2 + 0.1) continue;
    bars.push({ a: [x, cy - ch / 2 + 0.16, 0.04], b: [x, cy + ch / 2 - 0.16, 0.04], w: 0.14, t: 0.04 });
    for (let y = cy - ch / 2 + 0.24; y < cy + ch / 2 - 0.2; y += 0.12) rivets.push([x, y, 0.065]);
  }
  // top chord (high above the walkway at a panel's height)
  bars.push({ a: [x0, topY, -0.02], b: [x1, topY, -0.02], w: 1.1, t: 0.05 });
  for (let p = Math.ceil(x0 / RJ.panel) * RJ.panel; p <= x1; p += RJ.panel) {
    // the gusset plate: a five-sided plate over the joint (the corner cut where the diagonal leaves), its rivets in
    // groups where each member lies under it: two lines up each flange of the post, rows along the chord's flanges,
    // lines along the diagonal, and a row round the edge
    const shape: [number, number][] = [[-1.3, -0.95], [2.4, -0.95], [2.4, 0.35], [1.2, 2.3], [-1.3, 2.3]];
    const poly = shape.map(([x, y]): [number, number] => [p + x, yb + y]);
    gussets.push(poly);
    const inside = (x: number, y: number) => {
      let c = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i]!, [xj, yj] = poly[j]!;
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    };
    const inset = (x: number, y: number, m: number) => [[m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => inside(x + a!, y + b!));
    const zr = 0.187;
    for (const dx of [-0.42, -0.31, 0.31, 0.42]) for (let y = yb + 0.08; y < yb + 2.3; y += 0.1) if (inset(p + dx, y, 0.06)) rivets.push([p + dx, y, zr]);
    for (const dy of [-0.13, -0.24, -0.35, -0.7, -0.81]) for (let x = p - 1.22; x < p + 2.4; x += 0.1) if (inset(x, yb + dy, 0.06) && !(Math.abs(x - p) < 0.48 && dy > -0.4)) rivets.push([x, yb + dy, zr]);
    {
      const sl = (topY - 0.4 - yb - 0.1) / (RJ.panel - 0.9), L = Math.hypot(1, sl), ux = 1 / L, uy = sl / L;
      for (const o of [-0.34, -0.24, 0.24, 0.34]) for (let t = 0.55; t < 3.2; t += 0.1) {
        const x = p + 0.3 + ux * t - uy * o, y = yb + 0.1 + uy * t + ux * o;
        if (inset(x, y, 0.06) && Math.abs(x - p) > 0.5) rivets.push([x, y, zr]);
      }
    }
    for (let i = 0; i < poly.length; i++) {
      const [ax, ay] = poly[i]!, [bx, by] = poly[(i + 1) % poly.length]!, len = Math.hypot(bx - ax, by - ay);
      const nx = -(by - ay) / len, ny = (bx - ax) / len; // inward for a counter-clockwise polygon
      for (let t = 0.08; t < len - 0.04; t += 0.11) rivets.push([ax + ((bx - ax) * t) / len + nx * 0.06, ay + ((by - ay) * t) / len + ny * 0.06, zr]);
    }
    // the vertical post and the diagonal leaving the joint toward +x (up to the next top chord point)
    lacedMember([p, yb - 0.2, 0.1], [p, topY - 0.5, 0.1], RJ.postW, 0.1, 0.9, bars, rivets, P.h - 0.6, 0.2);
    lacedMember([p + 0.3, yb + 0.1, 0.1], [p + RJ.panel - 0.6, topY - 0.4, 0.1], 0.9, 0.105, 1.1, bars, rivets, P.h - 0.4, 0.6);
    // the top joint's gusset
    plates.push({ a: [p - 1.2, topY - 0.3, 0.17], b: [p + 1.2, topY - 0.3, 0.17], w: 1.8, t: 0.025 });
    rivetGrid(p, topY - 0.3, 2.4, 1.8, 0.187, 0.12, rivets, 0.08, (x) => Math.abs(x - p) > 0.35);
  }
  return { bars, rivets, plates, gussets };
}

const Gusset: React.FC<{ pts: [number, number][]; material: THREE.Material }> = ({ pts, material }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 1 });
    g.translate(0, 0, 0.158);
    return g;
  }, [pts]);
  return <mesh geometry={geo} material={material} castShadow receiveShadow />;
};

/** the footpath beside the truss: concrete slabs, a steel parapet with its own rivets, and the river beyond */
export const JointWorld: React.FC<{ x0?: number; x1?: number; topY?: number; children?: React.ReactNode }> = ({ x0 = -46, x1 = 22, topY = 13, children }) => {
  const parts = useMemo(() => trussParts(x0, x1, topY), [x0, x1, topY]);
  const paint = mat("rj-paint", () => new THREE.MeshStandardMaterial({ map: paintTex(), color: "#ffffff", roughness: 0.55, metalness: 0.35 }));
  const plate = mat("rj-plate", () => new THREE.MeshStandardMaterial({ map: paintTex(), color: "#d9dcdc", roughness: 0.55, metalness: 0.4 }));
  const rivet = mat("rj-rivet", () => new THREE.MeshStandardMaterial({ color: "#a3a9ab", roughness: 0.38, metalness: 0.45 }));
  const slab = mat("rj-slab", () => new THREE.MeshStandardMaterial({
    map: canvasTex("rj-walk", 512, 512, (g) => {
      g.fillStyle = "#a39d92"; g.fillRect(0, 0, 512, 512);
      speckle(g, "rjw", 512, 512, 6000, ["#8f897e", "#b8b2a7", "#7c766c"], 0.6, 2.2, 0.6);
      g.globalAlpha = 0.55; g.fillStyle = "#5f5a52";
      for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 3, 512);
      g.fillRect(0, 254, 512, 3);
      g.globalAlpha = 1;
    }, [1 / 2.4, 1 / 2.4]), roughness: 0.9,
  }));
  const water = mat("rj-water", () => new THREE.MeshStandardMaterial({
    map: canvasTex("rj-river", 1024, 1024, (g) => {
      g.fillStyle = "#86805e"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 3000; i++) { g.globalAlpha = 0.12 + random(`rw${i}`) * 0.2; g.fillStyle = random(`rwc${i}`) > 0.55 ? "#cfc6a2" : "#5f5b42"; g.fillRect(random(`rwx${i}`) * 1024, random(`rwy${i}`) * 1024, 40 + random(`rwl${i}`) * 80, 2); }
      g.globalAlpha = 1;
    }, [1 / 30, 1 / 30]), roughness: 0.3, metalness: 0.1,
  }));
  const len = x1 - x0, cx = (x0 + x1) / 2;
  const rail = std("#9aa1a3", 0.5, 0.4);
  const posts = Array.from({ length: Math.floor(len / 2.5) }, (_, i) => x0 + 1.25 + i * 2.5);
  return (
    <group>
      <Bars list={parts.bars} material={paint} />
      <Bars list={parts.plates} material={plate} />
      {parts.gussets.map((g, i) => <Gusset key={i} pts={g} material={plate} />)}
      <Rivets pts={parts.rivets} material={rivet} />
      {/* the footpath: slabs on brackets cantilevered out from the chord, a kerb at the truss */}
      <mesh position={[cx, -0.12, RJ.walkZ]} receiveShadow castShadow material={slab}><BevelGeometry args={[len, 0.24, 2.6]} /></mesh>
      <mesh position={[cx, -0.5, RJ.walkZ]} castShadow material={paint}><boxGeometry args={[len, 0.5, 0.3]} /></mesh>
      {/* the outer parapet: posts and three rails */}
      {posts.map((x) => <mesh key={x} position={[x, 0.6, RJ.walkZ + 1.25]} castShadow material={rail}><BevelGeometry args={[0.1, 1.2, 0.1]} /></mesh>)}
      {[0.35, 0.75, 1.15].map((y) => <mesh key={y} position={[cx, y, RJ.walkZ + 1.25]} castShadow material={rail}><BevelGeometry args={[len, 0.06, 0.06]} /></mesh>)}
      {/* the roadway behind the truss and its far truss plane, faint */}
      <mesh position={[cx, 0.1, -9]} receiveShadow material={std("#4b4b4d", 0.9)}><boxGeometry args={[len, 0.2, 18]} /></mesh>
      <mesh position={[0, -10, 40]} rotation-x={-Math.PI / 2} receiveShadow material={water}><planeGeometry args={[600, 600]} /></mesh>
      {children}
    </group>
  );
};
