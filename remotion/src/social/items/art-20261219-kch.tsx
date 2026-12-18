// Kaise Chalta Hai, social day 2026-12-19: the art its five images share, on the daylight kit.
// A still camera and a projector (so 2D words can point at 3D parts), cached materials and canvas textures,
// and the day's sets: the Hooghly cut open over the East-West metro tunnels, the Darjeeling toy train on a
// zig-zag hillside, the Chenab arch over its gorge with the Eiffel Tower to scale. Units are metres.
import React, { useLayoutEffect, useMemo } from "react";
import { random } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BevelGeometry } from "../../three/Bevel";
import type { V3 } from "../../three/daylight/stage";

export type Pose = { pos: V3; look: V3; fov: number };
const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** the still camera */
export const StillCam: React.FC<{ pose: Pose }> = ({ pose }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...pose.look);
    camera.fov = pose.fov;
    camera.near = 0.1; camera.far = 700;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
};

/** where a world point lands on the picture (px) */
export function toScreen(p: V3, pose: Pose, w: number, h: number): [number, number] {
  const c = new THREE.PerspectiveCamera(pose.fov, w / h, 0.1, 700);
  c.position.set(...pose.pos);
  c.up.set(0, 1, 0);
  c.lookAt(...pose.look);
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(c);
  return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
}

/** the day's quiz (S-20261219-kch-3) and its answer Story (S-20261219-kch-5) share these words */
export const QUESTION = "हावड़ा ब्रिज (रवीन्द्र सेतु) में कितने नट-बोल्ट लगे हैं?";
export const OPTIONS = ["लगभग 1 लाख", "एक भी नहीं", "लगभग 10 लाख"];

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

/** a simple standing person (about 1.65 m): trousers, a shirt or jacket, a head with hair */
export const Figure: React.FC<{ at: V3; yaw?: number; shirt?: string; pants?: string; s?: number; cap?: string }> = ({ at, yaw = 0, shirt = "#b8412f", pants = "#2e3440", s = 1, cap }) => (
  <group position={at} rotation-y={yaw} scale={s}>
    {[-0.1, 0.1].map((z) => <mesh key={z} position={[0, 0.42, z]} castShadow material={std(pants, 0.9)}><capsuleGeometry args={[0.075, 0.7, 4, 10]} /></mesh>)}
    <mesh position={[0, 1.13, 0]} castShadow material={std(shirt, 0.85)}><capsuleGeometry args={[0.19, 0.42, 6, 14]} /></mesh>
    {[-0.24, 0.24].map((z) => <mesh key={z} position={[0.02, 1.1, z]} rotation-x={z > 0 ? -0.12 : 0.12} castShadow material={std(shirt, 0.85)}><capsuleGeometry args={[0.055, 0.5, 4, 8]} /></mesh>)}
    <mesh position={[0, 1.53, 0]} castShadow material={std("#9a6a4a", 0.7)}><sphereGeometry args={[0.11, 16, 12]} /></mesh>
    <mesh position={[-0.015, 1.57, 0]} castShadow material={std(cap ?? "#1d1712", 0.9)} scale={[1.05, cap ? 0.75 : 0.85, 1.05]}><sphereGeometry args={[0.112, 16, 10, 0, TAU, 0, Math.PI * 0.55]} /></mesh>
  </group>
);

// =========================================================================================================
// 1. The Hooghly cut open along the East-West metro: x runs across the river (Howrah bank -x, Kolkata +x), the
//    river flows along z, we look upstream (-z) toward Howrah Bridge. A stepped section: for x < HG.step the cut
//    is at z = 0 through the near tunnel's axis, for x > HG.step it steps back to z = -HG.gap through the far
//    tunnel's axis. River surface y = 0, the bed at HG.bed, each tunnel's crown 13 m below the bed (KMRC), internal
//    diameter 5.55 m, outer 6.1 m, 16.1 m apart.
// =========================================================================================================
export const HG = { bed: -13, crown: -26, r: 2.775, R: 3.05, gap: 16.1, step: 4 };
export const HG_CY = HG.crown - HG.R;

function strataTex() {
  return canvasTex("hg-strata", 1024, 1024, (g) => {
    // y 0 = the bed (-13 m), y 1024 = -80 m: soft grey silt, grey silty clay, stiff brown clay, sand
    const H = 1024, m = (d: number) => (d / 67) * H;
    const bands: [number, string, string[]][] = [[2.5, "#5e5a4c", ["#4b483d", "#77725f", "#3f3c33"]], [11, "#7c776a", ["#6a665a", "#938d7c", "#5e5a4f"]],
      [34, "#8f7556", ["#7a6248", "#a8896a", "#6e573f", "#b59873"]], [67, "#a89270", ["#968160", "#bba684", "#8a7656"]]];
    let y0 = 0;
    bands.forEach(([d, col, dots], i) => {
      const y1 = m(d);
      g.fillStyle = col; g.fillRect(0, y0, 1024, y1 - y0 + 2);
      speckle(g, `hgs${i}`, 1024, H, 9000, dots, 0.8, 2.6, 0.5, y0, y1);
      speckle(g, `hgb${i}`, 1024, H, 160, dots, 6, 22, 0.18, y0, y1);
      for (let k = 0; k < 14; k++) {
        g.globalAlpha = 0.12; g.strokeStyle = random(`hgl${i}${k}`) > 0.5 ? "#2c261d" : "#d8cbb0"; g.lineWidth = 1.5;
        const yy = y0 + random(`hgly${i}${k}`) * (y1 - y0);
        g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, yy + Math.sin(x * 0.01 + k) * 4); g.stroke();
      }
      g.globalAlpha = 0.45; g.strokeStyle = "#2a2219"; g.lineWidth = 3; g.beginPath();
      for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y1 + Math.sin(x * 0.02 + i * 2) * 5);
      g.stroke(); g.globalAlpha = 1;
      y0 = y1;
    });
    // the bed's top: a dark line of shells and pebbles
    g.fillStyle = "#3a352b"; g.fillRect(0, 0, 1024, 5);
    speckle(g, "hgpeb", 1024, H, 600, ["#c9bfa6", "#6b6455", "#e6dcc4"], 1.5, 4, 0.8, 4, 20);
  });
}
function waterFaceTex() {
  return canvasTex("hg-waterface", 512, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, "#9c9a72"); grd.addColorStop(0.12, "#857f5a"); grd.addColorStop(0.6, "#625f45"); grd.addColorStop(1, "#45442f");
    g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
    speckle(g, "wf", 512, 512, 1600, ["#c8c29a", "#e2dcb6", "#3b3a28"], 0.5, 1.6, 0.4);
    // slanting light shafts near the top
    for (let i = 0; i < 9; i++) {
      const x = random(`ws${i}`) * 512;
      const lg = g.createLinearGradient(0, 0, 0, 300);
      lg.addColorStop(0, "rgba(230,225,180,0.16)"); lg.addColorStop(1, "rgba(230,225,180,0)");
      g.fillStyle = lg; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 26, 0); g.lineTo(x + 70, 300); g.lineTo(x + 40, 300); g.fill();
    }
  });
}
function riverTex() {
  return canvasTex("hg-river", 1024, 1024, (g) => {
    g.fillStyle = "#857f5c"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 4200; i++) {
      g.globalAlpha = 0.1 + random(`rv${i}`) * 0.25;
      g.fillStyle = random(`rc${i}`) > 0.62 ? "#cfc7a3" : random(`rd${i}`) > 0.5 ? "#5f5c43" : "#9ea48e";
      g.fillRect(random(`rx${i}`) * 1024, random(`ry${i}`) * 1024, 10 + random(`rl${i}`) * 50, 2);
    }
    g.globalAlpha = 1;
  }, [14, 10]);
}
function liningTex() {
  // u: round the tunnel (8 segments), v: along it (one 1.5 m ring per tile)
  return canvasTex("hg-lining", 512, 64, (g) => {
    g.fillStyle = "#a8a49a"; g.fillRect(0, 0, 512, 64);
    speckle(g, "ln", 512, 64, 900, ["#bdb9ae", "#928e84"], 0.5, 1.5, 0.5);
    g.fillStyle = "#5d5a53"; g.fillRect(0, 0, 512, 3);
    for (let s = 0; s < 8; s++) g.fillRect(s * 64 + 10, 0, 2, 64);
    for (let s = 0; s < 8; s++) { g.fillStyle = "#77736b"; g.beginPath(); g.arc(s * 64 + 40, 32, 3, 0, TAU); g.fill(); }
  });
}

/** one tunnel tube running from the face (z = 0) to -len, at x = cx: lining rings, track slab, rails, walkway,
 * lamps every 12 m on the wall */

const SLAB = HG_CY - HG.r + 0.75;
/** one tunnel cut open along its axis (the back half), at depth z, from x0 to x1: lining rings, the track slab,
 * rails, a walkway, cable trays and lamps on the far wall */
const HalfTube: React.FC<{ z: number; x0: number; x1: number }> = ({ z, x0, x1 }) => {
  const len = x1 - x0;
  const lining = useMemo(() => {
    const t = liningTex().clone(); t.needsUpdate = true; t.repeat.set(0.5, len / 1.5);
    return new THREE.MeshStandardMaterial({ map: t, color: "#a39d90", roughness: 0.85, side: THREE.BackSide, emissive: "#ffe2b0", emissiveMap: t, emissiveIntensity: 0.22, envMapIntensity: 0.15 });
  }, [len]);
  const cx = (x0 + x1) / 2, r = HG.r;
  const half = Math.sqrt(r * r - (SLAB - HG_CY) ** 2);
  return (
    <group position={[cx, 0, z]}>
      <mesh position={[0, HG_CY, 0]} rotation-z={-Math.PI / 2} material={lining} receiveShadow>
        <cylinderGeometry args={[r, r, len, 48, 1, true, Math.PI / 2, Math.PI]} />
      </mesh>
      <mesh position={[0, SLAB - 0.4, -half / 2]} material={std("#77746d", 0.9)} receiveShadow><boxGeometry args={[len, 0.8, half]} /></mesh>
      <mesh position={[0, SLAB + 0.09, -0.7175]} material={std("#b9bcbf", 0.3, 0.8)}><boxGeometry args={[len, 0.16, 0.07]} /></mesh>
      <mesh position={[0, SLAB + 0.55, -1.75]} material={std("#9c988e", 0.9)} receiveShadow><boxGeometry args={[len, 0.12, 0.8]} /></mesh>
      <mesh position={[0, SLAB + 1.45, -2.05]} material={std("#c9a22a", 0.5, 0.3)}><boxGeometry args={[len, 0.04, 0.04]} /></mesh>
      {[0, 0.35].map((dy) => <mesh key={dy} position={[0, HG_CY + 0.9 + dy, -r + 0.45]} material={std("#56595c", 0.6, 0.5)}><boxGeometry args={[len, 0.05, 0.28]} /></mesh>)}
      {Array.from({ length: Math.floor(len / 9) }, (_, i) => (
        <mesh key={i} position={[-len / 2 + 4 + i * 9, HG_CY + r * Math.sin(0.95) - 0.05, -r * Math.cos(0.95) + 0.1]} rotation-x={0.95} material={glow("#fff1cf")}><boxGeometry args={[1.4, 0.1, 0.14]} /></mesh>
      ))}
    </group>
  );
};

/** an East-West metro rake seen from the side, along x from `x` (its cab end) running toward `dir`; at depth z */
const MetroSide: React.FC<{ x: number; z: number; dir: 1 | -1; cars?: number }> = ({ x, z, dir, cars = 3 }) => {
  const y0 = SLAB + 0.95, H = 3.05, W = 2.88, L = 21.6;
  const body = std("#c9cdd1", 0.3, 0.65);
  return (
    <group position={[x, 0, z]}>
      {Array.from({ length: cars }, (_, i) => {
        const cx = dir * (-L / 2 - i * (L + 0.7));
        return (
          <group key={i} position={[cx, 0, 0]}>
            <mesh position={[0, y0 + H / 2, 0]} castShadow receiveShadow material={body}><BevelGeometry args={[L, H, W]} radius={0.25} /></mesh>
            <mesh position={[0, y0 - 0.45, 0]} material={std("#2b2d30", 0.8, 0.3)}><boxGeometry args={[L - 3, 0.8, 2.3]} /></mesh>
            {[-L / 2 + 3, L / 2 - 3].map((bx) => [-0.9, 0.9].map((wx) => <mesh key={`${bx}${wx}`} position={[bx + wx, SLAB + 0.45, W / 2 - 0.5]} rotation-x={Math.PI / 2} material={std("#1f2124", 0.6, 0.5)}><cylinderGeometry args={[0.43, 0.43, 0.12, 20]} /></mesh>))}
            <mesh position={[0, y0 + 0.5, W / 2 + 0.005]} material={std("#2f8f5b", 0.5, 0.2)}><planeGeometry args={[L - 0.6, 0.16]} /></mesh>
            {/* lit windows with riders, and four doors */}
            {Array.from({ length: 5 }, (_, k) => {
              const wx = -L / 2 + 2.4 + k * ((L - 4.8) / 4);
              return (
                <group key={k}>
                  <mesh position={[wx, y0 + 1.45, W / 2 + 0.01]} material={std("#fff0cc", 0.3, 0)}><planeGeometry args={[2.3, 0.95]} /></mesh>
                  <mesh position={[wx, y0 + 1.45, W / 2 + 0.012]} material={glow("#ffe6b0", 0.55)}><planeGeometry args={[2.3, 0.95]} /></mesh>
                  {[-0.6, 0.15, 0.75].map((px, j) => (random(`rider${i}${k}${j}`) > 0.3 ? (
                    <group key={j} position={[wx + px, y0 + 1.25, W / 2 + 0.02]}>
                      <mesh material={std("#2d2a2a", 0.9)}><circleGeometry args={[0.15, 14]} /></mesh>
                      <mesh position={[0, -0.42, 0]} material={std(["#3a5a8c", "#8c3a3a", "#4b6b3b", "#5b4a7a"][(i + k + j) % 4]!, 0.9)}><planeGeometry args={[0.46, 0.6]} /></mesh>
                    </group>
                  ) : null))}
                </group>
              );
            })}
            {[-L / 2 + 4.4, -1.4, 3.6, L / 2 - 4.4].map((dx) => (
              <mesh key={dx} position={[dx + 0.85, y0 + 1.15, W / 2 + 0.015]} material={std("#a4a9ad", 0.3, 0.7)}><planeGeometry args={[1.3, 2.0]} /></mesh>
            ))}
          </group>
        );
      })}
      {/* the cab: a sloped dark windscreen and a headlight on the leading end */}
      <mesh position={[dir * -0.1, y0 + 2.05, 0]} material={std("#151b21", 0.08, 0.6)}><boxGeometry args={[0.22, 0.95, W - 0.3]} /></mesh>
      <mesh position={[dir * 0.02, y0 + 0.95, 0.95]} material={glow("#fffaf0")}><boxGeometry args={[0.05, 0.22, 0.32]} /></mesh>
      <pointLight position={[dir * 2.5, y0 + 1.2, 0]} intensity={8} distance={20} decay={1.5} color="#fff1d6" />
    </group>
  );
};

/** a country boat (a nauka): a long low wooden hull with a curved roof of matting */
const CountryBoat: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => (
  <group position={at} rotation-y={yaw}>
    <mesh position={[0, 0.25, 0]} scale={[1, 0.35, 0.18]} castShadow material={std("#5b3f28", 0.8)}><sphereGeometry args={[6, 20, 10, 0, TAU, Math.PI / 2, Math.PI / 2]} /></mesh>
    <mesh position={[0.6, 0.9, 0]} rotation-z={Math.PI / 2} castShadow material={std("#a88a55", 0.95)}><cylinderGeometry args={[0.95, 0.95, 3.4, 14, 1, true, 0, Math.PI]} /></mesh>
    <Figure at={[-3.6, 0.3, 0]} shirt="#e8e2d0" pants="#e8e2d0" s={1} />
  </group>
);

/** the soil and water of one cut face (in its plane's own x/y), from u0 to u1 along it, with the tunnel slot */
function faceGeo(u0: number, u1: number, notch: "slot" | "ends"): { soil: THREE.BufferGeometry; water: THREE.BufferGeometry } {
  const top = HG.bed, bot = -80;
  const shapes: THREE.Shape[] = [];
  if (notch === "slot") {
    const a = new THREE.Shape(); a.moveTo(u0, HG.crown); a.lineTo(u1, HG.crown); a.lineTo(u1, top); a.lineTo(u0, top); a.closePath();
    const b = new THREE.Shape(); b.moveTo(u0, bot); b.lineTo(u1, bot); b.lineTo(u1, HG_CY - HG.R); b.lineTo(u0, HG_CY - HG.R); b.closePath();
    shapes.push(a, b);
  } else {
    // the step's side face: half-circle notches where each tunnel passes through its two ends
    const s = new THREE.Shape();
    s.moveTo(u0, top); s.lineTo(u1, top); s.lineTo(u1, HG_CY + HG.R);
    s.absarc(u1, HG_CY, HG.R, Math.PI / 2, (3 * Math.PI) / 2, false);
    s.lineTo(u1, bot); s.lineTo(u0, bot); s.lineTo(u0, HG_CY - HG.R);
    s.absarc(u0, HG_CY, HG.R, -Math.PI / 2, Math.PI / 2, false);
    s.closePath();
    shapes.push(s);
  }
  const soil = new THREE.ShapeGeometry(shapes, 40);
  const p = soil.attributes.position!, uv = soil.attributes.uv!;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 80, 1 - (HG.bed - p.getY(i)) / 67);
  const water = new THREE.PlaneGeometry(u1 - u0, -HG.bed);
  water.translate((u0 + u1) / 2, HG.bed / 2, 0);
  return { soil, water };
}

/** the lining's cut edges along a face: two thin bands above and below the slot */
const LiningEdges: React.FC<{ x0: number; x1: number; z: number }> = ({ x0, x1, z }) => (
  <group position={[(x0 + x1) / 2, 0, z + 0.03]}>
    {[HG_CY + (HG.r + HG.R) / 2, HG_CY - (HG.r + HG.R) / 2].map((y) => <mesh key={y} position={[0, y, 0]} material={std("#d4cfc4", 0.85)}><planeGeometry args={[x1 - x0, HG.R - HG.r]} /></mesh>)}
  </group>
);

export const HooghlyWorld: React.FC<{ boats: React.ReactNode; backdrop: React.ReactNode; xl?: number; xr?: number }> = ({ boats, backdrop, xl = -120, xr = 120 }) => {
  const A = useMemo(() => faceGeo(xl, HG.step, "slot"), [xl]);
  const B = useMemo(() => faceGeo(HG.step, xr, "slot"), [xr]);
  const C = useMemo(() => faceGeo(0, HG.gap, "ends"), []);
  const soilMat = useMemo(() => new THREE.MeshStandardMaterial({ map: strataTex(), roughness: 0.95, emissive: "#ffffff", emissiveMap: strataTex(), emissiveIntensity: 0.1 }), []);
  const waterMat = useMemo(() => new THREE.MeshStandardMaterial({ map: waterFaceTex(), roughness: 0.35, emissive: "#ffffff", emissiveMap: waterFaceTex(), emissiveIntensity: 0.2 }), []);
  const river = useMemo(() => new THREE.MeshStandardMaterial({ map: riverTex(), roughness: 0.22, metalness: 0.12, color: "#d8d4c0" }), []);
  const far = 1150;
  return (
    <group>
      {/* face A (near, x < step) and face B (stepped back) */}
      <mesh geometry={A.soil} material={soilMat} castShadow receiveShadow />
      <mesh geometry={A.water} material={waterMat} castShadow />
      <group position={[0, 0, -HG.gap]}>
        <mesh geometry={B.soil} material={soilMat} castShadow receiveShadow />
        <mesh geometry={B.water} material={waterMat} castShadow />
      </group>
      {/* the step's side face, facing +x */}
      <group position={[HG.step, 0, 0]} rotation-y={Math.PI / 2}>
        <mesh geometry={C.soil} material={soilMat} castShadow receiveShadow />
        <mesh geometry={C.water} material={waterMat} castShadow />
      </group>
      <LiningEdges x0={xl} x1={HG.step} z={0} />
      <LiningEdges x0={HG.step} x1={xr} z={-HG.gap} />
      {[0, -HG.gap].map((z) => (
        <mesh key={z} position={[HG.step + 0.03, HG_CY, z]} rotation-y={Math.PI / 2} material={std("#d4cfc4", 0.85)}>
          <ringGeometry args={[HG.r, HG.R, 48, 1, z === 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI]} />
        </mesh>
      ))}
      {/* the water's top edges */}
      <mesh position={[(xl + HG.step) / 2, -0.06, 0.03]} material={glow("#ece6c8", 0.75)}><planeGeometry args={[HG.step - xl, 0.14]} /></mesh>
      <mesh position={[(HG.step + xr) / 2, -0.06, -HG.gap + 0.03]} material={glow("#ece6c8", 0.75)}><planeGeometry args={[xr - HG.step, 0.14]} /></mesh>
      <HalfTube z={0} x0={xl} x1={HG.step} />
      <HalfTube z={-HG.gap} x0={HG.step} x1={xr} />
      <MetroSide x={-2} z={0} dir={1} />
      <MetroSide x={11} z={-HG.gap} dir={-1} cars={2} />
      {/* the river surface, upstream to Howrah Bridge */}
      <mesh position={[(xl + HG.step) / 2 - 400, 0, -far / 2]} rotation-x={-Math.PI / 2} material={river} receiveShadow><planeGeometry args={[HG.step - xl + 800, far]} /></mesh>
      <mesh position={[(HG.step + xr) / 2 + 400, 0, -HG.gap - (far - HG.gap) / 2]} rotation-x={-Math.PI / 2} material={river} receiveShadow><planeGeometry args={[xr - HG.step + 800, far - HG.gap]} /></mesh>
      {boats}
      {backdrop}
      <CountryBoat at={[-34, 0, -120]} yaw={0.25} />
      <CountryBoat at={[46, 0, -210]} yaw={-0.4} />
    </group>
  );
};

// =========================================================================================================
// 2. The Darjeeling Himalayan Railway on a zig-zag (a reverse): 610 mm track in a Z on a steep tea-garden
//    hillside, a blue B-class saddle-tank engine and two small blue coaches. Legs climb 1 in 20.
// =========================================================================================================

/** the Z on a narrow shelf of a steep mountainside: leg 0 runs +x to the dead end R1; leg 1 leaves it at switch P1
 * and climbs back -x to the dead end R2; leg 2 leaves leg 1 at switch P2 and climbs +x. Every leg climbs 1 in 20 and
 * lies on the slope (its height sets how far up the slope it sits), so the legs share their switch points exactly. */
const ZG = 0.05;
/** the mountainside's height at u = -z (uphill): the drop below, a narrow ledge for the line, a cliff above */
export const sideP = (u: number) => (u < -3 ? -0.9 + 2.0 * (u + 3) : u <= 17 ? 0.3 * u : 5.1 + 2.6 * (u - 17));
/** where on the ledge a height lies */
const zAt = (y: number) => -y / 0.3;
export const ROAD_Z = 9.5;
export const ROAD_Y = sideP(-ROAD_Z) + 0.0;
export const ZZ = (() => {
  const pt = (x: number, y: number): V3 => [x, y, zAt(y)];
  const A = pt(-30, 0);
  const P1 = pt(4, 34 * ZG);
  const R1 = pt(24, 54 * ZG);
  const R2 = pt(-36, P1[1] + 40 * ZG);
  const P2 = pt(-14, P1[1] + 18 * ZG);
  const E3 = pt(36, P2[1] + 50 * ZG);
  return { G: ZG, A, P1, R1, R2, P2, E3, legs: [[A, R1], [P1, R2], [P2, E3]] as [V3, V3][] };
})();

const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** a point `d` metres along a leg from its start */
export function onLeg(leg: number, d: number): V3 {
  const [a, b] = ZZ.legs[leg]!;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  return lerp3(a, b, d / L);
}
export const legLen = (leg: number) => { const [a, b] = ZZ.legs[leg]!; return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); };

function distToSeg(x: number, z: number, a: V3, b: V3): { d: number; y: number } {
  const ax = a[0], az = a[2], bx = b[0], bz = b[2];
  const vx = bx - ax, vz = bz - az;
  const t = clamp01(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz));
  const px = ax + vx * t, pz = az + vz * t;
  return { d: Math.hypot(x - px, z - pz), y: a[1] + (b[1] - a[1]) * t };
}
/** the mountainside's height, with a shelf carved for each leg and for the road below */
export function hill(x: number, z: number): number {
  const u = -z;
  const rough = Math.sin(x * 0.11 + z * 0.07) * 0.5 + Math.sin(x * 0.37 - z * 0.23) * 0.25;
  const steep = u > 17 || u < -3;
  const ribs = Math.sin(x * 0.55 + Math.sin(u * 0.3) * 2) * 0.9 + Math.sin(x * 1.4 + u * 0.5) * 0.35 + Math.sin(u * 1.1 + x * 0.2) * 0.4;
  let h = sideP(u) + (steep ? rough * 2.2 + ribs * Math.min(1, Math.abs(u > 17 ? u - 17 : u + 3) / 3) : rough * 0.3);
  for (const [a, b] of ZZ.legs) {
    const { d, y } = distToSeg(x, z, a, b);
    const w = 1 - smooth(1.1, 2.2, d);
    if (w > 0) h = Math.min(h * (1 - w) + (y - 0.32) * w, d < 1.1 ? y - 0.32 : 1e9);
  }
  const dr = Math.abs(z - ROAD_Z);
  const wr = 1 - smooth(3, 4.5, dr);
  return h * (1 - wr) + (ROAD_Y - 0.05) * wr;
}

function teaTex() {
  return canvasTex("dhr-tea", 512, 512, (g) => {
    g.fillStyle = "#4f6a2c"; g.fillRect(0, 0, 512, 512);
    speckle(g, "tea1", 512, 512, 5000, ["#6f8f3a", "#3e5622", "#86a54a", "#5a7a2e"], 1, 4, 0.7);
  });
}
function soilTex() {
  return canvasTex("dhr-soil", 512, 512, (g) => {
    g.fillStyle = "#6b7a3c"; g.fillRect(0, 0, 512, 512);
    speckle(g, "dsl", 512, 512, 5000, ["#5e452e", "#7d8a48", "#56662f", "#8f7a55"], 1, 3, 0.6);
    speckle(g, "dsg", 512, 512, 700, ["#4f6a2c", "#647c36"], 2, 8, 0.45);
  }, [30, 30]);
}

function rockTexD() {
  return canvasTex("dhr-rock", 512, 512, (g) => {
    g.fillStyle = "#837766"; g.fillRect(0, 0, 512, 512);
    speckle(g, "drk1", 512, 512, 300, ["#6c6153", "#9a8e7c", "#5b5246"], 10, 40, 0.35);
    speckle(g, "drk2", 512, 512, 6000, ["#5a5044", "#a89c88", "#6f6555"], 1, 3, 0.55);
    speckle(g, "drk3", 512, 512, 500, ["#55703a", "#4a6233"], 3, 10, 0.5);
    // bedding lines and vertical cracks in the rock
    for (let k = 0; k < 16; k++) {
      g.globalAlpha = 0.35; g.strokeStyle = "#4a4136"; g.lineWidth = 2 + random(`drs${k}`) * 3;
      const y0 = (k / 16) * 512 + random(`dry${k}`) * 12;
      g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y0 + Math.sin(x * 0.02 + k) * 6); g.stroke();
    }
    for (let k = 0; k < 40; k++) {
      g.globalAlpha = 0.3; g.strokeStyle = random(`drc${k}`) > 0.5 ? "#3f372e" : "#b3a790"; g.lineWidth = 1.5;
      const x0 = random(`drx${k}`) * 512, y0 = random(`dryy${k}`) * 512;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (random(`drd${k}`) - 0.5) * 14, y0 + 30 + random(`drl${k}`) * 60); g.stroke();
    }
    g.globalAlpha = 1;
  }, [10, 10]);
}
export const Hillside: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(200, 110, 400, 360);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position!, uv = g.attributes.uv!;
    const col: number[] = [];
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i) - 5;
      const y = hill(x, z);
      p.setXYZ(i, x, y, z);
      uv.setXY(i, (x + 100) / 200, (y + 80) / 200 + (-z) / 400);
      let near = 99;
      for (const [a, b] of ZZ.legs) near = Math.min(near, distToSeg(x, z, a, b).d);
      const u = -z;
      if (near < 1.6 || Math.abs(z - ROAD_Z) < 3.4) c.set("#c7a882");
      else if (u > 17.6 || u < -3.6) c.set(Math.sin(x * 0.05 + y * 0.08) > 0.35 ? "#93a874" : "#ffffff");
      else c.set("#a8c07a");
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: rockTexD(), vertexColors: true, roughness: 1, color: "#e6e2d8" }), []);
  return <mesh geometry={geo} material={m} receiveShadow castShadow />;
};

/** scrub, ferns and boulders clinging to the cliff and the drop */
export const Scrub: React.FC = () => {
  const data = useMemo(() => {
    const bush: THREE.Matrix4[] = [], rock: THREE.Matrix4[] = [];
    for (let i = 0; i < 1400; i++) {
      const x = -100 + random(`scx${i}`) * 200;
      const up = random(`scu${i}`) > 0.5;
      const u = up ? 17.5 + random(`scv${i}`) * 26 : -3.5 - random(`scv${i}`) * 4.2;
      const z = -u, y = hill(x, z);
      const s = 0.3 + random(`scs${i}`) * 0.6;
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y + s * 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(random(`sca${i}`), random(`scb${i}`) * 3, 0)), new THREE.Vector3(s * 1.3, s * 0.8, s));
      (random(`sck${i}`) > 0.72 ? rock : bush).push(m);
    }
    return { bush, rock };
  }, []);
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const refB = React.useRef<THREE.InstancedMesh>(null), refR = React.useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    for (const [r, list] of [[refB, data.bush], [refR, data.rock]] as const) {
      const im = r.current; if (!im) continue;
      list.forEach((mm, i) => im.setMatrixAt(i, mm)); im.instanceMatrix.needsUpdate = true;
    }
  });
  return (
    <group>
      <instancedMesh ref={refB} args={[geo, std("#4d6a32", 0.9), data.bush.length]} castShadow receiveShadow frustumCulled={false} />
      <instancedMesh ref={refR} args={[geo, mat("scrubrock", () => new THREE.MeshStandardMaterial({ color: "#6f675b", roughness: 1, flatShading: true })), data.rock.length]} castShadow receiveShadow frustumCulled={false} />
    </group>
  );
};

/** the Hill Cart Road on its shelf below the line: tarmac, a striped parapet on the drop side, a shared jeep */
export const HillRoad: React.FC = () => (
  <group>
    <mesh position={[0, ROAD_Y + 0.02, ROAD_Z]} receiveShadow material={std("#4d4c4a", 0.9)}><boxGeometry args={[200, 0.08, 5.4]} /></mesh>
    <mesh position={[0, ROAD_Y + 0.07, ROAD_Z]} material={std("#e9e4d4", 0.8)}><boxGeometry args={[200, 0.01, 0.1]} /></mesh>
    {Array.from({ length: 50 }, (_, i) => (
      <mesh key={i} position={[-100 + i * 4 + 1, ROAD_Y + 0.4, ROAD_Z + 2.9]} castShadow material={std(i % 2 ? "#f2f0ea" : "#2b2b2b", 0.8)}><boxGeometry args={[2, 0.7, 0.35]} /></mesh>
    ))}
  </group>
);
export const Jeep: React.FC<{ x: number; dir?: 1 | -1; color?: string }> = ({ x, dir = 1, color = "#f2f2ee" }) => (
  <group position={[x, ROAD_Y + 0.06, ROAD_Z + (dir > 0 ? 1.2 : -1.2)]} rotation-y={dir > 0 ? 0 : Math.PI}>
    <mesh position={[0, 0.95, 0]} castShadow material={std(color, 0.45, 0.2)}><BevelGeometry args={[4.3, 1.2, 1.8]} radius={0.12} /></mesh>
    <mesh position={[-0.35, 1.85, 0]} castShadow material={std(color, 0.45, 0.2)}><BevelGeometry args={[3.0, 0.75, 1.75]} radius={0.12} /></mesh>
    <mesh position={[-0.35, 1.85, 0]} material={std("#26323a", 0.15, 0.5)}><boxGeometry args={[2.9, 0.5, 1.77]} /></mesh>
    <mesh position={[-0.6, 2.32, 0]} material={std("#2a2a2a", 0.7)}><boxGeometry args={[2.4, 0.12, 1.5]} /></mesh>
    {[-1.4, 1.4].map((wx) => [-0.85, 0.85].map((wz) => <mesh key={`${wx}${wz}`} position={[wx, 0.38, wz]} rotation-x={Math.PI / 2} material={std("#1c1c1c", 0.9)}><cylinderGeometry args={[0.38, 0.38, 0.25, 16]} /></mesh>))}
  </group>
);

/** rows of clipped tea bushes along the contours, kept off the track shelves */
export const TeaBushes: React.FC = () => {
  const data = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let row = 0; row < 21; row++) {
      const z0 = 2.6 - row * 0.95;
      for (let x = -100; x < 100; x += 0.95) {
        const z = z0 + Math.sin(x * 0.05 + row) * 0.25;
        let near = 99;
        for (const [a, b] of ZZ.legs) near = Math.min(near, distToSeg(x, z, a, b).d);
        if (near < 1.5) continue;
        if (random(`tb${row}x${x}`) < 0.06) continue;
        const s = 0.5 + random(`tbs${row}x${x}`) * 0.15;
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, random(`tbr${row}${x}`) * 3, 0));
        out.push(new THREE.Matrix4().compose(new THREE.Vector3(x, hill(x, z) + s * 0.45, z), q, new THREE.Vector3(s * 1.15, s * 0.85, s)));
      }
    }
    return out;
  }, []);
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: teaTex(), roughness: 0.8, color: "#c4e08a", flatShading: true }), []);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current; if (!im) return;
    data.forEach((mm, i) => im.setMatrixAt(i, mm));
    im.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, m, data.length]} castShadow receiveShadow frustumCulled={false} />;
};

/** a tall shade tree (the tea gardens' silver oaks) */
const ShadeTree: React.FC<{ x: number; z: number; s?: number; seed: string }> = ({ x, z, s = 1, seed }) => (
  <group position={[x, hill(x, z), z]} scale={s}>
    <mesh position={[0, 5, 0]} castShadow material={std("#5a4b3c", 0.95)}><cylinderGeometry args={[0.12, 0.22, 10, 8]} /></mesh>
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} position={[(random(`${seed}x${i}`) - 0.5) * 2.6, 7 + i * 0.5, (random(`${seed}z${i}`) - 0.5) * 2.6]} scale={[1, 0.7, 1]} castShadow material={std(i % 2 ? "#4f6b3c" : "#62804a", 0.9)}>
        <icosahedronGeometry args={[1.1 + random(`${seed}r${i}`) * 0.6, 1]} />
      </mesh>
    ))}
  </group>
);

/** a hill house: rendered walls, a coloured tin roof, windows */
const HillHouse: React.FC<{ x: number; z: number; w: number; d: number; h: number; wall: string; roof: string; yaw?: number }> = ({ x, z, w, d, h, wall, roof, yaw = 0 }) => {
  const y = hill(x, z);
  return (
    <group position={[x, y - 1.5, z]} rotation-y={yaw}>
      <mesh position={[0, (h + 1.5) / 2, 0]} castShadow receiveShadow material={std(wall, 0.9)}><BevelGeometry args={[w, h + 1.5, d]} /></mesh>
      <mesh position={[0, h + 1.5 + 0.9, 0]} rotation-z={Math.PI / 2} castShadow material={std(roof, 0.55, 0.3)}>
        <cylinderGeometry args={[1.1, 1.1, w + 0.6, 3, 1]} />
      </mesh>
      <mesh position={[0, h + 1.5 + 0.55, 0]} scale={[1, 0.6, (d + 0.8) / 1.9]} castShadow material={std(roof, 0.55, 0.3)}><boxGeometry args={[w + 0.6, 0.3, 1.9]} /></mesh>
      {Array.from({ length: Math.max(1, Math.floor(w / 2.2)) }, (_, i) => (
        <mesh key={i} position={[-w / 2 + 1.2 + i * 2.2, h * 0.65 + 1.5, d / 2 + 0.02]} material={std("#2d3a44", 0.3, 0.3)}><planeGeometry args={[0.8, 1.1]} /></mesh>
      ))}
    </group>
  );
};

/** distant ridges in haze and the snow peaks (Kanchenjunga) high behind */
export const FarHills: React.FC = () => (
  <group>
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[-40 + i * 60, -20 + i * 6, -170 - i * 40]} scale={[160 - i * 10, 55 + i * 12, 40]} material={std(["#6d8a76", "#89a3a3", "#a4b8bf"][i]!, 1)}>
        <sphereGeometry args={[1, 24, 12, 0, TAU, 0, Math.PI / 2]} />
      </mesh>
    ))}
    <group position={[-60, 40, -275]}>
      {[[-40, 0, 1], [0, 18, 1.25], [46, 6, 1]].map(([x, y, s], i) => (
        <mesh key={i} position={[x!, y!, 0]} scale={[30 * s!, 46 * s!, 14]} material={std("#f2f5f8", 0.9)}><coneGeometry args={[1, 1, 5]} /></mesh>
      ))}
    </group>
  </group>
);

/** 610 mm track along a leg, from d0 to d1 metres, sleepers every 0.65 m, ballast below; a buffer stop at the end */
export const Track: React.FC<{ leg: number; d0?: number; d1?: number; buffer?: boolean }> = ({ leg, d0 = 0, d1, buffer = false }) => {
  const end = d1 ?? legLen(leg);
  const [a, b] = ZZ.legs[leg]!;
  const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  const pitch = Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]));
  const mid = onLeg(leg, (d0 + end) / 2);
  const len = end - d0;
  const sleepers = useMemo(() => Array.from({ length: Math.floor(len / 0.65) }, (_, i) => -len / 2 + 0.3 + i * 0.65), [len]);
  return (
    <group position={mid} rotation={[0, yaw, pitch, "YZX"]}>
      <mesh position={[0, -0.15, 0]} receiveShadow material={std("#7d776c", 1)}><boxGeometry args={[len, 0.3, 1.7]} /></mesh>
      <mesh position={[0, -1.3, 0]} receiveShadow castShadow material={std("#8b8273", 0.95)}><boxGeometry args={[len, 2.0, 1.5]} /></mesh>
      {sleepers.map((x) => <mesh key={x} position={[x, 0.03, 0]} castShadow receiveShadow material={std("#4a3a2c", 0.9)}><boxGeometry args={[0.18, 0.1, 1.15]} /></mesh>)}
      {[-0.305, 0.305].map((z) => <mesh key={z} position={[0, 0.13, z]} castShadow material={std("#8d9093", 0.35, 0.8)}><boxGeometry args={[len, 0.1, 0.05]} /></mesh>)}
      {buffer && (
        <group position={[len / 2 - 0.3, 0, 0]}>
          {[-0.45, 0.45].map((z) => <mesh key={z} position={[0, 0.55, z]} castShadow material={std("#3a3a3a", 0.6, 0.5)}><boxGeometry args={[0.15, 1.1, 0.12]} /></mesh>)}
          <mesh position={[0, 0.95, 0]} castShadow material={std("#c2352b", 0.6)}><boxGeometry args={[0.2, 0.4, 1.4]} /></mesh>
          <mesh position={[0.11, 0.95, 0]} material={std("#f2f0e8", 0.6)}><boxGeometry args={[0.01, 0.14, 1.4]} /></mesh>
        </group>
      )}
    </group>
  );
};

const BLUE = "#1f4f9c";
/** the B-class engine: frame, four small wheels, a saddle tank over the boiler, the smokebox and tall chimney
 * at the front (+x), a roofed cab at the back, a red buffer beam, a sandbox on the front with the sanders' rails */
const Engine: React.FC<{ steam?: boolean }> = ({ steam = true }) => {
  const blue = std(BLUE, 0.45, 0.25), black = std("#1c1d1f", 0.55, 0.45), red = std("#b02a22", 0.55, 0.2), brass = std("#c9a54a", 0.3, 0.8);
  return (
    <group>
      <mesh position={[0, 0.55, 0]} castShadow material={black}><boxGeometry args={[4.2, 0.35, 1.25]} /></mesh>
      {[-0.7, 0.7].map((x) => [-0.42, 0.42].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.36, z]} rotation-x={Math.PI / 2} castShadow material={black}><cylinderGeometry args={[0.34, 0.34, 0.1, 22]} /></mesh>
      )))}
      <mesh position={[0.1, 1.25, 0]} rotation-z={Math.PI / 2} castShadow material={black}><cylinderGeometry args={[0.5, 0.5, 2.6, 24]} /></mesh>
      <mesh position={[0.25, 1.55, 0]} castShadow material={blue}><BevelGeometry args={[2.2, 0.95, 1.5]} radius={0.3} /></mesh>
      <mesh position={[0.25, 1.55, 0]} material={std("#f1efe6", 0.5)}><boxGeometry args={[2.22, 0.04, 1.52]} /></mesh>
      <mesh position={[1.55, 1.3, 0]} rotation-z={Math.PI / 2} castShadow material={black}><cylinderGeometry args={[0.55, 0.55, 0.55, 24]} /></mesh>
      <mesh position={[1.55, 2.25, 0]} castShadow material={black}><cylinderGeometry args={[0.2, 0.15, 1.0, 16]} /></mesh>
      <mesh position={[1.55, 2.8, 0]} castShadow material={black}><cylinderGeometry args={[0.3, 0.2, 0.18, 16]} /></mesh>
      <mesh position={[0.8, 2.1, 0]} castShadow material={brass}><cylinderGeometry args={[0.12, 0.16, 0.35, 12]} /></mesh>
      {/* the cab */}
      <mesh position={[-1.4, 1.55, 0]} castShadow material={blue}><BevelGeometry args={[1.3, 1.65, 1.6]} /></mesh>
      <mesh position={[-1.4, 2.42, 0]} castShadow material={black}><BevelGeometry args={[1.6, 0.1, 1.8]} /></mesh>
      {[-0.81, 0.81].map((z) => <mesh key={z} position={[-1.25, 1.9, z]} material={std("#151515", 0.4)}><planeGeometry args={[0.55, 0.6]} /></mesh>)}
      {/* buffer beams and the front sandbox */}
      <mesh position={[2.12, 0.6, 0]} castShadow material={red}><boxGeometry args={[0.12, 0.4, 1.4]} /></mesh>
      <mesh position={[-2.12, 0.6, 0]} castShadow material={red}><boxGeometry args={[0.12, 0.4, 1.4]} /></mesh>
      <mesh position={[1.95, 0.95, 0]} castShadow material={blue}><BevelGeometry args={[0.5, 0.45, 1.3]} /></mesh>
      <mesh position={[1.75, 1.3, 0]} material={glow("#fff4d6")}><circleGeometry args={[0.001, 4]} /></mesh>
      {steam && Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[1.55 - i * 0.55, 3.0 + i * 0.5, Math.sin(i * 1.9) * 0.3]} scale={0.35 + i * 0.22} material={mat(`steam${i}`, () => new THREE.MeshStandardMaterial({ color: "#f3f3f0", roughness: 1, transparent: true, opacity: 0.75 - i * 0.1, depthWrite: false }))}>
          <icosahedronGeometry args={[1, 2]} />
        </mesh>
      ))}
    </group>
  );
};

/** a small DHR coach, 6.6 m: blue body, cream window band, grey roof, open end platforms */
const Coach: React.FC = () => (
  <group>
    <mesh position={[0, 0.5, 0]} castShadow material={std("#1c1d1f", 0.6, 0.4)}><boxGeometry args={[6.2, 0.25, 1.2]} /></mesh>
    {[-2.2, 2.2].map((x) => [-0.4, 0.4].map((z) => <mesh key={`${x}${z}`} position={[x, 0.3, z]} rotation-x={Math.PI / 2} material={std("#1c1d1f", 0.6, 0.4)}><cylinderGeometry args={[0.22, 0.22, 0.08, 16]} /></mesh>))}
    <mesh position={[0, 1.45, 0]} castShadow receiveShadow material={std(BLUE, 0.45, 0.25)}><BevelGeometry args={[6.0, 1.6, 1.85]} radius={0.06} /></mesh>
    <mesh position={[0, 1.72, 0]} material={std("#efe7cf", 0.6)}><boxGeometry args={[6.02, 0.62, 1.87]} /></mesh>
    {Array.from({ length: 6 }, (_, i) => [-1, 1].map((s) => (
      <mesh key={`${i}${s}`} position={[-2.4 + i * 0.96, 1.72, s * 0.94]} rotation-y={s < 0 ? Math.PI : 0} material={std("#2b3640", 0.2, 0.4)}><planeGeometry args={[0.62, 0.42]} /></mesh>
    )))}
    <mesh position={[0, 2.25, 0]} rotation-z={Math.PI / 2} scale={[0.3, 1, 1]} castShadow material={std("#9aa0a3", 0.6, 0.3)}><cylinderGeometry args={[1.0, 1.0, 6.2, 18, 1, false, 0, Math.PI]} /></mesh>
  </group>
);

/** the train on a leg: `head` metres along the leg is the front of whatever leads in leg direction;
 * `engineFirst` puts the engine at the head (forward) or at the tail (reversing, coaches first) */
export const ToyTrain: React.FC<{ leg: number; head: number; engineFirst: boolean }> = ({ leg, head, engineFirst }) => {
  const [a, b] = ZZ.legs[leg]!;
  const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  const pitch = Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]));
  const units = engineFirst ? [{ k: "e", L: 4.5 }, { k: "c", L: 6.6 }, { k: "c", L: 6.6 }] : [{ k: "c", L: 6.6 }, { k: "c", L: 6.6 }, { k: "e", L: 4.5 }];
  let d = head;
  return (
    <group>
      {units.map((u, i) => {
        const c = d - u.L / 2;
        d -= u.L + 0.45;
        return (
          <group key={i} position={onLeg(leg, c)} rotation={[0, yaw, pitch, "YZX"]}>
            {/* the engine's chimney end faces up the line (+x on leg 1 and 3); reversing on leg 2 it faces back down */}
            {u.k === "e" ? <group rotation-y={leg === 1 ? Math.PI : 0}><Engine /></group> : <Coach />}
          </group>
        );
      })}
    </group>
  );
};

export const DarjeelingWorld: React.FC<{ train: React.ReactNode }> = ({ train }) => (
  <group>
    <Hillside />
    <TeaBushes />
    <Scrub />
    <HillRoad />
    <Jeep x={-6} dir={1} />
    <Jeep x={26} dir={-1} color="#3d6fb0" />
    <Track leg={0} buffer />
    <Track leg={1} buffer />
    <Track leg={2} />
    {train}
    {/* deodars and a few houses on the cliff top, pines on the drop */}
    {Array.from({ length: 22 }, (_, i) => { const x = -95 + i * 9 + random(`ctx${i}`) * 4, z = -40 - random(`ctz${i}`) * 6; return <ShadeTree key={`c${i}`} x={x} z={z} s={1.4} seed={`ct${i}`} />; })}
    {Array.from({ length: 26 }, (_, i) => { const x = -95 + i * 7.5 + random(`dtx${i}`) * 3, z = 14 + random(`dtz${i}`) * 10; return <ShadeTree key={`d${i}`} x={x} z={z} s={1.3} seed={`dt${i}`} />; })}
    {Array.from({ length: 9 }, (_, i) => {
      const walls = ["#e8dcc0", "#d9b07a", "#f1ece0", "#cfd8dc", "#f0d7a8"], roofs = ["#2f6db0", "#b5382d", "#3f8a54"];
      return <HillHouse key={`h${i}`} x={-60 + i * 15 + random(`hx${i}`) * 4} z={-42 - random(`hz${i}`) * 5} w={7} d={6} h={6} wall={walls[i % 5]!} roof={roofs[i % 3]!} yaw={(random(`hy${i}`) - 0.5) * 0.3} />;
    })}
    <Figure at={[ZZ.P1[0] - 1, ZZ.P1[1] - 0.3, ZZ.P1[2] + 1.6]} yaw={-0.6} shirt="#7a3b2e" pants="#2b2f36" />
    <Figure at={[2, ROAD_Y + 0.05, ROAD_Z + 2.2]} yaw={0.4} shirt="#d7a52f" pants="#3b3a36" cap="#7b2d2d" />
    <Figure at={[3, ROAD_Y + 0.05, ROAD_Z + 2.1]} yaw={0.6} shirt="#2f6db0" pants="#2b2f36" s={0.75} />
    <FarHills />
  </group>
);

// =========================================================================================================
// 4. The Chenab rail bridge: a two-rib steel arch, 467 m span, its deck 359 m above the river bed (Ministry of
//    Railways), over a steep rock gorge; the Eiffel Tower (330 m) standing on the same river bed between the ribs.
//    x along the bridge, y up from the river bed, z along the river.
// =========================================================================================================

export const CH = { deck: 359, span: 467, spring: 120, crown: 345, eiffel: 330 };
/** the arch's lower and upper chord heights at x */
export const archLow = (x: number) => { const u = x / (CH.span / 2); return CH.spring + (CH.crown - 14 - CH.spring) * (1 - u * u); };
const ribDepth = (x: number) => 12 + 10 * (Math.abs(x) / (CH.span / 2)) ** 2;
export const archHigh = (x: number) => archLow(x) + ribDepth(x);
const ribZ = (x: number) => 9 + 16 * (Math.abs(x) / (CH.span / 2)) ** 2;
/** the gorge: ground height at (x, z), a narrow river floor and steep rock walls */
export function gorge(x: number, z: number): number {
  const xc = x - 60 * Math.sin(z * 0.0022) + 0.00004 * z * z;
  const a = Math.abs(xc);
  if (a < 30) return -2;
  const b = a - 30;
  const n = (6 * Math.sin(x * 0.02 + z * 0.013) + 3 * Math.sin(x * 0.07 - z * 0.05)) * Math.min(1, b / 40);
  return Math.min(1500, 1.45 * b - 0.0002 * b * b + n) - 2;
}

type Member = { a: V3; b: V3; w: number };
const UNIT = new THREE.BoxGeometry(1, 1, 1);
const XAX = new THREE.Vector3(1, 0, 0);
function memberMatrix(m: Member): THREE.Matrix4 {
  const a = new THREE.Vector3(...m.a), b = new THREE.Vector3(...m.b);
  const d = b.clone().sub(a);
  const len = Math.max(0.01, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(XAX, d.normalize());
  return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(len + m.w * 0.4, m.w, m.w));
}
export const Members: React.FC<{ list: Member[]; material: THREE.Material }> = ({ list, material }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const mats = useMemo(() => list.map(memberMatrix), [list]);
  useLayoutEffect(() => {
    const im = ref.current; if (!im) return;
    mats.forEach((x, i) => im.setMatrixAt(i, x));
    im.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[UNIT, material, list.length]} castShadow receiveShadow frustumCulled={false} />;
};

const ARCH_MEMBERS: Member[] = (() => {
  const out: Member[] = [];
  const n = 36, x0 = -CH.span / 2;
  const xs = Array.from({ length: n + 1 }, (_, i) => x0 + (i * CH.span) / n);
  for (const s of [-1, 1]) {
    for (const zs of [-1, 1]) {
      const z = (x: number) => s * ribZ(x) + zs * 3;
      for (let i = 0; i < n; i++) {
        const xa = xs[i]!, xb = xs[i + 1]!;
        out.push({ a: [xa, archLow(xa), z(xa)], b: [xb, archLow(xb), z(xb)], w: 3.2 });
        out.push({ a: [xa, archHigh(xa), z(xa)], b: [xb, archHigh(xb), z(xb)], w: 3.0 });
        out.push({ a: [xa, archLow(xa), z(xa)], b: [xa, archHigh(xa), z(xa)], w: 1.4 });
        out.push({ a: i % 2 ? [xa, archLow(xa), z(xa)] : [xa, archHigh(xa), z(xa)], b: i % 2 ? [xb, archHigh(xb), z(xb)] : [xb, archLow(xb), z(xb)], w: 1.2 });
      }
    }
    // ties across each rib's two planes
    for (let i = 0; i <= n; i += 2) {
      const x = xs[i]!;
      out.push({ a: [x, archHigh(x), s * ribZ(x) - 3], b: [x, archHigh(x), s * ribZ(x) + 3], w: 1 });
    }
  }
  // bracing between the two ribs
  for (let i = 0; i < n; i += 2) {
    const xa = xs[i]!, xb = xs[i + 2]!;
    out.push({ a: [xa, archHigh(xa), -ribZ(xa)], b: [xb, archHigh(xb), ribZ(xb)], w: 1.1 });
    out.push({ a: [xa, archHigh(xa), ribZ(xa)], b: [xb, archHigh(xb), -ribZ(xb)], w: 1.1 });
    out.push({ a: [xa, archHigh(xa), -ribZ(xa)], b: [xa, archHigh(xa), ribZ(xa)], w: 1.2 });
  }
  // steel trestle posts from the arch up to the deck, cross-braced
  for (let x = -CH.span / 2 + 22; x <= CH.span / 2 - 20; x += 25) {
    const y0 = archHigh(x), y1 = CH.deck - 6;
    if (y1 - y0 < 4) continue;
    for (const s of [-1, 1]) out.push({ a: [x, y0, s * Math.min(6.5, ribZ(x))], b: [x, y1, s * 6.5], w: 2.4 });
    const lv = Math.max(1, Math.round((y1 - y0) / 22));
    for (let k = 0; k <= lv; k++) {
      const y = y0 + ((y1 - y0) * k) / lv;
      out.push({ a: [x, y, -6.5], b: [x, y, 6.5], w: 0.9 });
      if (k < lv) out.push({ a: [x, y, -6.5], b: [x, y + (y1 - y0) / lv, 6.5], w: 0.6 });
    }
  }
  return out;
})();

/** the deck: a steel truss girder with the track on top, from x0 to x1 */
const DECK_MEMBERS: Member[] = (() => {
  const out: Member[] = [];
  const top = CH.deck - 1, bot = CH.deck - 9;
  for (let x = -720; x < 720; x += 12) {
    for (const z of [-6.5, 6.5]) {
      out.push({ a: [x, top, z], b: [x + 12, top, z], w: 1.4 });
      out.push({ a: [x, bot, z], b: [x + 12, bot, z], w: 1.4 });
      out.push({ a: [x, bot, z], b: [x, top, z], w: 0.8 });
      out.push({ a: [x, (x / 12) % 2 ? bot : top, z], b: [x + 12, (x / 12) % 2 ? top : bot, z], w: 0.7 });
    }
  }
  return out;
})();

function rockTex() {
  return canvasTex("ch-rock", 1024, 1024, (g) => {
    g.fillStyle = "#8a7a66"; g.fillRect(0, 0, 1024, 1024);
    speckle(g, "cr1", 1024, 1024, 500, ["#6d604f", "#a39079", "#7a6a56", "#5e5546"], 20, 80, 0.3);
    speckle(g, "cr2", 1024, 1024, 9000, ["#5b5143", "#b3a28a", "#6f6352"], 1, 3, 0.5);
    speckle(g, "cr3", 1024, 1024, 900, ["#56683a", "#4a5a30", "#687a44"], 4, 16, 0.55);
  }, [26, 26]);
}

export const ChenabWorld: React.FC = () => {
  const ground = useMemo(() => {
    const g = new THREE.PlaneGeometry(2600, 2600, 260, 260);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position!;
    const col: number[] = [];
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const y = gorge(x, z);
      p.setY(i, y);
      // walls run along z: map the rock along z and up the wall so it never smears
      g.attributes.uv!.setXY(i, (z + 1300) / 2600, (y + Math.abs(x) * 0.35) / 2600);
      const n = Math.sin(x * 0.013 + z * 0.021) + Math.sin(x * 0.041 - z * 0.017) * 0.6;
      const band = 0.9 + 0.1 * Math.sin(y * 0.09 + Math.sin(z * 0.004) * 3);
      c.set(n > 0.55 ? "#7f8e5a" : n < -0.8 ? "#9a8c78" : "#ffffff").multiplyScalar(band);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const rock = useMemo(() => new THREE.MeshStandardMaterial({ map: rockTex(), vertexColors: true, roughness: 1, color: "#c2b6a2", flatShading: false }), []);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a4b3a", roughness: 0.5, metalness: 0.4 }), []);
  const deckSteel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6f7478", roughness: 0.5, metalness: 0.45 }), []);
  const pier = std("#c8c1b2", 0.9);
  const piers = [-640, -590, -540, -490, -440, -390, -340, -290, 280, 330, 380, 430, 480, 530, 580, 630];
  return (
    <group>
      <mesh geometry={ground} material={rock} receiveShadow castShadow />
      <mesh rotation-x={-Math.PI / 2} position={[0, 2.5, 0]} material={std("#2f6a66", 0.12, 0.2)} receiveShadow><planeGeometry args={[3000, 3000]} /></mesh>
      <Members list={ARCH_MEMBERS} material={steel} />
      <Members list={DECK_MEMBERS} material={deckSteel} />
      <mesh position={[0, CH.deck - 0.6, 0]} receiveShadow castShadow material={std("#9b968c", 0.9)}><boxGeometry args={[1440, 1.2, 14]} /></mesh>
      {/* concrete piers of the approach viaducts */}
      {piers.map((x) => {
        const y0 = Math.min(gorge(x, -8), gorge(x, 8)) - 6, h = CH.deck - 9 - y0;
        return h > 2 ? <mesh key={x} position={[x, y0 + h / 2, 0]} castShadow receiveShadow material={pier}><BevelGeometry args={[11, h, 16]} /></mesh> : null;
      })}
      {/* the arch's springing blocks on the rock */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * (CH.span / 2 + 4), archLow(CH.span / 2) - 8, 0]} castShadow material={std("#bcb4a5", 0.9)}><BevelGeometry args={[30, 30, 70]} /></mesh>)}
      {/* a train on the deck: eight white coaches with a blue window band */}
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[-150 + i * 23, CH.deck, -2.4]}>
          <mesh position={[0, 2.3, 0]} castShadow material={std("#f1f2f0", 0.4, 0.2)}><BevelGeometry args={[22.4, 3.6, 3.2]} /></mesh>
          <mesh position={[0, 2.8, 0]} material={std("#23324a", 0.2, 0.4)}><boxGeometry args={[21.6, 0.9, 3.22]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** the Eiffel Tower to scale (330 m to the tip): four lattice legs curving in from a 125 m square to the second
 * floor, one tapering shaft above, the floors at 57 m, 116 m and 276 m, the big arches between the legs */
function latticeTex() {
  return canvasTex("eiffel-lattice", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = "#ffffff"; g.lineWidth = 14; g.strokeRect(0, 0, 256, 256);
    g.lineWidth = 7;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 256); g.moveTo(256, 0); g.lineTo(0, 256); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
  }, undefined, false);
}
const halfW = (y: number) => {
  const pts: [number, number][] = [[0, 62.5], [57, 37], [116, 20], [180, 12.5], [276, 5], [300, 3], [330, 0.8]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [y0, w0] = pts[i]!, [y1, w1] = pts[i + 1]!;
    if (y <= y1) return w0 + (w1 - w0) * ((y - y0) / (y1 - y0));
  }
  return 0.8;
};
/** a square frustum skin from y0 to y1 centred at (cx, cz), half-widths from a function, lattice-textured */
function frustum(y0: number, y1: number, hw: (y: number) => number, cx: (y: number) => number, cz: (y: number) => number, steps: number): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]];
  let vi = 0;
  for (let f = 0; f < 4; f++) {
    const [ax, az] = corners[f] as [number, number], [bx, bz] = corners[f + 1] as [number, number];
    for (let i = 0; i <= steps; i++) {
      const y = y0 + ((y1 - y0) * i) / steps, w = hw(y);
      pos.push(cx(y) + ax * w, y, cz(y) + az * w, cx(y) + bx * w, y, cz(y) + bz * w);
      const v = (y - y0) / 7;
      uv.push(0, v, Math.max(1, Math.round((2 * w) / 7)), v);
      if (i < steps) idx.push(vi, vi + 1, vi + 3, vi, vi + 3, vi + 2);
      vi += 2;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export const Eiffel: React.FC<{ at: V3 }> = ({ at }) => {
  const iron = "#5a4636";
  const lattice = useMemo(() => new THREE.MeshStandardMaterial({ color: iron, roughness: 0.6, metalness: 0.3, alphaMap: latticeTex(), alphaTest: 0.4, side: THREE.DoubleSide }), []);
  const solid = std(iron, 0.6, 0.3);
  const geos = useMemo(() => {
    const legs: THREE.BufferGeometry[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      // each leg: its outer corner on the tower's outline, its width shrinking 22 m -> 9 m by the second floor
      const lw = (y: number) => 11 - (y / 116) * 6.5;
      const c = (s: number) => (y: number) => s * (halfW(y) - lw(y));
      legs.push(frustum(0, 118, lw, c(sx), c(sz), 14));
    }
    const shaft = frustum(116, 300, halfW, () => 0, () => 0, 24);
    return { legs, shaft };
  }, []);
  return (
    <group position={at}>
      {geos.legs.map((g, i) => <mesh key={i} geometry={g} material={lattice} castShadow />)}
      <mesh geometry={geos.shaft} material={lattice} castShadow />
      {/* the floors */}
      <mesh position={[0, 57, 0]} castShadow material={solid}><boxGeometry args={[2 * 38, 6, 2 * 38]} /></mesh>
      <mesh position={[0, 61, 0]} material={lattice}><boxGeometry args={[2 * 36.5, 3, 2 * 36.5]} /></mesh>
      <mesh position={[0, 116, 0]} castShadow material={solid}><boxGeometry args={[2 * 21, 4, 2 * 21]} /></mesh>
      <mesh position={[0, 276, 0]} castShadow material={solid}><boxGeometry args={[13, 9, 13]} /></mesh>
      <mesh position={[0, 290, 0]} castShadow material={solid}><cylinderGeometry args={[3.2, 4.6, 20, 12]} /></mesh>
      {/* the mast and antennas to the tip, drawn thick enough to be seen from far away */}
      <mesh position={[0, 315, 0]} material={std("#d9d4c8", 0.5, 0.3)}><cylinderGeometry args={[2.2, 3.4, 30, 10]} /></mesh>
      {/* the arches between the legs under the first floor */}
      {[0, 1, 2, 3].map((k) => (
        <group key={k} rotation-y={(k * Math.PI) / 2}>
          <mesh position={[0, 20, 49]} castShadow material={solid}><torusGeometry args={[33, 1.3, 6, 40, Math.PI]} /></mesh>
        </group>
      ))}
    </group>
  );
};
