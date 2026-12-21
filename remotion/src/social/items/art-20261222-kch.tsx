// Kaise Chalta Hai, social day 2026-12-22: the art the day's items share, on the daylight kit.
// A still camera and a projector (so 2D words can point at 3D parts), cached materials and canvas textures, people,
// and the day's sets, all in metres unless said:
//   1. the Mumbai–Ahmedabad bullet-train tunnel under Thane creek, cut open along its length at an evening hour;
//   2. Jaipur's Samrat Yantra: the 27 m gnomon (its hypotenuse at Jaipur's latitude, a staircase up it, the chhatri
//      on top) and the two quarter-circle hour scales in the plane of the equator, lit by a real winter-morning sun;
//   3. the Chenab rail bridge's steel arch over its gorge and the Eiffel Tower at the same scale (drawn 1:10);
//   4. a riveted joint of Howrah Bridge's truss.
import React, { useLayoutEffect, useMemo } from "react";
import { random } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BevelGeometry } from "../../three/Bevel";
import type { V3 } from "../../three/daylight/stage";

export type Pose = { pos: V3; look: V3; fov: number };
const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** the still camera */
export const StillCam: React.FC<{ pose: Pose; far?: number }> = ({ pose, far = 900 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...pose.look);
    camera.fov = pose.fov;
    camera.near = 0.05; camera.far = far;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
};

/** where a world point lands on the picture (px) */
export function toScreen(p: V3, pose: Pose, w: number, h: number): [number, number] {
  const c = new THREE.PerspectiveCamera(pose.fov, w / h, 0.05, 900);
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
export function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number], srgb = true): THREE.CanvasTexture {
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
export function mat<M extends THREE.Material>(key: string, make: () => M): M {
  const hit = matCache.get(key);
  if (hit) return hit as M;
  const m = make();
  matCache.set(key, m);
  return m;
}
export const std = (color: string, rough = 0.7, metal = 0.05) => mat(`std${color}${rough}${metal}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
export const glow = (color: string, opacity = 1) => mat(`glow${color}${opacity}`, () => new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }));

export function speckle(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, alpha: number, y0 = 0, y1 = h) {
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

/** a sky of our own (over the kit's dome): colour stops from the zenith (0) to the horizon (1) and below */
export const Sky: React.FC<{ stops: [number, string][]; r?: number; sunDir?: V3; sunGlow?: string; c?: V3 }> = ({ stops, r = 280, sunDir, sunGlow = "#ffd9a0", c = [0, 0, 0] }) => {
  const t = canvasTex(`sky${stops.map((s) => s.join(":")).join("/")}`, 16, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 256);
    for (const [o, col] of stops) grd.addColorStop(o, col);
    g.fillStyle = grd; g.fillRect(0, 0, 16, 256);
    g.fillStyle = stops[stops.length - 1]![1]; g.fillRect(0, 256, 16, 256);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const sun = sunDir ? new THREE.Vector3(...sunDir).normalize().multiplyScalar(r * 0.97) : null;
  return (
    <group position={c}>
      <mesh scale={r} userData={{ sky: true }}>
        <sphereGeometry args={[1, 48, 32]} />
        <meshBasicMaterial map={t} side={THREE.BackSide} fog={false} toneMapped={false} depthWrite={false} />
      </mesh>
      {sun && [0.22, 0.12, 0.05].map((s, i) => (
        <mesh key={i} position={[sun.x, sun.y, sun.z]} scale={r * s}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color={sunGlow} transparent opacity={[0.12, 0.2, 0.9][i]} fog={false} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/** a person standing (about 1.65 m at s = 1), facing +x before `yaw`; `saree` drapes a long skirt and a pallu */
export const Human: React.FC<{ at: V3; yaw?: number; shirt?: string; pants?: string; s?: number; stride?: number; skin?: string; hair?: string; saree?: boolean; cap?: string; arm?: number; vest?: boolean }> = ({
  at, yaw = 0, shirt = "#b8412f", pants = "#2e3440", s = 1, stride = 0, skin = "#9a6a4a", hair = "#1d1712", saree = false, cap, arm = 0, vest = false,
}) => (
  <group position={at} rotation-y={yaw} scale={s}>
    {saree ? (
      <mesh position={[0, 0.5, 0]} castShadow material={std(shirt, 0.85)}><cylinderGeometry args={[0.17, 0.27, 1.0, 16]} /></mesh>
    ) : [-1, 1].map((k) => (
      <group key={k} position={[0, 0.82, k * 0.1]} rotation-z={k * stride * 0.35}>
        <mesh position={[0, -0.4, 0]} castShadow material={std(pants, 0.9)}><capsuleGeometry args={[0.075, 0.7, 4, 10]} /></mesh>
        <mesh position={[0.06, -0.8, 0]} castShadow material={std("#2a211b", 0.8)}><BevelGeometry args={[0.24, 0.07, 0.1]} /></mesh>
      </group>
    ))}
    <mesh position={[0, 1.13, 0]} castShadow material={std(saree ? pants : shirt, 0.85)}><capsuleGeometry args={[0.18, 0.42, 6, 14]} /></mesh>
    {vest ? <mesh position={[0, 1.15, 0]} castShadow material={std("#ff7a1a", 0.6)} scale={[1.08, 0.85, 1.08]}><capsuleGeometry args={[0.18, 0.42, 6, 14]} /></mesh> : null}
    {saree ? <mesh position={[0, 1.15, 0]} rotation-x={0.5} castShadow material={std(shirt, 0.85)} scale={[1.1, 1, 0.5]}><capsuleGeometry args={[0.16, 0.4, 4, 10]} /></mesh> : null}
    {[-1, 1].map((k) => (
      <group key={k} position={[0, 1.36, k * 0.23]} rotation-z={-k * stride * 0.4 + (k > 0 ? arm : 0)}>
        <mesh position={[0, -0.26, 0]} castShadow material={std(saree ? skin : shirt, 0.85)}><capsuleGeometry args={[0.05, 0.5, 4, 8]} /></mesh>
        <mesh position={[0, -0.56, 0]} castShadow material={std(skin, 0.7)}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
      </group>
    ))}
    <mesh position={[0, 1.53, 0]} castShadow material={std(skin, 0.7)}><sphereGeometry args={[0.11, 16, 12]} /></mesh>
    {cap ? (
      <mesh position={[0, 1.6, 0]} castShadow material={std(cap, 0.6)}><sphereGeometry args={[0.125, 16, 10, 0, TAU, 0, Math.PI * 0.5]} /></mesh>
    ) : (
      <mesh position={[-0.015, 1.57, 0]} castShadow material={std(hair, 0.9)} scale={[1.05, 0.85, 1.05]}><sphereGeometry args={[0.112, 16, 10, 0, TAU, 0, Math.PI * 0.55]} /></mesh>
    )}
  </group>
);

/** a band face (z = 0 plane) from (x0, y0) to (x1, y1), with optional rectangular holes */
function rectShape(x0: number, y0: number, x1: number, y1: number, holes: [number, number, number, number][] = []): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
  for (const [a, b, c, d] of holes) {
    const h = new THREE.Path();
    h.moveTo(a, b); h.lineTo(c, b); h.lineTo(c, d); h.lineTo(a, d); h.closePath();
    s.holes.push(h);
  }
  return new THREE.ShapeGeometry(s);
}

/** a soil or rock face texture: base colour, lenses, grains and bedding lines; one tile about `m` metres */
function earthTex(key: string, base: string, dots: string[], lines: string, nLines = 7, cracks = 0) {
  return canvasTex(key, 1024, 1024, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.12 + random(`${key}e${i}`) * 0.16;
      g.fillStyle = dots[i % dots.length]!;
      g.beginPath(); g.ellipse(random(`${key}ex${i}`) * 1024, random(`${key}ey${i}`) * 1024, 60 + random(`${key}ew${i}`) * 160, 14 + random(`${key}eh${i}`) * 34, 0, 0, TAU); g.fill();
    }
    for (let i = 0; i < 1600; i++) {
      g.globalAlpha = 0.35 + random(`${key}a${i}`) * 0.5;
      g.fillStyle = dots[Math.floor(random(`${key}c${i}`) * dots.length)]!;
      const s = 2 + random(`${key}s${i}`) * 9;
      g.beginPath(); g.ellipse(random(`${key}x${i}`) * 1024, random(`${key}y${i}`) * 1024, s, s * 0.6, random(`${key}r${i}`) * 3, 0, TAU); g.fill();
    }
    g.globalAlpha = 0.4; g.strokeStyle = lines; g.lineWidth = 5;
    for (let j = 0; j < nLines; j++) {
      g.beginPath();
      const y0 = (j + 0.5) * (1024 / nLines) + random(`${key}l${j}`) * 30;
      for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y0 + Math.sin(x * 0.012 + j * 2) * 10);
      g.stroke();
    }
    g.globalAlpha = 0.55; g.lineWidth = 3;
    for (let j = 0; j < cracks; j++) {
      let x = random(`${key}kx${j}`) * 1024, y = random(`${key}ky${j}`) * 1024;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (random(`${key}k${j}-${k}`) - 0.5) * 120; y += 30 + random(`${key}q${j}-${k}`) * 60; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

// =========================================================================================================
// 1. The bullet-train tunnel under Thane creek (NHSRCL): one bored tube for both tracks. The cutterhead is 13.6 m
//    across; the lining's inside about 12.1 m. The creek's water and mud are not to scale (the crown is drawn about
//    25 m under the surface); the tube, the machine, the tracks and the people are.
//    x runs along the tunnel (the machine digs toward +x), y up (the water's surface 0), the cut plane is z = TN.cut.
// =========================================================================================================
export const TN = { bed: -4.5, mud: -12, low: -70, axis: -22.5, Ri: 6.05, Ro: 6.55, Rs: 6.8, cut: 2.9, head: 16, shield: 11, back: -260, W: 400, floor: -22.5 - 4.1, track: 2.15, wall: -7.4 };
/** the notch cut back round the machine so it shows whole: x from NOTCH.x, y from NOTCH.y0 to NOTCH.y1, back to z = TN.wall */
export const NOTCH = { x: 16 - 11 + 2, y0: -22.5 - 6.8 - 0.5, y1: -12 };

/** the lining's inside: concrete segments, ring joints every 2 m, staggered joints along, bolt pockets */
function liningTex() {
  return canvasTex("tn-lining", 1024, 512, (g) => {
    g.fillStyle = "#c9c5bb"; g.fillRect(0, 0, 1024, 512);
    speckle(g, "tnl", 1024, 512, 2200, ["#aaa59a", "#dedad1", "#b9b4a9"], 1, 3, 0.5);
    g.fillStyle = "#57534c";
    g.fillRect(0, 0, 1024, 6); g.fillRect(0, 256, 1024, 6);
    for (let i = 0; i < 7; i++) g.fillRect(((i + 0.3) / 7) * 1024, 0, 5, 256);
    for (let i = 0; i < 7; i++) g.fillRect(((i + 0.8) / 7) * 1024, 256, 5, 256);
    g.fillStyle = "#77736a";
    for (let i = 0; i < 14; i++) for (const y of [40, 216, 296, 472]) g.fillRect(((i + 0.55) / 14) * 1024, y, 14, 10);
  });
}

/** the creek cut open: water, mud, rock with the tunnel band cut out, and the creek's surface running back */
export const CreekCut: React.FC = () => {
  const W = TN.W, c = TN.cut;
  const hS = Math.sqrt(TN.Rs * TN.Rs - c * c);
  const mudM = mat("tn-mud", () => new THREE.MeshStandardMaterial({ map: (() => { const t = earthTex("tn-mudt", "#6b6253", ["#4f473b", "#8a806c", "#5d5446", "#7a7060"], "#3f382e", 6); t.repeat.set(1 / 14, 1 / 14); return t; })(), roughness: 1 }));
  const rockM = mat("tn-rock", () => new THREE.MeshStandardMaterial({ map: (() => { const t = earthTex("tn-rockt", "#4a4846", ["#2f2e2d", "#5d5a56", "#3a3836", "#6a6660"], "#262524", 4, 26); t.repeat.set(1 / 22, 1 / 22); return t; })(), roughness: 0.95 }));
  const waterM = mat("tn-water", () => new THREE.MeshStandardMaterial({
    map: (() => { const t = canvasTex("tn-watt", 512, 512, (g) => {
      const grd = g.createLinearGradient(0, 0, 0, 512); grd.addColorStop(0, "#5e7f84"); grd.addColorStop(1, "#38545a");
      g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 220; i++) { g.globalAlpha = 0.18 + random(`tw${i}`) * 0.25; g.fillStyle = random(`twc${i}`) > 0.5 ? "#86a3a3" : "#2d4247"; g.fillRect(random(`twx${i}`) * 512, random(`twy${i}`) * 512, 30 + random(`twl${i}`) * 80, 2 + random(`twh${i}`) * 4); }
      g.globalAlpha = 1;
    }); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1 / 20, 1); return t; })(),
    roughness: 0.25, transparent: true, opacity: 0.93, depthWrite: false,
  }));
  const surfM = mat("tn-surf", () => new THREE.MeshStandardMaterial({
    map: canvasTex("tn-surft", 1024, 1024, (g) => {
      g.fillStyle = "#6f8a86"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 2600; i++) { g.globalAlpha = 0.1 + random(`ts${i}`) * 0.3; g.fillStyle = random(`tsc${i}`) > 0.55 ? "#c9d4c8" : random(`tsd${i}`) > 0.5 ? "#4c635f" : "#93a59b"; g.fillRect(random(`tsx${i}`) * 1024, random(`tsy${i}`) * 1024, 10 + random(`tsl${i}`) * 50, 2); }
      g.globalAlpha = 1;
    }, [14, 14]),
    color: "#c8b8a0", roughness: 0.12, metalness: 0.35,
  }));
  const water = useMemo(() => rectShape(-W, TN.bed, W, 0), []);
  const mud = useMemo(() => rectShape(-W, TN.mud, W, TN.bed), []);
  const rock = useMemo(() => rectShape(-W, TN.low, W, TN.mud, [[TN.back, TN.axis - hS, NOTCH.x - 0.02, TN.axis + hS], [NOTCH.x, NOTCH.y0, W - 1, NOTCH.y1 - 0.001]]), []);
  const notchBack = useMemo(() => rectShape(NOTCH.x, NOTCH.y0, W, NOTCH.y1), []);
  const notchEnd = useMemo(() => {
    // the step face at x = NOTCH.x (drawn in z, y): rock round the shield's half behind the cut
    const s = new THREE.Shape(), R = TN.Rs, h = Math.sqrt(R * R - c * c);
    s.moveTo(c, NOTCH.y0); s.lineTo(c, TN.axis - h);
    const a0 = Math.atan2(-h, c), a1 = Math.atan2(h, c);
    for (let i = 0; i <= 48; i++) { const a = a0 - (i / 48) * (TAU - (a1 - a0)); s.lineTo(R * Math.cos(a), TN.axis + R * Math.sin(a)); }
    s.lineTo(c, NOTCH.y1); s.lineTo(TN.wall, NOTCH.y1); s.lineTo(TN.wall, NOTCH.y0); s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  const rockD = mat("tn-rockD", () => { const m = (rockM as THREE.MeshStandardMaterial).clone(); m.side = THREE.DoubleSide; return m; });
  return (
    <group>
      <mesh geometry={water} position={[0, 0, c + 0.02]} material={waterM} />
      <mesh geometry={mud} position={[0, 0, c]} material={mudM} receiveShadow />
      <mesh geometry={rock} position={[0, 0, c]} material={rockM} receiveShadow />
      <mesh geometry={notchBack} position={[0, 0, TN.wall]} material={rockM} receiveShadow />
      <mesh geometry={notchEnd} position={[NOTCH.x, 0, 0]} rotation-y={-Math.PI / 2} material={rockD} receiveShadow />
      <mesh rotation-x={-Math.PI / 2} position={[(NOTCH.x + W) / 2, NOTCH.y0, (TN.wall + c) / 2]} material={rockM} receiveShadow><planeGeometry args={[W - NOTCH.x, c - TN.wall]} /></mesh>
      <mesh rotation-x={Math.PI / 2} position={[(NOTCH.x + W) / 2, NOTCH.y1, (TN.wall + c) / 2]} material={mudM}><planeGeometry args={[W - NOTCH.x, c - TN.wall]} /></mesh>
      {[TN.bed, TN.mud].map((y) => <mesh key={y} position={[0, y, c + 0.03]}><planeGeometry args={[2 * W, 0.18]} /><meshBasicMaterial color="#231d16" transparent opacity={0.45} /></mesh>)}
      {/* the creek bed running back under the water, and soil behind so nothing shows through */}
      <mesh rotation-x={-Math.PI / 2} position={[0, TN.bed, c - 300]} material={mudM}><planeGeometry args={[2 * W, 600]} /></mesh>
      {/* the surface seen edge-on at the cut: a bright line */}
      <mesh position={[0, -0.12, c + 0.04]}><planeGeometry args={[2 * W, 0.24]} /><meshBasicMaterial color="#e7d9bd" transparent opacity={0.85} toneMapped={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, c - 300]} material={surfM} receiveShadow><planeGeometry args={[2 * W, 600]} /></mesh>
    </group>
  );
};

/** the far shore at evening: mangroves along the water, then the towers of the city in haze */
export const FarShore: React.FC<{ z?: number; x0?: number; x1?: number }> = ({ z = -230, x0 = -260, x1 = 260 }) => {
  const mangrove = std("#2f4a2c", 0.95);
  const mangrove2 = std("#3c5a33", 0.95);
  const cols = ["#d9cbb6", "#c7b8a6", "#e6dccb", "#b8aa98", "#cfc2b0", "#a99c8d"];
  const n = 70;
  return (
    <group>
      {Array.from({ length: 90 }, (_, i) => {
        const x = x0 + (i / 89) * (x1 - x0) + random(`mgx${i}`) * 4;
        const s = 4 + random(`mgs${i}`) * 5;
        return <mesh key={i} position={[x, s * 0.25, z + random(`mgz${i}`) * 10]} scale={[s * 1.4, s * 0.6, s]} material={i % 3 ? mangrove : mangrove2}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
      <mesh position={[(x0 + x1) / 2, 0.2, z - 12]} material={std("#6d6a55", 1)}><BevelGeometry args={[x1 - x0, 1.2, 30]} /></mesh>
      {Array.from({ length: n }, (_, i) => {
        const w = 10 + random(`fsw${i}`) * 14, h = 18 + random(`fsh${i}`) * (random(`fsk${i}`) > 0.75 ? 90 : 40);
        const x = x0 + random(`fsx${i}`) * (x1 - x0), zz = z - 30 - random(`fsz${i}`) * 60;
        return <mesh key={i} position={[x, h / 2, zz]} material={std(cols[i % cols.length]!, 0.9)}><BevelGeometry args={[w, h, w * 0.8]} /></mesh>;
      })}
    </group>
  );
};

/** a Koli fishing boat: a pointed wooden hull painted in bands, a raised prow, a mast with a flag, a crew */
export const FishingBoat: React.FC<{ at: V3; yaw?: number; s?: number; hull?: string; band?: string; flag?: string }> = ({ at, yaw = 0, s = 1, hull = "#2c5d8f", band = "#d8452e", flag = "#f0b429" }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-5.5, 1.6); sh.quadraticCurveTo(-4.4, -0.2, -1.5, -0.5); sh.lineTo(2.6, -0.5); sh.quadraticCurveTo(5.6, -0.2, 6.6, 2.6); sh.lineTo(5.6, 1.6); sh.lineTo(-5.5, 1.6);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 2.6, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.2, bevelSegments: 2, curveSegments: 16 });
    g.translate(0, 0, -1.3);
    // pinch the bow and stern so it reads as a boat from above
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), k = x > 0 ? Math.min(1, x / 6.6) : Math.min(1, -x / 5.5);
      p.setZ(i, p.getZ(i) * (1 - 0.85 * k * k));
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      <mesh geometry={geo} castShadow receiveShadow material={std(hull, 0.7)} />
      <mesh position={[0.4, 1.0, 0]} scale={[1, 0.18, 1]} material={std(band, 0.7)}><BevelGeometry args={[10.4, 1, 2.9]} /></mesh>
      <mesh position={[0.4, 1.62, 0]} material={std("#6b4a2c", 0.9)}><boxGeometry args={[10.6, 0.08, 2.5]} /></mesh>
      <mesh position={[-3.2, 2.5, 0]} castShadow material={std("#e9e1cf", 0.8)}><BevelGeometry args={[2.2, 1.8, 2.1]} /></mesh>
      <mesh position={[-3.2, 3.45, 0]} material={std("#a3342a", 0.8)}><BevelGeometry args={[2.5, 0.12, 2.4]} /></mesh>
      <mesh position={[1.2, 5.2, 0]} castShadow material={std("#7a5634", 0.8)}><cylinderGeometry args={[0.08, 0.1, 7.2, 8]} /></mesh>
      <mesh position={[1.9, 8.2, 0]} material={std(flag, 0.8)}><planeGeometry args={[1.4, 0.8]} /></mesh>
      <Human at={[2.6, 1.66, 0.3]} yaw={Math.PI / 2} shirt="#e8e2d0" pants="#3a4b66" stride={0.2} />
      <Human at={[-0.6, 1.66, -0.4]} yaw={-0.4} shirt="#c4552f" pants="#2e3440" arm={0.9} />
    </group>
  );
};

/** the tunnel: the lining (the part behind the cut plane), its cut faces, the invert, both tracks, cable troughs and
 * lamps, from x = TN.back to the machine's tail */
export const Tunnel: React.FC<{ trackTo?: number }> = ({ trackTo = 0 }) => {
  const c = TN.cut, x0 = TN.back, x1 = TN.head - TN.shield + 0.2;
  const tlen = trackTo - x0, tcx = (x0 + trackTo) / 2;
  const len = x1 - x0, cx = (x0 + x1) / 2;
  const a0 = Math.acos(c / TN.Ri);
  const lining = useMemo(() => {
    const t = liningTex().clone(); t.needsUpdate = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, len / 4);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.BackSide });
  }, [len]);
  const hi = Math.sqrt(TN.Ri ** 2 - c * c), ho = Math.sqrt(TN.Ro ** 2 - c * c), hS = Math.sqrt(TN.Rs ** 2 - c * c);
  const slab = std("#9d988e", 0.95);
  const fy = TN.floor;
  const fw = Math.sqrt(TN.Ri ** 2 - (TN.axis - fy) ** 2);
  const lampX: number[] = [];
  for (let x = Math.ceil(x0 / 10) * 10; x < x1 - 2; x += 10) lampX.push(x);
  const la = Math.PI * 0.62;
  return (
    <group>
      <mesh position={[cx, TN.axis, 0]} rotation-z={Math.PI / 2} material={lining} receiveShadow>
        <cylinderGeometry args={[TN.Ri, TN.Ri, len, 96, 1, true, a0, TAU - 2 * a0]} />
      </mesh>
      {/* the lining's cut faces (light concrete with a red edge) and the grout ring round it */}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[cx, TN.axis + s * (hi + ho) / 2, c + 0.01]} material={std("#ddd6c8", 0.9)}><planeGeometry args={[len, ho - hi]} /></mesh>
          <mesh position={[cx, TN.axis + s * (ho + hS) / 2, c + 0.01]} material={std("#3b3935", 1)}><planeGeometry args={[len, hS - ho]} /></mesh>
          <mesh position={[cx, TN.axis + s * hi, c + 0.02]}><planeGeometry args={[len, 0.1]} /><meshBasicMaterial color="#c2462e" /></mesh>
          <mesh position={[cx, TN.axis + s * ho, c + 0.02]}><planeGeometry args={[len, 0.1]} /><meshBasicMaterial color="#c2462e" /></mesh>
        </group>
      ))}
      {/* the invert: concrete fill up to the track bed, cut at the plane */}
      <mesh position={[cx, (fy + TN.axis - hi) / 2, (c - fw) / 2]} material={slab} receiveShadow castShadow>
        <boxGeometry args={[len, fy - (TN.axis - hi), c + fw]} />
      </mesh>
      <mesh position={[cx, (fy + TN.axis - hi) / 2, c + 0.01]} material={std("#d2cbbd", 0.9)}><planeGeometry args={[len, fy - (TN.axis - hi)]} /></mesh>
      {/* two tracks: slab track (concrete slabs on a mortar bed), two rails each */}
      {[-TN.track, TN.track].map((z) => (
        <group key={z}>
          {Array.from({ length: Math.floor(tlen / 5) }, (_, i) => (
            <mesh key={i} position={[x0 + 2.5 + i * 5, fy + 0.12, z]} receiveShadow castShadow material={std(i % 2 ? "#b7b2a7" : "#beb9ae", 0.9)}><BevelGeometry args={[4.92, 0.24, 2.34]} /></mesh>
          ))}
          {[-0.7175, 0.7175].map((r) => (
            <group key={r}>
              <mesh position={[tcx, fy + 0.33, z + r]} material={std("#8a8f94", 0.3, 0.75)} castShadow><boxGeometry args={[tlen, 0.17, 0.07]} /></mesh>
              <mesh position={[tcx, fy + 0.415, z + r]} material={std("#d9dde0", 0.2, 0.9)}><boxGeometry args={[tlen, 0.02, 0.075]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* the cable trough and walkway along the far wall */}
      <mesh position={[cx, fy + 0.45, -fw + 0.75]} material={std("#a8a398", 0.9)} receiveShadow castShadow><BevelGeometry args={[len, 0.9, 1.3]} /></mesh>
      {/* lamps along the far wall, and a pipe run */}
      {lampX.map((x) => (
        <mesh key={x} position={[x, TN.axis + Math.sin(la) * (TN.Ri - 0.08), Math.cos(la) * (TN.Ri - 0.08)]} material={glow("#ffe9bf")}><BevelGeometry args={[1.6, 0.16, 0.16]} /></mesh>
      ))}
      {[0.75, 0.82].map((a, i) => (
        <mesh key={a} position={[cx, TN.axis + Math.sin(Math.PI * a) * (TN.Ri - 0.35), Math.cos(Math.PI * a) * (TN.Ri - 0.35)]} rotation-z={Math.PI / 2} material={std(i ? "#3d6fa8" : "#c9a227", 0.5, 0.4)}>
          <cylinderGeometry args={[0.22, 0.22, len, 12]} />
        </mesh>
      ))}
      {/* the warm light of the lamps on the floor */}
      {lampX.filter((x) => x > -90).map((x) => <pointLight key={`p${x}`} position={[x, TN.axis + 3, -1]} intensity={14} distance={16} decay={1.6} color="#ffdcaa" />)}
    </group>
  );
};

/** the earth pressure balance boring machine, whole: a 13.6 m yellow shield whose front half stands out of the cut,
 * the cutterhead (spokes, disc cutters, scrapers, muck openings, the centre cone) facing +x into the rock */
export const TunnelBorer: React.FC = () => {
  const R = TN.Rs, L = TN.shield, hx = TN.head;
  const shell = mat("tn-shell", () => new THREE.MeshStandardMaterial({
    map: canvasTex("tn-shellt", 1024, 512, (g) => {
      g.fillStyle = "#e3b22a"; g.fillRect(0, 0, 1024, 512);
      speckle(g, "tsh", 1024, 512, 60, ["rgba(0,0,0,0.5)", "rgba(255,255,255,0.4)"], 60, 200, 0.06);
      g.fillStyle = "rgba(60,40,10,0.55)";
      for (let i = 1; i < 4; i++) g.fillRect((i / 4) * 1024, 0, 4, 512);
      for (const y of [120, 380]) g.fillRect(0, y, 1024, 3);
      for (let i = 0; i < 40; i++) { const x = random(`tsr${i}`) * 1024; const grd = g.createLinearGradient(0, 0, 0, 300); grd.addColorStop(0, "rgba(90,60,30,0.3)"); grd.addColorStop(1, "rgba(90,60,30,0)"); g.fillStyle = grd; g.fillRect(x, random(`tsy${i}`) * 300, 3, 200); }
    }),
    roughness: 0.5, metalness: 0.3,
  }));
  const steel = std("#5c6268", 0.45, 0.7);
  const dark = std("#2b2e31", 0.5, 0.6);
  const cutter = std("#9aa1a8", 0.3, 0.9);
  return (
    <group>
      {/* the shield */}
      <mesh position={[hx - L / 2, TN.axis, 0]} rotation-z={Math.PI / 2} material={shell} castShadow receiveShadow>
        <cylinderGeometry args={[R, R, L, 96, 1, false]} />
      </mesh>
      <mesh position={[hx - L + 0.3, TN.axis, 0]} rotation-z={Math.PI / 2} material={std("#b38a1c", 0.5, 0.3)}><cylinderGeometry args={[R + 0.06, R + 0.06, 0.6, 96, 1, true]} /></mesh>
      {/* the tail: the shield's open end with its brushes; the last ring built inside */}
      <mesh position={[hx - L - 0.6, TN.axis, 0]} rotation-z={Math.PI / 2} material={dark}><cylinderGeometry args={[R - 0.05, R - 0.05, 1.2, 96, 1, true]} /></mesh>
      {/* the cutterhead: a heavy rim, eight spokes and the face plates between, disc cutters in rings */}
      <group position={[hx + 0.35, TN.axis, 0]} rotation-x={0.18}>
        <mesh rotation-z={Math.PI / 2} material={steel} castShadow><cylinderGeometry args={[R - 0.02, R - 0.1, 0.7, 96]} /></mesh>
        <mesh position={[0.36, 0, 0]} rotation-y={Math.PI / 2} material={dark}><circleGeometry args={[R - 0.25, 96]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <group key={i} rotation-x={(i / 8) * TAU}>
            <mesh position={[0.5, (R - 0.3) / 2 + 0.4, 0]} material={steel} castShadow><BevelGeometry args={[0.45, R - 0.9, 0.9]} /></mesh>
            {[1.4, 2.4, 3.4, 4.4, 5.4, 6.25].map((r, j) => (
              <mesh key={r} position={[0.78, r, (j % 2 ? 0.25 : -0.25)]} rotation-z={Math.PI / 2} material={cutter} castShadow><cylinderGeometry args={[0.22, 0.22, 0.12, 18]} /></mesh>
            ))}
          </group>
        ))}
        {/* face plates in the gaps, with slot openings for the muck */}
        {Array.from({ length: 8 }, (_, i) => (
          <group key={`p${i}`} rotation-x={((i + 0.5) / 8) * TAU}>
            <mesh position={[0.42, 3.4, 0]} material={std("#7a8086", 0.5, 0.6)}><BevelGeometry args={[0.18, 5.2, 1.7]} /></mesh>
            <mesh position={[0.52, 4.7, 0]} material={std("#151617", 0.9)}><boxGeometry args={[0.04, 1.6, 0.5]} /></mesh>
            {[2.0, 3.1].map((r) => <mesh key={r} position={[0.6, r, 0.5]} rotation-z={Math.PI / 2} material={cutter}><cylinderGeometry args={[0.18, 0.18, 0.1, 14]} /></mesh>)}
          </group>
        ))}
        <mesh position={[0.95, 0, 0]} rotation-z={-Math.PI / 2} material={steel} castShadow><coneGeometry args={[1.0, 1.0, 24]} /></mesh>
        <mesh position={[0.6, 0, 0]} rotation-z={Math.PI / 2} material={std("#e3b22a", 0.5, 0.3)}><cylinderGeometry args={[1.2, 1.2, 0.4, 32]} /></mesh>
      </group>
      {/* the rock face it cuts, a little proud of the cutterhead, scarred in rings */}
    </group>
  );
};

/** the back-up gear behind the shield, only behind the cut plane: two gantry frames, a conveyor, hoses */
export const Backup: React.FC = () => {
  const x1 = TN.head - TN.shield - 1;
  const fy = TN.floor;
  const fr = std("#d39a1a", 0.6, 0.3);
  return (
    <group>
      {Array.from({ length: 2 }, (_, i) => {
        const x = x1 - 3 - i * 9;
        return (
          <group key={i}>
            {[-4.1, 1.6].map((z) => <mesh key={z} position={[x, fy + 3.4, z]} material={fr} castShadow><BevelGeometry args={[0.4, 6.8, 0.4]} /></mesh>)}
            <mesh position={[x, fy + 6.8, -1.25]} material={fr} castShadow><BevelGeometry args={[0.5, 0.5, 6.2]} /></mesh>
            <mesh position={[x - 4.5, fy + 6.95, -1.25]} material={fr}><BevelGeometry args={[9, 0.3, 0.3]} /></mesh>
            <mesh position={[x - 4.5, fy + 3.2, -4.1]} material={std("#4a5058", 0.6, 0.5)} castShadow><BevelGeometry args={[7, 1.4, 0.8]} /></mesh>
          </group>
        );
      })}
      {/* the conveyor along the top, carrying the cut muck back */}
      <mesh position={[x1 - 8, fy + 7.4, -1.25]} material={std("#2d2f31", 0.8)} castShadow><boxGeometry args={[16, 0.25, 1.1]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[x1 - 1.5 - i * 2.5, fy + 7.62, -1.25 + (random(`cv${i}`) - 0.5) * 0.4]} material={std("#5a5042", 1)} scale={[0.6, 0.25, 0.4]}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
    </group>
  );
};

// =========================================================================================================
// 2. Jaipur's Samrat Yantra (jantarmantar.org): a triangular gnomon about 27 m tall whose sloping edge points at the
//    celestial pole, so it rises at Jaipur's latitude (27°); a staircase runs up that edge to a small chhatri on top.
//    On each side a quarter circle (radius 15 m) lies in the plane of the equator, centred on the gnomon's edge: the
//    hour scales. North is -z, east +x, the ground y = 0. The sun is the real one for 22 December, 10 a.m. solar time.
// =========================================================================================================
const PHI = (27 * Math.PI) / 180;
export const SY = (() => {
  const H = 27, T = 3.4, R = 15, Wb = 4.6, zS = 26.5;
  const Lh = H / Math.tan(PHI);
  const A = new THREE.Vector3(0, Math.sin(PHI), -Math.cos(PHI));
  const D = new THREE.Vector3(0, -Math.cos(PHI), -Math.sin(PHI));
  const U = D.clone().negate();
  const cy = 3.2 + R * Math.cos(PHI);
  const cz = zS - cy / Math.tan(PHI);
  return { H, T, R, Wb, zS, zN: zS - Lh, A, D, U, cy, cz };
})();
/** the sun's direction at hour angle h (radians, minus before noon) and declination dec (radians) */
export function sunDir(h: number, dec: number): THREE.Vector3 {
  const E = new THREE.Vector3(1, 0, 0);
  return SY.U.clone().multiplyScalar(Math.cos(h)).add(E.multiplyScalar(-Math.sin(h))).multiplyScalar(Math.cos(dec)).add(SY.A.clone().multiplyScalar(Math.sin(dec))).normalize();
}
export const SY_SUN = sunDir((-30 * Math.PI) / 180, (-23.44 * Math.PI) / 180);
/** a point on a quadrant's scale: side -1 west (morning), +1 east; `a` from the outer top (0) to the bottom (pi/2);
 * `w` along the band (metres from its middle); `lift` off the surface toward the gnomon edge */
export function quadPoint(side: -1 | 1, a: number, w = 0, lift = 0): V3 {
  const C = new THREE.Vector3(side * SY.T / 2, SY.cy, SY.cz);
  const out = new THREE.Vector3(side, 0, 0);
  const r = SY.R - lift;
  const p = C.add(out.multiplyScalar(r * Math.cos(a))).add(SY.D.clone().multiplyScalar(r * Math.sin(a))).add(SY.A.clone().multiplyScalar(w));
  return [p.x, p.y, p.z];
}
/** on the gnomon's top edge at height y */
export function edgePoint(side: -1 | 0 | 1, y: number): V3 {
  return [side * SY.T / 2, y, SY.zS - y / Math.tan(PHI)];
}

function plasterTex(key: string, base: string) {
  return canvasTex(key, 1024, 1024, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
    speckle(g, `${key}1`, 1024, 1024, 120, ["#b89a6a", "#e8d3a6", "#c7a877", "#f0dcb2"], 60, 220, 0.18);
    speckle(g, `${key}2`, 1024, 1024, 6000, ["#a98d60", "#f2e2bf", "#b9996b"], 0.8, 2.4, 0.4);
    // rain streaks and a faint course line every ~1 m
    for (let i = 0; i < 50; i++) {
      const x = random(`${key}s${i}`) * 1024, y = random(`${key}t${i}`) * 1024;
      const grd = g.createLinearGradient(0, y, 0, y + 260); grd.addColorStop(0, "rgba(110,88,60,0.22)"); grd.addColorStop(1, "rgba(110,88,60,0)");
      g.fillStyle = grd; g.fillRect(x, y, 4 + random(`${key}w${i}`) * 14, 260);
    }
    g.globalAlpha = 0.12; g.fillStyle = "#6e5638";
    for (let y = 0; y < 1024; y += 128) g.fillRect(0, y, 1024, 2);
    g.globalAlpha = 1;
  });
}
const plaster = (repeat: [number, number] = [1, 1]) => mat(`sy-pl${repeat.join("x")}`, () => {
  const t = plasterTex("sy-plaster", "#d9bd88").clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, side: THREE.DoubleSide });
});

/** the marble hour scale: six hours over the quarter circle, half hours, quarters, five minutes and minutes,
 * ticks from both edges; u = 0 at the outer top (6 o'clock), u = 1 at the bottom (noon) */
function scaleTex() {
  return canvasTex("sy-scale", 8192, 512, (g) => {
    g.fillStyle = "#efeae0"; g.fillRect(0, 0, 8192, 512);
    speckle(g, "sym", 8192, 512, 900, ["#d9d2c4", "#ffffff", "#cfc7b8"], 6, 40, 0.25);
    g.strokeStyle = "rgba(150,140,125,0.35)"; g.lineWidth = 2;
    for (let i = 0; i < 40; i++) { g.beginPath(); let x = random(`syv${i}`) * 8192, y = random(`syw${i}`) * 512; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += 40 + random(`syk${i}${k}`) * 80; y += (random(`syq${i}${k}`) - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
    const ink = "#2f2a24";
    g.fillStyle = ink;
    g.fillRect(0, 18, 8192, 12); g.fillRect(0, 482, 8192, 12);
    const perMin = 8192 / 360;
    for (let m = 0; m <= 360; m++) {
      const x = m * perMin;
      const len = m % 60 === 0 ? 512 : m % 30 === 0 ? 230 : m % 15 === 0 ? 180 : m % 5 === 0 ? 140 : 90;
      const wdt = m % 60 === 0 ? 22 : m % 15 === 0 ? 12 : m % 5 === 0 ? 9 : 6;
      if (len >= 512) g.fillRect(x - wdt / 2, 0, wdt, 512);
      else { g.fillRect(x - wdt / 2, 28, wdt, len); g.fillRect(x - wdt / 2, 484 - len, wdt, len); }
      // the finest division between the minute ticks: short marks at the two edges
      if (m < 360) for (let k = 1; k < 3; k++) g.fillRect(x + (k * perMin) / 3 - 0.75, 28, 1.5, 34);
      if (m < 360) for (let k = 1; k < 3; k++) g.fillRect(x + (k * perMin) / 3 - 0.75, 450, 1.5, 34);
    }
    for (let hr = 0; hr <= 6; hr++) { g.beginPath(); g.arc(hr * 60 * perMin, 256, 22, 0, TAU); g.fill(); }
  });
}
function stepsTex() {
  return canvasTex("sy-steps", 1024, 256, (g) => {
    g.fillStyle = "#d4b884"; g.fillRect(0, 0, 1024, 256);
    speckle(g, "sys", 1024, 256, 1500, ["#b39565", "#ead3a5"], 0.8, 2.4, 0.4);
    for (let i = 0; i < 80; i++) {
      const x = (i / 80) * 1024;
      g.fillStyle = "rgba(90,66,40,0.55)"; g.fillRect(x, 0, 3, 256);
      g.fillStyle = "rgba(255,240,210,0.35)"; g.fillRect(x + 3, 0, 2, 256);
    }
  });
}

/** a strip on a quadrant's inside surface: a from a0 to a1, w from w0 to w1 */
function quadStrip(side: -1 | 1, w0: number, w1: number, lift: number, a0 = 0, a1 = Math.PI / 2, n = 240): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], nor: number[] = [], idx: number[] = [];
  const C = new THREE.Vector3(side * SY.T / 2, SY.cy, SY.cz);
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const dir = new THREE.Vector3(side * Math.cos(a), 0, 0).add(SY.D.clone().multiplyScalar(Math.sin(a)));
    for (let j = 0; j <= 1; j++) {
      const w = j ? w1 : w0;
      const p = C.clone().add(dir.clone().multiplyScalar(SY.R - lift)).add(SY.A.clone().multiplyScalar(w));
      pos.push(p.x, p.y, p.z); uv.push(a / (Math.PI / 2), j); nor.push(-dir.x, -dir.y, -dir.z);
    }
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/** one quadrant: its masonry body (an extruded quarter circle in the equator's plane), a parapet on the outer end,
 * the marble scale in the middle and steps on both sides of it */
const Quadrant: React.FC<{ side: -1 | 1; shade?: number }> = ({ side, shade }) => {
  const body = useMemo(() => {
    const R = SY.R, s = new THREE.Shape();
    s.moveTo(R, 0);
    for (let i = 1; i <= 96; i++) { const a = (i / 96) * (Math.PI / 2); s.lineTo(R * Math.cos(a), R * Math.sin(a)); }
    s.lineTo(0, R + 30); s.lineTo(R + 1.6, R + 30); s.lineTo(R + 1.6, -0.9); s.lineTo(R, -0.9); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: SY.Wb, bevelEnabled: false, curveSegments: 1 });
    const C = new THREE.Vector3(side * SY.T / 2, SY.cy, SY.cz).add(SY.A.clone().multiplyScalar(-SY.Wb / 2));
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(side, 0, 0), SY.D, SY.A).setPosition(C);
    g.applyMatrix4(m);
    g.computeVertexNormals();
    return g;
  }, [side]);
  const scaleGeo = useMemo(() => quadStrip(side, -0.75, 0.75, 0.02), [side]);
  // the gnomon's shadow on this scale: from the shadow's edge at `shade` down to the bottom (drawn, so the edge sits
  // exactly where the sun puts it)
  const shadeGeo = useMemo(() => (shade === undefined ? null : quadStrip(side, -SY.Wb / 2 - 0.05, SY.Wb / 2 + 0.05, 0.035, shade, Math.PI / 2, 120)), [side, shade]);
  const stepGeos = useMemo(() => [quadStrip(side, -SY.Wb / 2, -0.8, 0.01), quadStrip(side, 0.8, SY.Wb / 2, 0.01)], [side]);
  const scaleM = mat("sy-scaleM", () => new THREE.MeshStandardMaterial({ map: scaleTex(), roughness: 0.4, side: THREE.DoubleSide }));
  const stepM = mat("sy-stepM", () => { const t = stepsTex().clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide }); });
  return (
    <group>
      <mesh geometry={body} material={plaster([0.07, 0.07])} castShadow receiveShadow />
      <mesh geometry={scaleGeo} material={scaleM} receiveShadow />
      {stepGeos.map((g, i) => <mesh key={i} geometry={g} material={stepM} receiveShadow />)}
      {shadeGeo && <mesh geometry={shadeGeo}><meshBasicMaterial color="#1d1d33" transparent opacity={0.66} depthWrite={false} side={THREE.DoubleSide} /></mesh>}
    </group>
  );
};

/** the gnomon: the triangle wall, the staircase on its sloping edge between two parapets, the chhatri on top */
const Gnomon: React.FC = () => {
  const { H, T, zS, zN } = SY;
  const wall = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-zS, 0); s.lineTo(-zN, 0); s.lineTo(-zN, H); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false });
    g.rotateY(-Math.PI / 2); // local x (= -z of the world) → world z; local z (thickness) → world x
    g.scale(1, 1, -1);
    g.translate(T / 2, 0, 0);
    g.computeVertexNormals();
    return g;
  }, []);
  const N = 100, rise = H / N, run = rise / Math.tan(PHI);
  const hyp = H / Math.sin(PHI);
  const mid = new THREE.Vector3(0, H / 2, (zS + zN) / 2);
  const Nn = new THREE.Vector3(0, Math.cos(PHI), Math.sin(PHI));
  const stepM = std("#cfb27c", 0.9);
  const trim = std("#b98a55", 0.85);
  return (
    <group>
      <mesh geometry={wall} material={plaster([0.08, 0.08])} castShadow receiveShadow />
      {/* a darker plaster band along the bottom and up the edges */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * (T / 2 + 0.03), 0.6, (zS + zN) / 2 - 2]} material={trim}><boxGeometry args={[0.06, 1.2, zS - zN - 4]} /></mesh>)}
      {Array.from({ length: N }, (_, i) => (
        <mesh key={i} position={[0, i * rise + rise / 2 - 0.05, zS - (i + 0.5) * run]} material={stepM} castShadow receiveShadow>
          <boxGeometry args={[T - 0.7, rise + 0.1, run]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`p${s}`} position={[s * (T / 2 - 0.17), mid.y + Nn.y * 0.55, mid.z + Nn.z * 0.55]} rotation-x={PHI} material={plaster([0.3, 0.02])} castShadow receiveShadow>
          <boxGeometry args={[0.34, 1.1, hyp]} />
        </mesh>
      ))}
      {/* the top: a small platform and the chhatri (four pillars, cornice, dome, finial) */}
      <group position={[0, H, zN + 1.6]}>
        <mesh position={[0, -0.3, 0]} material={plaster([0.1, 0.1])} castShadow><BevelGeometry args={[T + 0.2, 0.6, 3.4]} /></mesh>
        {[-1, 1].map((a) => [-1, 1].map((b) => <mesh key={`${a}${b}`} position={[a * 1.25, 1.2, b * 1.25]} material={plaster([0.05, 0.1])} castShadow><BevelGeometry args={[0.32, 2.4, 0.32]} /></mesh>))}
        <mesh position={[0, 2.55, 0]} material={trim} castShadow><BevelGeometry args={[3.4, 0.3, 3.4]} /></mesh>
        <mesh position={[0, 2.7, 0]} material={plaster([0.1, 0.1])} castShadow><sphereGeometry args={[1.45, 24, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0, 4.35, 0]} material={trim}><coneGeometry args={[0.16, 0.6, 10]} /></mesh>
      </group>
    </group>
  );
};

/** paved courtyard, a few other instruments, trees, the outer wall and the Nahargarh ridge with its fort wall */
const Courtyard: React.FC = () => {
  const pave = mat("sy-pave", () => new THREE.MeshStandardMaterial({
    map: canvasTex("sy-pavet", 1024, 1024, (g) => {
      g.fillStyle = "#c6ae86"; g.fillRect(0, 0, 1024, 1024);
      speckle(g, "syp", 1024, 1024, 4000, ["#a99068", "#dcc7a2", "#b49c74"], 1, 3, 0.4);
      g.fillStyle = "rgba(90,70,48,0.45)";
      for (let i = 0; i <= 8; i++) { g.fillRect(i * 128, 0, 3, 1024); g.fillRect(0, i * 128, 1024, 3); }
      g.globalAlpha = 1;
    }, [60, 60]),
    roughness: 0.95,
  }));
  const grass = std("#7f8a4e", 1);
  const hill = std("#8c7a58", 1);
  const leaf = std("#4f6a34", 0.95);
  const leaf2 = std("#5e7a3c", 0.95);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} material={pave} receiveShadow><planeGeometry args={[480, 480]} /></mesh>
      {/* a small Rama-yantra-like ring of pillars and a low round instrument, to say "observatory" */}
      <group position={[-58, 0, -30]}>
        <mesh position={[0, 0.6, 0]} material={plaster([0.2, 0.05])} castShadow receiveShadow><cylinderGeometry args={[9, 9, 1.2, 40, 1, true]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[Math.cos((i / 12) * TAU) * 9, 3.2, Math.sin((i / 12) * TAU) * 9]} material={plaster([0.05, 0.1])} castShadow><BevelGeometry args={[1.1, 5.2, 1.1]} /></mesh>)}
      </group>
      <group position={[44, 0, -48]}>
        <mesh position={[0, 1.4, 0]} material={plaster([0.2, 0.05])} castShadow receiveShadow><cylinderGeometry args={[7, 7.4, 2.8, 40]} /></mesh>
        <mesh position={[0, 2.81, 0]} rotation-x={-Math.PI / 2} material={std("#efe9dc", 0.5)}><circleGeometry args={[6.6, 40]} /></mesh>
      </group>
      {/* lawns and trees round the court */}
      {[[-70, 30], [70, 26], [-40, 70], [52, 72]].map(([x, z], i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[x!, 0.02, z!]} material={grass}><planeGeometry args={[34, 24]} /></mesh>)}
      {Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * TAU + random(`syt${i}`) * 0.2, r = 95 + random(`syr${i}`) * 40;
        const x = Math.cos(a) * r, z = Math.sin(a) * r - 20, s = 4 + random(`sys${i}`) * 3;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, s * 0.7, 0]} material={std("#5b4532", 0.9)}><cylinderGeometry args={[0.3, 0.45, s * 1.4, 8]} /></mesh>
            <mesh position={[0, s * 1.6, 0]} scale={[s, s * 0.8, s]} material={i % 2 ? leaf : leaf2} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>
          </group>
        );
      })}
      {/* the observatory's outer wall, and the city's roofs behind it */}
      <mesh position={[0, 2.5, -150]} material={plaster([2, 0.1])}><BevelGeometry args={[340, 5, 1.4]} /></mesh>
      {Array.from({ length: 40 }, (_, i) => {
        const w = 8 + random(`syb${i}`) * 10, h = 6 + random(`syh${i}`) * 9;
        return <mesh key={i} position={[-170 + i * 8.6 + random(`syx${i}`) * 4, h / 2, -165 - random(`syz${i}`) * 30]} material={std(["#d9a06a", "#e3b583", "#cf8f5f", "#e8c8a0"][i % 4]!, 0.95)}><BevelGeometry args={[w, h, 8]} /></mesh>;
      })}
      {/* the Nahargarh ridge to the north-west, its fort wall along the crest */}
      <Ridge />
    </group>
  );
};

/** a long hill ridge (a displaced strip) with a crenellated wall along its crest */
const Ridge: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(700, 120, 140, 12);
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), v = p.getY(i) / 60; // -1 front .. 1 back
      const crest = 38 + 9 * Math.sin(x * 0.011 + 1) + 5 * Math.sin(x * 0.037) + 2 * Math.sin(x * 0.13);
      const prof = Math.max(0, 1 - Math.abs(v - 0.1) * 1.1);
      p.setXYZ(i, x, crest * Math.pow(prof, 0.8) - 2, -300 - p.getY(i));
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const crestY = (x: number) => 38 + 9 * Math.sin(x * 0.011 + 1) + 5 * Math.sin(x * 0.037) + 2 * Math.sin(x * 0.13) - 2;
  return (
    <group>
      <mesh geometry={geo} material={std("#8f8062", 1)} />
      {Array.from({ length: 46 }, (_, i) => { const x = -300 + i * 9; return <mesh key={i} position={[x, crestY(x) * 0.93, -306]} material={std("#c9a06e", 0.9)}><BevelGeometry args={[8.6, 3, 1.6]} /></mesh>; })}
    </group>
  );
};

/** the whole instrument in its court; `people` adds visitors for size */
export const SamratYantra: React.FC<{ people?: React.ReactNode; shade?: number }> = ({ people, shade }) => (
  <group>
    <Courtyard />
    <Gnomon />
    <Quadrant side={-1} shade={shade} />
    <Quadrant side={1} />
    {people}
  </group>
);

// =========================================================================================================
// 3. The Chenab rail bridge (PIB: the deck 359 m above the river bed) and the Eiffel Tower (330 m), in real metres;
//    draw the group at scale 0.1. The bridge runs along x at z = 0, the river flows along z, the gorge is cut open at
//    z = CH.cut so its section shows in front. The arch is a steel truss in two ribs that spread apart toward their
//    feet; steel trestles stand on it up to the deck, concrete piers carry the approaches.
// =========================================================================================================
export const CH = { deck: 359, span: 467, spring: 120, crownTop: 352, crownDepth: 11, footDepth: 17, cut: 60, eiffel: 330 };
const GORGE: [number, number][] = [[0, 0], [48, 0], [70, 8], [120, 34], [180, 72], [233.5, 118], [290, 190], [350, 290], [410, 345], [470, 362], [900, 380]];
export function gorgeY(x: number): number {
  const a = Math.abs(x);
  for (let i = 1; i < GORGE.length; i++) {
    const [x0, y0] = GORGE[i - 1]!, [x1, y1] = GORGE[i]!;
    if (a <= x1) return y0 + ((a - x0) / (x1 - x0)) * (y1 - y0);
  }
  return GORGE[GORGE.length - 1]![1];
}
const archTop = (x: number) => { const u = x / (CH.span / 2); return CH.spring + (CH.crownTop - CH.spring) * (1 - u * u); };
const archDepth = (x: number) => { const u = Math.abs(x) / (CH.span / 2); return CH.crownDepth + (CH.footDepth - CH.crownDepth) * u * u; };
const ribZ = (x: number) => { const u = Math.abs(x) / (CH.span / 2); return 7 + 13 * u * u; };

type Bar = { a: V3; b: V3; w: number };
const UNIT = new THREE.BoxGeometry(1, 1, 1);
const XA = new THREE.Vector3(1, 0, 0);
function barMatrix(m: Bar): THREE.Matrix4 {
  const a = new THREE.Vector3(...m.a), b = new THREE.Vector3(...m.b);
  const d = b.clone().sub(a); const len = Math.max(0.01, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(XA, d.normalize());
  return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(len + m.w * 0.4, m.w, m.w));
}
export const Bars: React.FC<{ list: Bar[]; material: THREE.Material; shadow?: boolean }> = ({ list, material, shadow = true }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(UNIT, material, list.length);
    list.forEach((b, i) => m.setMatrixAt(i, barMatrix(b)));
    m.instanceMatrix.needsUpdate = true;
    m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false;
    return m;
  }, [list, material, shadow]);
  return <primitive object={mesh} />;
};

const ARCH_BARS: Bar[] = (() => {
  const out: Bar[] = [];
  const n = 36, x0 = -CH.span / 2, dx = CH.span / n;
  const P = (x: number, top: boolean, s: number): V3 => [x, top ? archTop(x) : archTop(x) - archDepth(x), s * ribZ(x)];
  for (const s of [-1, 1]) for (const zo of [-2.2, 2.2]) {
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * dx;
      const t = P(x, true, s), b = P(x, false, s);
      t[2] += zo; b[2] += zo;
      out.push({ a: t, b, w: 1.6 });
      if (i < n) {
        const x1 = x + dx, t1 = P(x1, true, s), b1 = P(x1, false, s);
        t1[2] += zo; b1[2] += zo;
        out.push({ a: t, b: t1, w: 3.2 }, { a: b, b: b1, w: 3.2 });
        out.push(i % 2 ? { a: t, b: b1, w: 1.3 } : { a: b, b: t1, w: 1.3 });
      }
    }
  }
  // bracing between the ribs, every other panel
  for (let i = 0; i <= n; i += 2) {
    const x = x0 + i * dx;
    for (const top of [true, false]) out.push({ a: P(x, top, -1), b: P(x, top, 1), w: 1.4 });
    if (i + 2 <= n) out.push({ a: P(x, true, -1), b: P(x + 2 * dx, true, 1), w: 0.9 }, { a: P(x, true, 1), b: P(x + 2 * dx, true, -1), w: 0.9 });
  }
  // the steel trestles from the arch up to the deck
  for (let i = 1; i < n; i += 2) {
    const x = x0 + i * dx, y0 = archTop(x), h = CH.deck - 4 - y0;
    if (h < 3) continue;
    for (const s of [-1, 1]) out.push({ a: [x, y0, s * 5.5], b: [x, CH.deck - 4, s * 5.5], w: 2.6 });
    for (let k = 0; k < Math.floor(h / 14); k++) {
      const ya = y0 + k * 14, yb = Math.min(CH.deck - 4, ya + 14);
      out.push({ a: [x, ya, -5.5], b: [x, yb, 5.5], w: 0.8 }, { a: [x, yb, -5.5], b: [x, yb, 5.5], w: 1.0 });
    }
  }
  return out;
})();

/** the gorge cut open at z = CH.cut, the river, the arch, the deck with its parapets, the approach piers */
export const ChenabBridge: React.FC<{ train?: boolean }> = ({ train = true }) => {
  const rock = mat("ch-rock", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
  const terrain = useMemo(() => {
    const nx = 220, nz = 60, X = 1800, Z = 1500;
    const g = new THREE.PlaneGeometry(X, Z, nx, nz);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, CH.cut - Z / 2);
    const p = g.attributes.position!;
    const col: number[] = [];
    const cRock = new THREE.Color("#8a7764"), cScrub = new THREE.Color("#5f6b3c"), cPine = new THREE.Color("#3f5233"), cSand = new THREE.Color("#b9a98a");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const a = Math.abs(x);
      const bump = a > 50 ? Math.sin(x * 0.045 + z * 0.02) * 8 + Math.sin(x * 0.13 - z * 0.09) * 3 + Math.sin(z * 0.011) * 18 * Math.min(1, (a - 50) / 200) : 0;
      const y = gorgeY(x + Math.sin(z * 0.004) * 30) + bump;
      p.setY(i, y);
      const n = random(`chc${i}`);
      const c = a < 50 ? cSand.clone() : (n > 0.55 ? cScrub.clone() : n > 0.25 ? cRock.clone() : cPine.clone());
      c.offsetHSL(0, 0, (random(`chl${i}`) - 0.5) * 0.08);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const face = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-900, -600);
    s.lineTo(900, -600);
    for (let i = 0; i <= 180; i++) { const x = 900 - (i / 180) * 1800; s.lineTo(x, gorgeY(x + Math.sin(CH.cut * 0.004) * 30) + (Math.abs(x) > 50 ? Math.sin(x * 0.045 + CH.cut * 0.02) * 8 + Math.sin(x * 0.13 - CH.cut * 0.09) * 3 + Math.sin(CH.cut * 0.011) * 18 * Math.min(1, (Math.abs(x) - 50) / 200) : 0)); }
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  const faceM = mat("ch-face", () => new THREE.MeshStandardMaterial({ map: (() => { const t = earthTex("ch-facet", "#7d6a57", ["#5c4c3e", "#9a8670", "#6d5b4a", "#a89379"], "#4a3c30", 9, 30); t.repeat.set(1 / 120, 1 / 120); return t; })(), roughness: 1 }));
  const steel = mat("ch-steel", () => new THREE.MeshStandardMaterial({ color: "#b9b6ad", roughness: 0.5, metalness: 0.4 }));
  const deckM = std("#8f9192", 0.6, 0.4);
  const pierM = std("#cfc8ba", 0.9);
  const piers = [-640, -580, -520, -460, -400, -340, -282, 282, 340, 400, 460, 520];
  return (
    <group>
      <mesh geometry={terrain} material={rock} receiveShadow />
      <mesh geometry={face} position={[0, 0, CH.cut]} material={faceM} receiveShadow />
      <mesh position={[0, 0.02, CH.cut + 0.05]}><planeGeometry args={[96, 1.6]} /><meshBasicMaterial color="#c9e6e2" toneMapped={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 1.2, CH.cut - 750]} material={std("#3f8f8a", 0.25, 0.1)}><planeGeometry args={[100, 1500]} /></mesh>
      <mesh position={[0, -3, CH.cut + 0.03]} material={std("#2f6f6c", 0.4)}><planeGeometry args={[96, 8]} /></mesh>
      <Bars list={ARCH_BARS} material={steel} />
      {/* the arch's feet on their concrete bases */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * (CH.span / 2 + 6), CH.spring - 12, 0]} material={pierM} castShadow receiveShadow><BevelGeometry args={[26, 30, 56]} /></mesh>)}
      {/* the deck: a steel box with parapets and the track */}
      <mesh position={[0, CH.deck - 2.2, 0]} material={deckM} castShadow receiveShadow><BevelGeometry args={[1400, 4.4, 14]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, CH.deck + 0.8, s * 6.8]} material={std("#d8d4ca", 0.7)}><boxGeometry args={[1400, 1.6, 0.4]} /></mesh>)}
      {piers.map((x) => {
        const y0 = gorgeY(x) - 6, h = CH.deck - 4.4 - y0;
        return h > 2 ? <mesh key={x} position={[x, y0 + h / 2, 0]} material={pierM} castShadow receiveShadow><BevelGeometry args={[9, h, 16]} /></mesh> : null;
      })}
      {train && <Train x={-160} />}
    </group>
  );
};

/** a passenger train on the deck: a white-and-blue electric set, in metres */
const Train: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, CH.deck, 0]}>
    {Array.from({ length: 10 }, (_, i) => (
      <group key={i} position={[i * 23.5, 0, 0]}>
        <mesh position={[0, 2.4, 0]} castShadow material={std("#f1efe8", 0.4, 0.2)}><BevelGeometry args={[23, 4.2, 3.3]} /></mesh>
        <mesh position={[0, 1.2, 0]} material={std("#1f4f9c", 0.5)}><boxGeometry args={[23.05, 0.6, 3.35]} /></mesh>
        <mesh position={[0, 3.0, 0]} material={std("#26323a", 0.2, 0.5)}><boxGeometry args={[21, 0.9, 3.36]} /></mesh>
      </group>
    ))}
  </group>
);

/** the Eiffel Tower: a curved square lattice (four legs, the arch between them, the three levels, the top and the
 * antenna to 330 m), in metres, standing at `at` */
const EIFFEL: [number, number][] = [[0, 62.5], [20, 52], [40, 42], [57.6, 35], [80, 28], [115.7, 20], [150, 14.5], [190, 10], [230, 7.2], [262, 5.4], [276, 4.6], [282, 3.6]];
function eiffelTex() {
  return canvasTex("ch-eiffel", 1024, 4096, (g) => {
    g.clearRect(0, 0, 1024, 4096);
    g.strokeStyle = "#ffffff"; g.fillStyle = "#ffffff";
    const vy = (y: number) => 4096 - (y / 282) * 4096;
    // the legs: solid strips at the edges, wide at the bottom, narrowing up
    for (const side of [0, 1]) {
      g.beginPath();
      const w0 = 230, w1 = 120;
      const xo = (w: number) => (side ? 1024 - w : 0);
      g.moveTo(xo(0) + (side ? 0 : 0), vy(0));
      for (let y = 0; y <= 282; y += 4) { const w = w0 + (w1 - w0) * Math.min(1, y / 120); g.lineTo(side ? 1024 - w : w, vy(y)); }
      g.lineTo(side ? 1024 : 0, vy(282)); g.lineTo(side ? 1024 : 0, vy(0)); g.closePath(); g.fill();
    }
    // lattice inside the legs: cut a pattern of holes so they read as iron lace
    g.globalCompositeOperation = "destination-out";
    for (let y = 2; y < 282; y += 5) for (const side of [0, 1]) {
      const w = 230 + (120 - 230) * Math.min(1, y / 120);
      for (let k = 0; k < 4; k++) {
        const x = side ? 1024 - w + 16 + k * (w - 32) / 4 : 16 + k * (w - 32) / 4;
        g.beginPath(); g.moveTo(x, vy(y)); g.lineTo(x + (w - 32) / 8, vy(y + 2.3)); g.lineTo(x + (w - 32) / 4 - 6, vy(y)); g.closePath(); g.fill();
      }
    }
    g.globalCompositeOperation = "source-over";
    // the big arch between the legs under the first level
    g.lineWidth = 26;
    g.beginPath(); g.ellipse(512, vy(0), 300, vy(0) - vy(50), 0, Math.PI, TAU); g.stroke();
    // above the first level: X-lattice panels between the legs
    g.lineWidth = 14;
    for (let y = 57.6; y < 282; y += 9) {
      g.beginPath(); g.moveTo(130, vy(y)); g.lineTo(894, vy(y + 9)); g.moveTo(894, vy(y)); g.lineTo(130, vy(y + 9)); g.stroke();
      g.fillRect(100, vy(y) - 5, 824, 10);
    }
    // the levels' girders
    for (const [y, h] of [[57.6, 7], [115.7, 5], [276, 6]] as const) g.fillRect(0, vy(y + h), 1024, vy(y) - vy(y + h));
  }, undefined, false);
}
export const Eiffel: React.FC<{ at: V3 }> = ({ at }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let y = 0; y <= 282; y += 3) {
      let r = 0;
      for (let i = 1; i < EIFFEL.length; i++) { const [y0, w0] = EIFFEL[i - 1]!, [y1, w1] = EIFFEL[i]!; if (y <= y1) { r = w0 + ((y - y0) / (y1 - y0)) * (w1 - w0); break; } }
      pts.push(new THREE.Vector2(r * Math.SQRT2, y));
    }
    const g = new THREE.LatheGeometry(pts, 4, Math.PI / 4);
    const uv = g.attributes.uv!;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i));
    return g;
  }, []);
  const m = mat("ch-eiffelM", () => {
    const t = eiffelTex(); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
    return new THREE.MeshStandardMaterial({ color: "#7a5f45", alphaMap: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.3 });
  });
  const solid = std("#6e5640", 0.6, 0.3);
  return (
    <group position={at}>
      <mesh geometry={geo} material={m} />
      {[[57.6, 70], [115.7, 41], [276, 9.6]].map(([y, w]) => (
        <mesh key={y} position={[0, y! + 3, 0]} material={solid} castShadow><BevelGeometry args={[w!, 6, w!]} /></mesh>
      ))}
      <mesh position={[0, 286, 0]} material={solid}><BevelGeometry args={[6.6, 8, 6.6]} /></mesh>
      <mesh position={[0, 307, 0]} material={solid}><cylinderGeometry args={[0.9, 1.6, 34, 8]} /></mesh>
      <mesh position={[0, 327, 0]} material={solid}><cylinderGeometry args={[0.35, 0.7, 6, 8]} /></mesh>
    </group>
  );
};

/** the Pir Panjal behind: a long snowy range (a displaced strip coloured by height), in metres */
export const Peaks: React.FC<{ z?: number }> = ({ z = -2300 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(6400, 900, 320, 60);
    const p = g.attributes.position!;
    const col: number[] = [];
    const rock = new THREE.Color("#6f7682"), snow = new THREE.Color("#f2f5f8"), low = new THREE.Color("#5d6a55");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), v = p.getY(i) / 450;
      const crest = 430 + 100 * Math.sin(x * 0.0021 + 1.3) + 70 * Math.sin(x * 0.0063 + 0.4) + 45 * Math.abs(Math.sin(x * 0.019)) + 20 * Math.sin(x * 0.051);
      const prof = Math.max(0, 1 - Math.abs(v) * 1.0);
      const y = crest * Math.pow(prof, 0.9) + (random(`pkn${i}`) - 0.5) * 14;
      p.setXYZ(i, x, y, z - p.getY(i));
      const c = y > 360 + 40 * Math.sin(x * 0.01) ? snow.clone() : y > 250 ? rock.clone() : low.clone();
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, [z]);
  return <mesh geometry={geo} material={mat("ch-peaks", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }))} />;
};

// =========================================================================================================
// 4. Howrah Bridge: a riveted joint of its truss, in metres: built-up box members (two channels joined by lacing
//    bars), a gusset plate where a post, a chord and a diagonal meet, every piece held by rows of domed rivet heads.
//    The joint faces +z; y up.
// =========================================================================================================
const HSTEEL = "#a3abae";
function rivetRows(pts: V3[], material: THREE.Material, r = 0.028) {
  const geo = new THREE.SphereGeometry(r, 10, 6, 0, TAU, 0, Math.PI / 2);
  geo.rotateX(Math.PI / 2);
  const m = new THREE.InstancedMesh(geo, material, pts.length);
  pts.forEach((p, i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)));
  m.instanceMatrix.needsUpdate = true; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  return m;
}
/** a member along x from 0 to len, `w` wide (y) and `d` deep (z); its front face carries lacing bars and rivet rows */
const Member: React.FC<{ len: number; w: number; d: number; at: V3; rot?: number; paint: THREE.Material; rivet: THREE.Material }> = ({ len, w, d, at, rot = 0, paint, rivet }) => {
  const rivets = useMemo(() => {
    const pts: V3[] = [];
    for (let x = 0.06; x < len; x += 0.1) for (const y of [w / 2 - 0.06, w / 2 - 0.14, -w / 2 + 0.06, -w / 2 + 0.14]) pts.push([x, y, d / 2 + 0.012]);
    return rivetRows(pts, rivet, 0.024);
  }, [len, w, d, rivet]);
  const bars: Bar[] = useMemo(() => {
    const out: Bar[] = [];
    const step = w * 0.9;
    for (let x = 0.1; x + step < len; x += step) out.push({ a: [x, -w / 2 + 0.2, d / 2 + 0.03], b: [x + step, w / 2 - 0.2, d / 2 + 0.03], w: 0.09 });
    for (let x = 0.1 + step / 2; x + step < len; x += step) out.push({ a: [x, w / 2 - 0.2, d / 2 + 0.035], b: [x + step, -w / 2 + 0.2, d / 2 + 0.035], w: 0.09 });
    return out;
  }, [len, w, d]);
  return (
    <group position={at} rotation-z={rot}>
      {/* the two flanges (channels) top and bottom, the open middle behind the lacing */}
      {[1, -1].map((s) => <mesh key={s} position={[len / 2, s * (w / 2 - 0.14), 0]} material={paint} castShadow receiveShadow><BevelGeometry args={[len, 0.28, d]} radius={0.02} /></mesh>)}
      <mesh position={[len / 2, 0, -d / 2 + 0.04]} material={std("#4f5658", 0.6, 0.4)}><boxGeometry args={[len, w - 0.5, 0.06]} /></mesh>
      <group position={[0, 0, 0]}><Bars list={bars} material={paint} /></group>
      <primitive object={rivets} />
    </group>
  );
};
/** the joint: a post up, a chord across, a diagonal, the gusset plate over them and its grid of rivets */
export const RivetJoint: React.FC = () => {
  const paint = mat("hj-paint", () => new THREE.MeshStandardMaterial({
    map: canvasTex("hj-paintt", 1024, 1024, (g) => {
      g.fillStyle = "#b3babc"; g.fillRect(0, 0, 1024, 1024);
      speckle(g, "hjp", 1024, 1024, 80, ["rgba(0,0,0,0.5)", "rgba(255,255,255,0.5)"], 60, 220, 0.07);
      speckle(g, "hjq", 1024, 1024, 8000, ["rgba(0,0,0,0.6)", "rgba(255,255,255,0.6)"], 0.6, 1.6, 0.12);
      for (let i = 0; i < 30; i++) { const x = random(`hjr${i}`) * 1024, y = random(`hjs${i}`) * 1024; const grd = g.createLinearGradient(0, y, 0, y + 200); grd.addColorStop(0, "rgba(120,80,50,0.3)"); grd.addColorStop(1, "rgba(120,80,50,0)"); g.fillStyle = grd; g.fillRect(x, y, 3, 200); }
    }, [2, 2]),
    color: HSTEEL, roughness: 0.5, metalness: 0.45,
  }));
  const rivet = mat("hj-rivet", () => new THREE.MeshStandardMaterial({ color: "#b7bec0", roughness: 0.4, metalness: 0.5 }));
  const plateRivets = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i < 26; i++) for (let j = 0; j < 22; j++) {
      const x = -1.25 + i * 0.1, y = -1.05 + j * 0.1;
      // leave the plate's cut corner bare
      if (x > 0.6 && y > 0.5 && x - 0.6 + (y - 0.5) > 0.5) continue;
      if ((i % 2) + (j % 2) === 1 && Math.abs(x) < 0.3 && Math.abs(y) < 0.3) continue;
      pts.push([x, y, 0.395]);
    }
    return rivetRows(pts, rivet, 0.03);
  }, [rivet]);
  const plateGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.35, -1.15); s.lineTo(1.35, -1.15); s.lineTo(1.35, 0.4); s.lineTo(0.5, 1.15); s.lineTo(-1.35, 1.15); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 });
  }, []);
  return (
    <group>
      <Member len={9} w={1.1} d={0.55} at={[0, -4.5, 0]} rot={Math.PI / 2} paint={paint} rivet={rivet} />
      <Member len={12} w={1.25} d={0.6} at={[-6, -0.75, 0.02]} paint={paint} rivet={rivet} />
      <Member len={8} w={0.85} d={0.5} at={[0.2, 0.1, 0.04]} rot={Math.PI / 4} paint={paint} rivet={rivet} />
      <mesh geometry={plateGeo} position={[0, 0, 0.345]} material={paint} castShadow receiveShadow />
      <primitive object={plateRivets} />
    </group>
  );
};

/** a Hooghly country boat in the Howrah kit's 2 m units: a dark wooden hull, a hooped roof, a boatman with an oar */
export const CountryBoat: React.FC<{ at: V3; yaw?: number; s?: number }> = ({ at, yaw = 0, s = 1 }) => (
  <group position={at} rotation-y={yaw} scale={s * 0.5}>
    <FishingBoat at={[0, 0, 0]} hull="#4a3322" band="#6b4a2c" flag="#4a3322" />
  </group>
);

/** the quiz and its answer share the question and the choices, word for word */
export const QUESTION: [string, string, string] = ["हावड़ा ब्रिज में कितने", "नट-बोल्ट", "लगे हैं?"];
export const HOWRAH_SOURCE = "स्रोत: Incredible India (पर्यटन मंत्रालय)";
export const OPTIONS = ["शून्य", "1 लाख", "10 लाख"];


// =========================================================================================================
// 5. The bullet-train tunnel under Thane creek cut ACROSS: the section plane is z = 0 and the one round tube runs
//    away from the viewer along -z. TX holds its sizes (metres): the creek water and mud are not to scale, the tube,
//    the bore (the 13.6 m cutterhead's), the tracks and the trains are.
// =========================================================================================================
export const TX = { bed: -2.5, mud: -5.8, low: -80, axis: -14, Ri: 6.05, Ro: 6.55, Rb: 6.8, floor: -14 - 4.1, track: 2.15, len: 320, W: 400 };

/** the creek's cut face across the tunnel: water, mud, rock with the round bore cut out, the surface running back */
export const CreekSection: React.FC = () => {
  const W = TX.W;
  const mudM = mat("tx-mud", () => new THREE.MeshStandardMaterial({ map: (() => { const t = earthTex("tx-mudt", "#6b6253", ["#4f473b", "#8a806c", "#5d5446", "#7a7060"], "#3f382e", 6); t.repeat.set(1 / 14, 1 / 14); return t; })(), roughness: 1 }));
  const rockM = mat("tx-rock", () => new THREE.MeshStandardMaterial({ map: (() => { const t = earthTex("tx-rockt", "#4d4a47", ["#2f2e2d", "#5d5a56", "#3a3836", "#6a6660"], "#262524", 4, 26); t.repeat.set(1 / 22, 1 / 22); return t; })(), roughness: 0.95 }));
  const waterM = mat("tx-water", () => new THREE.MeshStandardMaterial({
    map: canvasTex("tx-watt", 512, 512, (g) => {
      const grd = g.createLinearGradient(0, 0, 0, 512); grd.addColorStop(0, "#6a8c8c"); grd.addColorStop(1, "#38545a");
      g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 220; i++) { g.globalAlpha = 0.18 + random(`xw${i}`) * 0.25; g.fillStyle = random(`xwc${i}`) > 0.5 ? "#8fadab" : "#2d4247"; g.fillRect(random(`xwx${i}`) * 512, random(`xwy${i}`) * 512, 30 + random(`xwl${i}`) * 80, 2 + random(`xwh${i}`) * 4); }
      g.globalAlpha = 1;
    }, [1 / 20, 1 / 2.5]),
    roughness: 0.25, transparent: true, opacity: 0.94, depthWrite: false,
  }));
  const surfM = mat("tx-surf", () => new THREE.MeshStandardMaterial({
    map: canvasTex("tx-surft", 1024, 1024, (g) => {
      g.fillStyle = "#7a8f88"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 2600; i++) { g.globalAlpha = 0.1 + random(`xs${i}`) * 0.3; g.fillStyle = random(`xsc${i}`) > 0.55 ? "#f0d6ae" : random(`xsd${i}`) > 0.5 ? "#4c635f" : "#93a59b"; g.fillRect(random(`xsx${i}`) * 1024, random(`xsy${i}`) * 1024, 10 + random(`xsl${i}`) * 50, 2); }
      g.globalAlpha = 1;
    }, [14, 14]),
    color: "#d6c2a4", roughness: 0.12, metalness: 0.35,
  }));
  const water = useMemo(() => rectShape(-W, TX.bed, W, 0), []);
  const mud = useMemo(() => rectShape(-W, TX.mud, W, TX.bed), []);
  const rock = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-W, TX.low); s.lineTo(W, TX.low); s.lineTo(W, TX.mud); s.lineTo(-W, TX.mud); s.closePath();
    const h = new THREE.Path(); h.absarc(0, TX.axis, TX.Rb, 0, TAU, true); s.holes.push(h);
    return new THREE.ShapeGeometry(s, 96);
  }, []);
  return (
    <group>
      <mesh geometry={water} position={[0, 0, 0.02]} material={waterM} />
      <mesh geometry={mud} material={mudM} receiveShadow />
      <mesh geometry={rock} material={rockM} receiveShadow />
      {[TX.bed, TX.mud].map((y) => <mesh key={y} position={[0, y, 0.03]}><planeGeometry args={[2 * W, 0.18]} /><meshBasicMaterial color="#231d16" transparent opacity={0.45} /></mesh>)}
      <mesh rotation-x={-Math.PI / 2} position={[0, TX.bed, -300]} material={mudM}><planeGeometry args={[2 * W, 600]} /></mesh>
      <mesh position={[0, -0.12, 0.04]}><planeGeometry args={[2 * W, 0.24]} /><meshBasicMaterial color="#f1dfbf" transparent opacity={0.85} toneMapped={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -300]} material={surfM} receiveShadow><planeGeometry args={[2 * W, 600]} /></mesh>
    </group>
  );
};

function ringGeo(r0: number, r1: number) { return new THREE.RingGeometry(r0, r1, 128, 1); }
/** the tube: segment lining (inside face, cut face with red edges, grout ring to the bore), the invert, two slab
 * tracks, walkways with cable troughs on both sides, lamps receding */
export const TubeSection: React.FC = () => {
  const L = TX.len;
  const lining = useMemo(() => {
    const t = liningTex().clone(); t.needsUpdate = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, L / 4);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.BackSide });
  }, [L]);
  const fy = TX.floor, ay = TX.axis;
  const fw = Math.sqrt(TX.Ri ** 2 - (ay - fy) ** 2);
  const lampZ: number[] = [];
  for (let z = -6; z > -L; z -= 9) lampZ.push(z);
  return (
    <group>
      <mesh position={[0, ay, -L / 2]} rotation-x={Math.PI / 2} material={lining} receiveShadow><cylinderGeometry args={[TX.Ri, TX.Ri, L, 128, 1, true]} /></mesh>
      <mesh geometry={useMemo(() => ringGeo(TX.Ri, TX.Ro), [])} position={[0, ay, 0.01]} material={std("#ddd6c8", 0.9)} />
      <mesh geometry={useMemo(() => ringGeo(TX.Ro, TX.Rb), [])} position={[0, ay, 0.01]} material={std("#34322f", 1)} />
      {[TX.Ri, TX.Ro].map((r) => <mesh key={r} geometry={ringGeo(r - 0.06, r + 0.06)} position={[0, ay, 0.02]}><meshBasicMaterial color="#c2462e" /></mesh>)}
      {/* the invert fill, its cut face, the walkways */}
      <mesh geometry={useMemo(() => {
        const sh = new THREE.Shape(), a0 = Math.asin((fy - ay) / TX.Ri);
        sh.moveTo(-fw, fy); sh.lineTo(fw, fy);
        for (let i = 0; i <= 48; i++) { const a = a0 - (i / 48) * (Math.PI + 2 * a0); sh.lineTo(TX.Ri * Math.cos(a), ay + TX.Ri * Math.sin(a)); }
        sh.closePath();
        const g = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false });
        g.translate(0, 0, -L);
        return g;
      }, [fy, ay, fw, L])} material={std("#a29d93", 0.95)} receiveShadow />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (fw - 0.75), fy + 0.55, -L / 2]} material={std("#b4afa4", 0.9)} castShadow receiveShadow><BevelGeometry args={[1.5, 1.1, L]} /></mesh>
          <mesh position={[s * (fw - 0.75), fy + 1.12, -L / 2]} material={std("#d9d2c2", 0.8)}><boxGeometry args={[1.5, 0.05, L]} /></mesh>
          {lampZ.map((z) => <mesh key={z} position={[s * (TX.Ri - 0.15) * Math.cos(0.5), ay + (TX.Ri - 0.15) * Math.sin(0.5), z]} material={glow("#ffe7b8")}><BevelGeometry args={[0.18, 0.18, 1.6]} /></mesh>)}
          <mesh position={[s * (TX.Ri - 0.4) * Math.cos(0.15), ay + (TX.Ri - 0.4) * Math.sin(0.15), -L / 2]} rotation-x={Math.PI / 2} material={std(s > 0 ? "#3d6fa8" : "#c9a227", 0.5, 0.4)}><cylinderGeometry args={[0.2, 0.2, L, 12]} /></mesh>
        </group>
      ))}
      {/* the catenary: a contact wire over each track, hung from brackets */}
      {[-TX.track, TX.track].map((x) => (
        <group key={x}>
          <mesh position={[x, fy + 5.6, -L / 2]} material={std("#6b5a3a", 0.4, 0.8)}><boxGeometry args={[0.05, 0.05, L]} /></mesh>
          {lampZ.filter((_, i) => i % 2 === 0).map((z) => <mesh key={z} position={[x, (fy + 5.6 + ay + TX.Ri - 0.4) / 2, z]} material={std("#8a8f94", 0.5, 0.6)}><boxGeometry args={[0.08, ay + TX.Ri - 0.4 - fy - 5.6, 0.08]} /></mesh>)}
        </group>
      ))}
      {/* two slab tracks */}
      {[-TX.track, TX.track].map((x) => (
        <group key={x}>
          <mesh position={[x, fy + 0.15, -L / 2]} material={std("#c4bfb4", 0.9)} receiveShadow castShadow><BevelGeometry args={[2.4, 0.3, L]} /></mesh>
          {Array.from({ length: Math.floor(L / 5) }, (_, i) => <mesh key={i} position={[x, fy + 0.305, -2.5 - i * 5]} material={std("#8f8a80", 0.9)}><boxGeometry args={[2.42, 0.01, 0.06]} /></mesh>)}
          {[-0.7175, 0.7175].map((r) => (
            <group key={r}>
              <mesh position={[x + r, fy + 0.4, -L / 2]} material={std("#7d8287", 0.3, 0.75)} castShadow><boxGeometry args={[0.08, 0.17, L]} /></mesh>
              <mesh position={[x + r, fy + 0.49, -L / 2]} material={std("#eef1f3", 0.15, 0.95)}><boxGeometry args={[0.075, 0.02, L]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {[-40, -110, -190].map((z) => <pointLight key={z} position={[0, ay + 2, z]} intensity={40} distance={60} decay={1.4} color="#ffdcaa" />)}
      <pointLight position={[0, ay + 2, -10]} intensity={30} distance={40} decay={1.4} color="#ffe6c0" />
    </group>
  );
};

/** a bullet train (a Shinkansen E5-like set: a long low nose, white with a blue band) on track x, its nose at z0,
 * running toward +z; `cars` behind */
export const BulletTrain: React.FC<{ x: number; z0: number; cars?: number }> = ({ x, z0, cars = 6 }) => {
  const white = std("#f3f2ee", 0.35, 0.15);
  const blue = std("#1e5aa8", 0.4, 0.2);
  const glass = std("#1b242c", 0.1, 0.6);
  const fy = TX.floor + 0.5;
  const W = 3.35, H = 3.65, nose = 13;
  return (
    <group position={[x, fy, z0]}>
      {/* the nose: a long ellipsoid whose back half sits inside the first car; the band and the cab glass on it */}
      <mesh position={[0, 1.85, -nose]} scale={[W / 2, H / 2, nose]} material={white} castShadow><sphereGeometry args={[1, 48, 28]} /></mesh>
      <mesh position={[0, 0.8, -nose]} scale={[W / 2 + 0.012, 0.32, nose * 0.985]} material={blue}><sphereGeometry args={[1, 40, 12]} /></mesh>
      <mesh position={[0, 2.95, -nose * 0.62]} rotation-x={-0.2} scale={[1.15, 0.55, 2.6]} material={glass}><sphereGeometry args={[1, 24, 12]} /></mesh>
      {[-0.95, 0.95].map((s) => <mesh key={s} position={[s, 1.1, -nose * 0.12]} material={glow("#fff6d8")}><sphereGeometry args={[0.18, 12, 8]} /></mesh>)}
      {/* the cars */}
      {Array.from({ length: cars }, (_, i) => (
        <group key={i} position={[0, 0, -nose - 12.5 - i * 25.2]}>
          <mesh position={[0, 1.85, 0]} material={white} castShadow><BevelGeometry args={[W, H, 25]} /></mesh>
          <mesh position={[0, 0.75, 0]} material={blue}><boxGeometry args={[W + 0.02, 0.5, 25.01]} /></mesh>
          <mesh position={[0, 2.5, 0]} material={glass}><boxGeometry args={[W + 0.02, 0.7, 23]} /></mesh>
        </group>
      ))}
    </group>
  );
};
