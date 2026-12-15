// Haji Ali and the tide (first made for v-20261215-71): Mumbai's shore at Mahalaxmi in the morning sun (a sea wall, the
// promenade and the city's towers behind), a narrow stone causeway that runs straight out across the rock flats to a
// small rock islet, and the white Haji Ali dargah on it (a plinth, an arcaded hall, a white onion dome on a drum, corner
// chhatris, a tall minaret and an arched gate facing the path). The Arabian Sea is a moving surface whose height is the
// tide (`level`, metres; the path's top is at PATH_Y): it creeps over the rock flats, climbs the kerbs and closes over the
// paving, the stones darken wet as it passes (`wet`), foam runs along the edges where the water meets the path, and waves
// wash over in a `surge`. Pilgrims walk the path (toward the dargah or hurrying back). A pale daytime Moon hangs in the
// sky. For the reason: the Earth in space with its blue water layer that stretches into two bulges toward and away from
// the Moon (`bulge`), the planet turning under it (`spin`), a Mumbai pin on India's west coast that rides into the bulge.
// Units: metres, y up; the shore is at x < 0, the causeway runs along +x to the islet. Pure functions of their props; no
// figure is typed here (the board's and the callout's text come from the beat's params).
import React, { useLayoutEffect, useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** a decaying kick after the frame `hit` (0 before it) */
const kick = (f: number, hit: number | undefined, len = 24) => (hit === undefined || f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI) * (1 - (f - hit) / len));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** the morning sun from the east, over the city behind the shore */
export const HA_SUN: V3 = [-34, 22, 18];
export const HA_FOG = { near: 160, far: 560 };
export const HA_FOG_COLOR = "#d9e2e6";

/** the causeway: from the sea wall (x = 0) to the islet's steps */
export const HA = {
  pathY: 0.6,
  pathW: 5.5,
  pathEnd: 478,
  islet: 525,
  rockY: -0.45,
  /** the tide's heights used by the beats (metres) */
  low: -0.75,
  mid: 0.2,
  high: 1.45,
  gate: [497, 3.6, 0] as V3,
  dome: [532, 20.5, 0] as V3,
  minaret: [514, 0, -10] as V3,
};
export const PATH_Y = HA.pathY;

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.6, metal = 0.02, extra?: (m: THREE.MeshStandardMaterial) => void): THREE.Material {
  const k = `ha${key}|${color}|${rough}|${metal}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  extra?.(m);
  const out = finish(m);
  matCache.set(k, out);
  return out;
}
function basic(color: string, opacity = 1, fog = true): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `hab${color}|${o}|${fog}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide, fog });
  matCache.set(k, m);
  return m;
}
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
  if (texCache.size > 200) texCache.clear();
  texCache.set(key, t);
  return t;
}
function fitFont(g: CanvasRenderingContext2D, text: string, max: number, size: number, min = 24): void {
  let s = size;
  g.font = `bold ${s}px Poppins, Arial, sans-serif`;
  while (s > min && g.measureText(text).width > max) { s -= 4; g.font = `bold ${s}px Poppins, Arial, sans-serif`; }
}

// ---- the sea ----------------------------------------------------------------------------------------------

function waveH(x: number, z: number, t: number, chop: number): number {
  return chop * (0.16 * Math.sin(x * 0.09 + t * 0.07) + 0.11 * Math.sin(z * 0.13 - t * 0.05 + x * 0.03) + 0.06 * Math.sin((x - z) * 0.31 + t * 0.16) + 0.035 * Math.sin((x + 2 * z) * 0.7 + t * 0.23));
}

/** the Arabian Sea: a moving surface at the tide's height `level`; `chop` scales the waves; translucent so the
 * stones it covers show through (`opacity`, default 0.88; lower shows a drowned path better) */
export const HajiSea: React.FC<{ f: number; level: number; chop?: number; opacity?: number }> = ({ f, level, chop = 1, opacity = 0.88 }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1500, 1000, 300, 200), []);
  const ripple = useMemo(() => canvasTex("ha-ripple", 512, 512, (g) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      g.strokeStyle = random(`hr${i}`) > 0.5 ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.3)";
      g.lineWidth = 1 + random(`hw${i}`) * 2.5;
      const x = random(`hx${i}`) * 512, y = random(`hy${i}`) * 512, l = 10 + random(`hl${i}`) * 36;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke();
    }
  }, [60, 40]), []);
  const tint = useMemo(() => canvasTex("ha-seatint2", 1024, 1024, (g) => {
    g.fillStyle = "#6f9aa6"; g.fillRect(0, 0, 1024, 1024);
    // soft swells, then thin wave crests and troughs drawn as curves
    for (let i = 0; i < 90; i++) { const x = random(`sg${i}`) * 1024, y = random(`sj${i}`) * 1024, r = 40 + random(`sk${i}`) * 120; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, random(`sl${i}`) > 0.5 ? "rgba(30,70,85,0.35)" : "rgba(160,200,210,0.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    for (let i = 0; i < 2600; i++) {
      const v = random(`st${i}`);
      g.strokeStyle = v < 0.45 ? "rgba(18,48,60,0.55)" : v < 0.85 ? "rgba(150,195,205,0.55)" : "rgba(255,255,255,0.75)";
      g.lineWidth = 1.5 + random(`sh${i}`) * 2.5;
      const x = random(`su${i}`) * 1024, y = random(`sv${i}`) * 1024, l = 14 + random(`sw${i}`) * 50;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4 - random(`sq${i}`) * 4, x + l, y); g.stroke();
    }
  }, [70, 46]), []);
  const m = useMemo(() => {
    const s = new THREE.MeshPhysicalMaterial({ map: tint, color: "#3f8597", roughness: 0.5, metalness: 0.02, clearcoat: 0.12, clearcoatRoughness: 0.4, transparent: true, opacity: 0.88, bumpMap: ripple, bumpScale: 0.5 });
    return s;
  }, [ripple, tint]);
  m.opacity = opacity;
  tint.offset.set((f * 0.0009) % 1, (f * 0.0005) % 1);
  ripple.offset.set((f * 0.0011) % 1, (f * 0.0007) % 1);
  useLayoutEffect(() => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + 250, z = -pos.getY(i);
      pos.setZ(i, waveH(x, z, f, chop));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }, [geo, f, chop]);
  return <mesh geometry={geo} material={m} rotation-x={-Math.PI / 2} position={[250, level, 0]} receiveShadow />;
};

/** white foam where the water meets something at height `edgeY`: strips along both sides of the path that show while the
 * sea is near the paving, and a ring round the islet's rock */
export const Foam: React.FC<{ f: number; level: number; x0?: number; x1?: number; hit?: number }> = ({ f, level, x0 = 0, x1 = HA.pathEnd, hit }) => {
  const burst = kick(f, hit, 30);
  const near = clamp01(1 - Math.abs(level - (PATH_Y - 0.1)) / 0.7 + burst);
  const over = level > PATH_Y + 0.05;
  const strips = useMemo(() => Array.from({ length: 48 }, (_, i) => ({ x: x0 + ((x1 - x0) * (i + random(`fx${i}`) * 0.6)) / 48, len: 4 + random(`fl${i}`) * 7, s: random(`fs${i}`) })), [x0, x1]);
  return (
    <group>
      {near > 0.05 && strips.map((s, i) => {
        const o = near * (0.45 + 0.45 * Math.sin(f * 0.11 + s.s * 9));
        const zOff = HA.pathW / 2 + 0.25 + (over ? -0.6 : 0.3) + Math.sin(f * 0.07 + i) * 0.25;
        return [-1, 1].map((side) => (
          <mesh key={`${i}${side}`} rotation-x={-Math.PI / 2} position={[s.x, level + 0.06, side * zOff]} material={basic("#f4f8f8", q(o, 10))}>
            <planeGeometry args={[s.len, 0.55 + s.s * 0.5]} />
          </mesh>
        ));
      })}
      {/* the surf round the islet */}
      {Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * TAU, r = 41 + Math.sin(f * 0.09 + i * 1.3) * 1.2 + burst * 4;
        return <mesh key={`r${i}`} rotation-x={-Math.PI / 2} rotation-z={a} position={[HA.islet + Math.cos(a) * r, level + 0.08, Math.sin(a) * r * 0.82]} material={basic("#f6fafa", q(0.4 + 0.35 * Math.sin(f * 0.13 + i) + burst * 0.5, 10))}><planeGeometry args={[1.2 + burst * 2, 7]} /></mesh>;
      })}
    </group>
  );
};

// ---- the ground: rock flats, the shore, the city ---------------------------------------------------------

export const RockFlats: React.FC = () => {
  const tex = useMemo(() => canvasTex("ha-rock", 1024, 1024, (g) => {
    g.fillStyle = "#4b4740"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 260; i++) {
      const x = random(`rk${i}`) * 1024, y = random(`rl${i}`) * 1024, r = 12 + random(`rm${i}`) * 60;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const v = random(`rn${i}`);
      gr.addColorStop(0, v < 0.3 ? "rgba(46,70,60,0.8)" : v < 0.6 ? "rgba(98,92,80,0.7)" : "rgba(30,28,26,0.7)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 9000; i++) { const v = 50 + Math.floor(random(`ro${i}`) * 60); g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(random(`rp${i}`) * 1024, random(`rq${i}`) * 1024, 2, 2); }
  }, [40, 20]), []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.05, color: "#9a9690" }), [tex]);
  const boulders = useMemo(() => Array.from({ length: 140 }, (_, i) => ({ x: 6 + random(`bx${i}`) * 470, z: (random(`bz${i}`) > 0.5 ? 1 : -1) * (4.5 + random(`bd${i}`) * 26), s: 0.3 + random(`bs${i}`) * 0.9, r: random(`br${i}`) * TAU })), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[250, HA.rockY, 0]} material={m} receiveShadow><planeGeometry args={[560, 70]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[250, -4, 0]} material={mat("seabed", "#3b4a48", 0.9)}><planeGeometry args={[1500, 1000]} /></mesh>
      {boulders.map((b, i) => <mesh key={i} position={[b.x, HA.rockY + b.s * 0.25, b.z]} rotation={[b.r, b.r * 2, 0]} scale={[b.s * 1.4, b.s * 0.6, b.s]} castShadow receiveShadow material={mat(`bould${i % 3}`, ["#4a463f", "#3e3d38", "#55504a"][i % 3]!, 0.6)}><dodecahedronGeometry args={[1, 0]} /></mesh>)}
    </group>
  );
};

/** the shore: the sea wall, the promenade with its railing and lamps, and Mumbai's towers behind */
export const Shore: React.FC = () => {
  const win = useMemo(() => canvasTex("ha-win", 256, 512, (g) => {
    g.fillStyle = "#cfc8bb"; g.fillRect(0, 0, 256, 512);
    for (let y = 8; y < 512; y += 24) for (let x = 10; x < 256; x += 30) { g.fillStyle = random(`w${x}${y}`) > 0.75 ? "#5d6f7d" : "#3f4d58"; g.fillRect(x, y, 18, 14); }
  }, [1, 1]), []);
  const towers = useMemo(() => Array.from({ length: 46 }, (_, i) => ({ x: -30 - random(`tx${i}`) * 240, z: -260 + i * 11.5 + random(`tz${i}`) * 6, h: 12 + random(`th${i}`) * (random(`tt${i}`) > 0.8 ? 120 : 45), w: 9 + random(`tw${i}`) * 12, c: ["#d8d2c4", "#c9c1b2", "#e2ddd2", "#b9b6ae"][i % 4]! })), []);
  const winM = useMemo(() => new THREE.MeshStandardMaterial({ map: win, roughness: 0.7 }), [win]);
  return (
    <group>
      {/* the land and the sea wall's face */}
      <mesh position={[-160, 1.2, 0]} receiveShadow material={mat("land", "#8f8a7c", 0.9)}><boxGeometry args={[316, 3.6, 1000]} /></mesh>
      <mesh position={[-2.4, 0.2, 0]} castShadow receiveShadow material={mat("wall", "#9d978a", 0.85)}><boxGeometry args={[1.6, 6, 1000]} /></mesh>
      {/* the promenade: pavement, a railing and lamp posts */}
      <mesh position={[-9, 3.05, 0]} receiveShadow material={mat("prom", "#b8afa0", 0.8)}><boxGeometry args={[14, 0.1, 1000]} /></mesh>
      <mesh position={[-2.2, 4.05, 0]} material={mat("rail", "#e7e3da", 0.5, 0.2)}><boxGeometry args={[0.08, 0.08, 1000]} /></mesh>
      {Array.from({ length: 40 }, (_, i) => <mesh key={i} position={[-2.2, 3.6, -300 + i * 15]} material={mat("rail", "#e7e3da", 0.5, 0.2)}><boxGeometry args={[0.1, 1, 0.1]} /></mesh>)}
      {Array.from({ length: 16 }, (_, i) => (
        <group key={`l${i}`} position={[-4, 3.1, -300 + i * 40]}>
          <mesh position={[0, 3.5, 0]} material={mat("lamp", "#3a3d40", 0.4, 0.6)}><cylinderGeometry args={[0.09, 0.12, 7, 8]} /></mesh>
          <mesh position={[0.5, 7, 0]} material={mat("lamph", "#f2efe6", 0.3)}><boxGeometry args={[1.0, 0.2, 0.35]} /></mesh>
        </group>
      ))}
      {/* the road and the towers of the city behind */}
      <mesh position={[-24, 3.02, 0]} receiveShadow material={mat("road", "#55575a", 0.85)}><boxGeometry args={[14, 0.06, 1000]} /></mesh>
      {towers.map((t, i) => (
        <mesh key={`t${i}`} position={[t.x, 3 + t.h / 2, t.z]} castShadow receiveShadow material={i % 3 ? winM : mat(`tw${i % 4}`, t.c, 0.8)}>
          <boxGeometry args={[t.w, t.h, t.w * 0.8]} />
        </mesh>
      ))}
      {/* trees along the promenade */}
      {Array.from({ length: 30 }, (_, i) => <mesh key={`p${i}`} position={[-15, 6 + random(`py${i}`), -290 + i * 20 + random(`pz${i}`) * 6]} castShadow material={mat(`leaf${i % 2}`, i % 2 ? "#4f6e3a" : "#5c7a42", 0.9)}><icosahedronGeometry args={[2.8 + random(`ps${i}`), 1]} /></mesh>)}
    </group>
  );
};

// ---- the causeway ------------------------------------------------------------------------------------------

function pavingTex(): THREE.CanvasTexture {
  return canvasTex("ha-paving", 512, 512, (g) => {
    g.fillStyle = "#a59f93"; g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
      const off = r % 2 ? 64 : 0, v = 140 + Math.floor(random(`pv${r}${c}`) * 40);
      g.fillStyle = `rgb(${v},${v - 6},${v - 16})`;
      g.fillRect(c * 128 + off + 3, r * 64 + 3, 122, 58);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,55,48,${0.08 + random(`pd${r}${c}${i}`) * 0.12})`; g.fillRect(c * 128 + off + random(`pe${r}${c}${i}`) * 122, r * 64 + random(`pf${r}${c}${i}`) * 58, 4, 3); }
    }
  }, [1.4, 120]);
}

/** the stone causeway from the sea wall to the islet: paving, low kerbs, its footing on the rock flats; `wet` 0..1
 * darkens and glazes the stones (behind a wet front at `wetX`: stones at x < wetX are wet) */
export const Causeway: React.FC<{ wet?: number; wetX?: number }> = ({ wet = 0, wetX = HA.pathEnd + 10 }) => {
  const tex = useMemo(() => pavingTex(), []);
  const w = q(wet, 8);
  const dry = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), [tex]);
  const wetM = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, color: "#77736c", roughness: 0.22, metalness: 0.05 }), [tex]);
  wetM.color.set(new THREE.Color("#ffffff").lerp(new THREE.Color("#6a665f"), w));
  wetM.roughness = 0.9 - 0.65 * w;
  const L = HA.pathEnd;
  const split = Math.max(0, Math.min(L, wetX));
  return (
    <group>
      {/* the footing: a dark stone bank under the paving */}
      <mesh position={[L / 2, (PATH_Y + HA.rockY) / 2 - 0.1, 0]} castShadow receiveShadow material={mat("footing", "#5e5a52", 0.85)}><boxGeometry args={[L, PATH_Y - HA.rockY + 0.2, HA.pathW + 1.2]} /></mesh>
      {split > 0 && (
        <mesh position={[split / 2, PATH_Y + 0.01, 0]} rotation-x={-Math.PI / 2} material={wetM} receiveShadow>
          <planeGeometry args={[split, HA.pathW]} />
        </mesh>
      )}
      {split < L && (
        <mesh position={[(split + L) / 2, PATH_Y + 0.01, 0]} rotation-x={-Math.PI / 2} material={dry} receiveShadow>
          <planeGeometry args={[L - split, HA.pathW]} />
        </mesh>
      )}
      {[-1, 1].map((s) => <mesh key={s} position={[L / 2, PATH_Y + 0.12, s * (HA.pathW / 2 + 0.15)]} castShadow receiveShadow material={mat("kerb", "#8a857a", 0.8)}><BevelGeometry args={[L, 0.3, 0.32]} /></mesh>)}
    </group>
  );
};

// ---- the islet and the dargah -----------------------------------------------------------------------------

function archShape(w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  const r = w / 2;
  s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.lineTo(-r, 0);
  return s;
}

const Arches: React.FC<{ n: number; span: number; w: number; h: number; y: number; at: V3; yaw: number }> = ({ n, span, w, h, y, at, yaw }) => {
  const geo = useMemo(() => new THREE.ShapeGeometry(archShape(w, h), 12), [w, h]);
  return (
    <group position={at} rotation-y={yaw}>
      {Array.from({ length: n }, (_, i) => {
        const x = -span / 2 + (span * (i + 0.5)) / n;
        return (
          <group key={i} position={[x, y, 0.02]}>
            <mesh geometry={geo} material={mat("archin", "#6f6a60", 0.9)} />
            {/* a marble jali screen in the lower part of the arch: a lattice of bars */}
            {Array.from({ length: 5 }, (_, j) => <mesh key={`v${j}`} position={[-w / 2 + (w * (j + 0.5)) / 5, (h - w / 2) * 0.45, 0.03]} material={mat("jali", "#ece6da", 0.5)}><boxGeometry args={[0.07, (h - w / 2) * 0.9, 0.04]} /></mesh>)}
            {Array.from({ length: 6 }, (_, j) => <mesh key={`h${j}`} position={[0, ((h - w / 2) * (j + 0.5)) / 6, 0.03]} material={mat("jali", "#ece6da", 0.5)}><boxGeometry args={[w * 0.96, 0.07, 0.04]} /></mesh>)}
            <mesh position={[0, h - w / 2, 0.05]} material={mat("archrim", "#d9d1c2", 0.5)}><torusGeometry args={[w / 2, 0.08, 6, 20, Math.PI]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** an onion dome (lathe) of height `h` and widest radius `r` */
const Onion: React.FC<{ r: number; h: number; at: V3; color?: string }> = ({ r, h, at, color = "#f6f3ec" }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const rad = t < 0.45 ? r * (0.82 + 0.18 * Math.sin((t / 0.45) * Math.PI * 0.5)) : r * Math.pow(Math.cos(((t - 0.45) / 0.55) * Math.PI * 0.5), 1.35) * (1 - 0.06 * (t - 0.45));
      pts.push(new THREE.Vector2(Math.max(0.02, rad), t * h));
    }
    return new THREE.LatheGeometry(pts, 40);
  }, [r, h]);
  return (
    <group position={at}>
      <mesh geometry={geo} castShadow receiveShadow material={mat("marble", color, 0.35)} />
      <mesh position={[0, h + 0.6, 0]} material={mat("finial", "#d9b45a", 0.3, 0.8)}><cylinderGeometry args={[0.06, 0.14, 1.6, 8]} /></mesh>
      <mesh position={[0, h + 1.5, 0]} material={mat("finial", "#d9b45a", 0.3, 0.8)}><sphereGeometry args={[0.18, 10, 8]} /></mesh>
    </group>
  );
};

const Chhatri: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    {[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].map(([x, z], i) => <mesh key={i} position={[x!, 0.8, z!]} castShadow material={mat("marble", "#f6f3ec", 0.35)}><cylinderGeometry args={[0.12, 0.12, 1.6, 8]} /></mesh>)}
    <mesh position={[0, 1.7, 0]} castShadow material={mat("marble", "#f6f3ec", 0.35)}><boxGeometry args={[1.9, 0.25, 1.9]} /></mesh>
    <Onion r={0.9} h={1.6} at={[0, 1.8, 0]} />
  </group>
);

/** the rock islet and the white dargah on it: plinth, arcaded hall, the dome on its drum, chhatris, minaret, gate */
export const Dargah: React.FC = () => {
  const rocks = useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const a = (i / 70) * TAU + random(`ia${i}`) * 0.1, r = 30 + random(`ir${i}`) * 9;
    return { p: [HA.islet + Math.cos(a) * r, -0.6 + random(`iy${i}`) * 1.4, Math.sin(a) * r * 0.82] as V3, s: 2.2 + random(`is${i}`) * 2.8, rot: random(`it${i}`) * TAU };
  }), []);
  const X = HA.islet + 7;
  return (
    <group>
      {/* the rock under it */}
      <mesh position={[HA.islet, -1.2, 0]} scale={[1, 0.11, 0.82]} castShadow receiveShadow material={mat("islet", "#4c4841", 0.75)}><sphereGeometry args={[36, 32, 16]} /></mesh>
      {rocks.map((r, i) => <mesh key={i} position={r.p} rotation={[r.rot, r.rot * 1.7, 0]} scale={[r.s, r.s * 0.6, r.s]} castShadow receiveShadow material={mat(`irk${i % 3}`, ["#4a463f", "#3f3c36", "#58534b"][i % 3]!, 0.6)}><dodecahedronGeometry args={[1, 0]} /></mesh>)}
      {/* the plinth and the courtyard */}
      <mesh position={[HA.islet + 2, 2.6, 0]} castShadow receiveShadow material={mat("plinth", "#e3ddd0", 0.6)}><BevelGeometry args={[58, 2.2, 44]} /></mesh>
      {/* steps from the causeway up to the gate */}
      {Array.from({ length: 6 }, (_, i) => <mesh key={`s${i}`} position={[HA.pathEnd + 1 + i * 1.3, PATH_Y + 0.25 + i * 0.4, 0]} castShadow receiveShadow material={mat("step", "#c9c2b4", 0.7)}><boxGeometry args={[1.4, 0.5 + i * 0.8, HA.pathW + 1]} /></mesh>)}
      {/* the arcaded hall */}
      <mesh position={[X, 3.7 + 4.5, 0]} castShadow receiveShadow material={mat("marble", "#f6f3ec", 0.35)}><BevelGeometry args={[24, 9, 20]} /></mesh>
      <mesh position={[X, 12.45, 0]} castShadow material={mat("marble", "#f6f3ec", 0.35)}><boxGeometry args={[25, 0.5, 21]} /></mesh>
      {/* mouldings and a crenellated parapet */}
      {[4.0, 10.6].map((y) => <mesh key={y} position={[X, y, 0]} castShadow material={mat("band", "#d9d2c4", 0.55)}><boxGeometry args={[24.4, 0.28, 20.4]} /></mesh>)}
      {Array.from({ length: 22 }, (_, i) => [-1, 1].map((sd) => <mesh key={`cz${i}${sd}`} position={[X - 11.5 + i * (23 / 21), 13.05, sd * 10.3]} castShadow material={mat("marble", "#f6f3ec", 0.35)}><boxGeometry args={[0.5, 0.7, 0.3]} /></mesh>))}
      {Array.from({ length: 18 }, (_, i) => <mesh key={`cx${i}`} position={[X - 12.3, 13.05, -9 + i * (18 / 17)]} castShadow material={mat("marble", "#f6f3ec", 0.35)}><boxGeometry args={[0.3, 0.7, 0.5]} /></mesh>)}
      <Arches n={5} span={22} w={2.6} h={5.6} y={4.2} at={[X - 12.02, 0, 0]} yaw={-Math.PI / 2} />
      <Arches n={5} span={22} w={2.6} h={5.6} y={4.2} at={[X, 0, 10.02]} yaw={0} />
      <Arches n={5} span={22} w={2.6} h={5.6} y={4.2} at={[X, 0, -10.02]} yaw={Math.PI} />
      {/* the drum and the dome */}
      <mesh position={[X, 13.9, 0]} castShadow material={mat("marble", "#f6f3ec", 0.35)}><cylinderGeometry args={[4.6, 4.8, 2.4, 32]} /></mesh>
      <Onion r={5.4} h={7.4} at={[X, 15.1, 0]} />
      {[[-11, -9], [11, -9], [-11, 9], [11, 9]].map(([dx, dz], i) => <Chhatri key={i} at={[X + dx!, 12.7, dz!]} />)}
      {/* the minaret */}
      <group position={HA.minaret}>
        <mesh position={[0, 3.7 + 11, 0]} castShadow material={mat("marble", "#f6f3ec", 0.35)}><cylinderGeometry args={[1.25, 1.7, 22, 8]} /></mesh>
        {[12, 20.5].map((y) => <mesh key={y} position={[0, 3.7 + y, 0]} castShadow material={mat("marble", "#f6f3ec", 0.35)}><cylinderGeometry args={[2.1, 1.8, 0.5, 8]} /></mesh>)}
        <mesh position={[0, 3.7 + 23, 0]} castShadow material={mat("marble", "#f6f3ec", 0.35)}><cylinderGeometry args={[1.0, 1.25, 2.4, 8]} /></mesh>
        <Onion r={1.25} h={1.9} at={[0, 3.7 + 24.2, 0]} />
      </group>
      {/* the gate facing the causeway */}
      <group position={[HA.gate[0], 3.7, 0]}>
        <mesh position={[0, 5.5, 0]} castShadow receiveShadow material={mat("marble", "#f6f3ec", 0.35)}><BevelGeometry args={[3, 11, 10]} /></mesh>
        <Arches n={1} span={6} w={5} h={8.5} y={0} at={[-1.52, 0, 0]} yaw={-Math.PI / 2} />
        <Chhatri at={[0, 11, -3.8]} s={0.8} />
        <Chhatri at={[0, 11, 3.8]} s={0.8} />
      </group>
    </group>
  );
};

// ---- people -------------------------------------------------------------------------------------------------

const SHIRTS = ["#f2f0ea", "#2f6f73", "#b8442f", "#e3b23c", "#5b4a8a", "#ffffff", "#7a9a3a", "#c76a8a"];

/** a pilgrim walking along +x (yaw turns them), legs and arms swinging with the stride phase `ph` */
export const Walker: React.FC<{ at: V3; yaw?: number; ph: number; shirt?: string; s?: number; head?: string }> = ({ at, yaw = 0, ph, shirt = SHIRTS[0]!, s = 1, head = "#2a1d16" }) => {
  const sw = Math.sin(ph) * 0.45;
  const bob = Math.abs(Math.cos(ph)) * 0.04;
  return (
    <group position={[at[0], at[1] + bob, at[2]]} rotation-y={yaw} scale={s}>
      {[-1, 1].map((side) => (
        <group key={side} position={[0, 0.9, side * 0.11]} rotation-z={side * sw}>
          <mesh position={[0, -0.45, 0]} castShadow material={mat("trouser", "#3b3a3e", 0.8)}><cylinderGeometry args={[0.075, 0.065, 0.9, 8]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.22, 0]} castShadow material={mat(`shirt${shirt}`, shirt, 0.85)}><capsuleGeometry args={[0.19, 0.45, 4, 10]} /></mesh>
      {[-1, 1].map((side) => (
        <group key={`a${side}`} position={[0, 1.45, side * 0.24]} rotation-z={-side * sw * 0.8}>
          <mesh position={[0, -0.3, 0]} castShadow material={mat(`shirt${shirt}`, shirt, 0.85)}><cylinderGeometry args={[0.05, 0.045, 0.6, 6]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.66, 0]} castShadow material={mat("skin", "#a8734f", 0.6)}><sphereGeometry args={[0.12, 14, 12]} /></mesh>
      <mesh position={[-0.01, 1.71, 0]} castShadow material={mat(`hair${head}`, head, 0.7)}><sphereGeometry args={[0.122, 14, 8, 0, TAU, 0, Math.PI / 2]} /></mesh>
    </group>
  );
};

export type Crowd = { x: number; z: number; dir: 1 | -1; speed: number; ph: number; shirt: string; head: string };
/** a seeded crowd of pilgrims spread along the causeway between x0 and x1 */
export function pilgrims(n: number, x0: number, x1: number, seed: string): Crowd[] {
  return Array.from({ length: n }, (_, i) => ({
    x: x0 + (x1 - x0) * ((i + random(`${seed}x${i}`) * 0.8) / n),
    z: (random(`${seed}z${i}`) - 0.5) * (HA.pathW - 1.4),
    dir: random(`${seed}d${i}`) > 0.82 ? -1 : 1,
    speed: 0.036 + random(`${seed}s${i}`) * 0.014,
    ph: random(`${seed}p${i}`) * TAU,
    shirt: SHIRTS[i % SHIRTS.length]!,
    head: random(`${seed}h${i}`) > 0.7 ? "#e8e2d4" : "#20160f",
  }));
}

/** the crowd on the path at frame `f`; `back` 0..1 turns everyone round toward the shore and hurries them */
export const Pilgrims: React.FC<{ crowd: Crowd[]; f: number; back?: number; backAt?: number; hit?: number }> = ({ crowd, f, back = 0, backAt = 0, hit }) => (
  <group>
    {crowd.map((c, i) => {
      const t0 = Math.min(f, backAt);
      const t1 = Math.max(0, f - backAt);
      const turned = back > 0.5;
      const x = c.x + c.dir * c.speed * t0 + (turned ? -c.speed * 1.6 * t1 : c.dir * c.speed * t1);
      const yaw = turned ? Math.PI : c.dir > 0 ? 0 : Math.PI;
      const ph = c.ph + f * (turned ? 0.42 : 0.28);
      if (x < 1 || x > HA.pathEnd - 1) return null;
      const hop = 0.22 * kick(f, hit === undefined ? undefined : hit + (i % 5) * 2, 14);
      return <Walker key={i} at={[x, PATH_Y + hop, c.z]} yaw={-yaw + Math.PI / 2 - Math.PI / 2} ph={ph} shirt={c.shirt} head={c.head} />;
    })}
  </group>
);

// ---- the sky ------------------------------------------------------------------------------------------------

function moonTex(): THREE.CanvasTexture {
  return canvasTex("ha-moon", 256, 256, (g) => {
    g.fillStyle = "#eef0f2"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) { const x = random(`mx${i}`) * 256, y = random(`my${i}`) * 256, r = 8 + random(`mr${i}`) * 34; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(150,156,166,0.55)"); gr.addColorStop(1, "rgba(150,156,166,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  });
}

/** a pale daytime Moon in the sky (no fog on it), `glow` brightens it on its word */
export const SkyMoon: React.FC<{ at: V3; r?: number; glow?: number; hit?: number; f?: number }> = ({ at, r = 9, glow = 0, hit, f = 0 }) => {
  const t = useMemo(() => moonTex(), []);
  const k = kick(f, hit, 26);
  const o = q(0.72 + 0.28 * glow + 0.3 * k, 10);
  return (
    <mesh position={at} scale={1 + 0.12 * k}>
      <sphereGeometry args={[r, 32, 24]} />
      <meshBasicMaterial map={t} transparent opacity={o} fog={false} toneMapped={false} />
    </mesh>
  );
};

function cloudPuffTex(seed: string): THREE.CanvasTexture {
  return canvasTex(`ha-puff-${seed}`, 512, 256, (g) => {
    g.clearRect(0, 0, 512, 256);
    for (let i = 0; i < 26; i++) {
      const x = 70 + random(`${seed}x${i}`) * 372, y = 90 + random(`${seed}y${i}`) * 90 - (Math.abs(x - 256) < 120 ? 30 : 0), r = 30 + random(`${seed}r${i}`) * 60;
      const gr = g.createRadialGradient(x, y - r * 0.2, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(232,236,244,0.95)"); gr.addColorStop(0.9, "rgba(190,200,215,0.6)"); gr.addColorStop(1, "rgba(180,190,205,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    const sh = g.createLinearGradient(0, 120, 0, 220); sh.addColorStop(0, "rgba(150,160,178,0)"); sh.addColorStop(1, "rgba(120,130,150,0.75)");
    g.globalCompositeOperation = "source-atop"; g.fillStyle = sh; g.fillRect(0, 0, 512, 256);
  });
}

/** a low bank of cumulus on the sea horizon beyond the islet (world x 510-540, inside the sky dome), below the Moon */
export const HorizonClouds: React.FC<{ f: number }> = ({ f }) => {
  const bank = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ p: [512 + random(`hk${i}`) * 26, 26 + random(`hh${i}`) * 26, -130 + (i / 26) * 260 + random(`hz${i}`) * 8] as V3, s: 28 + random(`hs${i}`) * 22, k: i % 4 })), []);
  return (
    <group>
      {bank.map((c, i) => <sprite key={i} position={[c.p[0], c.p[1], c.p[2] + f * 0.015]} scale={[c.s, c.s * 0.45, 1]}><spriteMaterial map={cloudPuffTex(`p${c.k}`)} transparent depthWrite={false} fog={false} toneMapped={false} opacity={0.95} /></sprite>)}
    </group>
  );
};

/** a high deck of broken fair-weather cloud over the sea set (world coords, a disc of radius 280 round x = 250 at
 * height `y`), with clear holes where shots look up through it at the Moon (`holes`: [x, z, r] at the deck) */
export const CloudDeck: React.FC<{ f: number; y?: number; holes?: [number, number, number][] }> = ({ f, y = 100, holes = [] }) => {
  const key = holes.map((h) => h.join(",")).join(";");
  const tex = canvasTex(`ha-deck-${key}`, 1024, 1024, (g) => {
    g.clearRect(0, 0, 1024, 1024);
    const W = (x: number) => ((x - 250 + 280) / 560) * 1024, Z = (z: number) => ((280 - z) / 560) * 1024;
    for (let i = 0; i < 1100; i++) {
      const x = random(`dk${i}`) * 1024, yy = random(`dl${i}`) * 1024, r = 8 + random(`dm${i}`) * 30;
      const gr = g.createRadialGradient(x, yy, 0, x, yy, r);
      const a = 0.55 + random(`dn${i}`) * 0.45;
      const shade = random(`dp${i}`) > 0.7;
      gr.addColorStop(0, shade ? `rgba(176,186,202,${a})` : `rgba(255,255,255,${a})`); gr.addColorStop(0.6, shade ? `rgba(190,198,212,${a * 0.75})` : `rgba(240,244,250,${a * 0.8})`); gr.addColorStop(1, "rgba(220,228,238,0)");
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, yy, r * 1.6, r, random(`do${i}`) * 0.6, 0, TAU); g.fill();
    }
    g.globalCompositeOperation = "destination-out";
    for (const [hx, hz, hr] of holes) {
      const gr = g.createRadialGradient(W(hx), Z(hz), 0, W(hx), Z(hz), (hr / 560) * 1024);
      gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(0.75, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
    }
    g.globalCompositeOperation = "source-over";
  });
  return (
    <mesh rotation-x={Math.PI / 2} position={[250 + f * 0.01, y, 0]}>
      <circleGeometry args={[280, 64]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} fog={false} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** fair-weather clouds over the Arabian Sea (world coords of the sea set), drifting: a ring far out but inside the sky
 * dome, high enough that a camera on the path or by the dargah never flies into one; `clear` ([x, z, r]) leaves a gap in
 * the ring (where a shot looks up at the Moon) */
export const SeaClouds: React.FC<{ f: number; clear?: [number, number, number] }> = ({ f, clear }) => {
  const cl = useMemo(() => Array.from({ length: 64 }, (_, i) => {
    const a = (i / 64) * TAU + random(`ca${i}`) * 0.12, r = 228 + random(`cr${i}`) * 26;
    return { p: [250 + Math.cos(a) * r, 46 + random(`cy${i}`) * 52, Math.sin(a) * r] as V3, s: 30 + random(`cs${i}`) * 32, k: i % 4 };
  }), []);
  return (
    <group>
      {cl.map((c, i) => {
        if (clear && Math.hypot(c.p[0] - clear[0], c.p[2] - clear[1]) < clear[2]) return null;
        return <sprite key={i} position={[c.p[0], c.p[1], c.p[2] + f * 0.02]} scale={[c.s, c.s * 0.45, 1]}><spriteMaterial map={cloudPuffTex(`p${c.k}`)} transparent depthWrite={false} fog={false} toneMapped={false} opacity={0.92} /></sprite>;
      })}
    </group>
  );
};

function capTex(): THREE.CanvasTexture {
  return canvasTex("ha-cap", 256, 64, (g) => {
    g.clearRect(0, 0, 256, 64);
    // a soft broken streak of foam, feathered at both ends and edges
    for (let i = 0; i < 70; i++) {
      const x = 24 + random(`cpx${i}`) * 208, y = 32 + (random(`cpy${i}`) - 0.5) * 18 - Math.sin((x / 256) * Math.PI) * 6, r = 5 + random(`cpr${i}`) * 9;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const a = 0.5 * Math.sin((x / 256) * Math.PI);
      gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
  });
}

/** whitecaps scattered over the sea at the tide's height, each a soft streak of foam that breaks and fades on its own
 * cycle, turned a little each way so they never line up like road marks */
export const Whitecaps: React.FC<{ f: number; level: number; chop?: number }> = ({ f, level, chop = 1 }) => {
  const caps = useMemo(() => Array.from({ length: 900 }, (_, i) => ({ x: -40 + random(`wx${i}`) * 640, z: (random(`wz${i}`) - 0.5) * 420, l: 2 + random(`wl${i}`) * 5, ph: random(`wp${i}`) * 80, yaw: (random(`wy${i}`) - 0.5) * 0.9 })), []);
  const tex = useMemo(() => capTex(), []);
  const mats = useMemo(() => Array.from({ length: 8 }, (_, j) => new THREE.MeshBasicMaterial({ map: tex, color: "#f3f7f7", transparent: true, opacity: (j + 1) / 8, depthWrite: false, toneMapped: false })), [tex]);
  return (
    <group>
      {caps.map((c, i) => {
        if (Math.abs(c.z) < HA.pathW + 2 && c.x > -2 && c.x < HA.pathEnd + 2) return null;
        const life = ((f + c.ph) % 80) / 80;
        const o = Math.sin(life * Math.PI) * 0.6 * Math.min(1, chop);
        if (o < 0.08) return null;
        return <mesh key={i} rotation={[-Math.PI / 2, 0, c.yaw]} position={[c.x + life * 3, level + 0.1 + waveH(c.x, c.z, f, chop), c.z]} material={mats[Math.min(7, Math.floor(o * 8))]!}><planeGeometry args={[c.l * (0.7 + 0.6 * life), c.l * 0.28]} /></mesh>;
      })}
    </group>
  );
};

/** a wave washing over the path between `x0` and `x1`: from frame `at` a thin sheet of sea water with a broken foam
 * front runs across the stones from the `side` kerb in `len` frames, then drains back off them and fades */
export const Surge: React.FC<{ f: number; at: number; x0: number; x1: number; len?: number; side?: 1 | -1 }> = ({ f, at, x0, x1, len = 22, side = -1 }) => {
  const tex = useMemo(() => capTex(), []);
  const n = 44;
  const k = f - at;
  const sheetMats = useMemo(() => Array.from({ length: 8 }, (_, j) => new THREE.MeshStandardMaterial({ color: "#2f6b7c", roughness: 0.35, metalness: 0, transparent: true, opacity: 0.06 + 0.05 * j, depthWrite: false })), []);
  const foamMats = useMemo(() => Array.from({ length: 8 }, (_, j) => new THREE.MeshBasicMaterial({ map: tex, color: "#ffffff", transparent: true, opacity: (j + 1) / 10, depthWrite: false, toneMapped: false })), [tex]);
  if (k < 0 || k > len * 2.6) return null;
  const run = 1 - Math.pow(1 - clamp01(k / len), 3);
  const drain = clamp01((k - len) / (len * 1.6));
  const start = side * (HA.pathW / 2 + 1.2);
  const span = HA.pathW + 1.6;
  const dx = (x1 - x0) / n;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + dx * (i + 0.5);
        // a smooth, slowly wandering front (no per-strip steps)
        const reach = clamp01(run * (0.86 + 0.09 * Math.sin(x * 0.33 + 1.3) + 0.05 * Math.sin(x * 0.9 + f * 0.05)) * (1 - 0.8 * drain));
        const d = span * reach;
        if (d < 0.05) return null;
        const zMid = start - side * d / 2, zFront = start - side * d;
        const so = Math.floor(clamp01(1 - drain) * 7.99);
        const fo = Math.floor(clamp01((1 - drain) * (0.75 + 0.25 * Math.sin(f * 0.3 + x))) * 7.99);
        return (
          <group key={i}>
            <mesh rotation-x={-Math.PI / 2} position={[x, PATH_Y + 0.05 + 0.05 * (1 - drain), zMid]} material={sheetMats[so]!}><planeGeometry args={[dx * 1.02, d]} /></mesh>
            <mesh rotation={[-Math.PI / 2, 0, Math.sin(x * 1.7) * 0.12]} position={[x, PATH_Y + 0.12, zFront]} material={foamMats[fo]!}><planeGeometry args={[dx * 2.2, 0.7]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** wooden fishing boats riding the swell, each with a mast and a furled sail */
export const Boats: React.FC<{ f: number; level: number }> = ({ f, level }) => (
  <group>
    {[[160, -70, 0.4], [300, 90, 2.2], [420, -140, 1.1], [90, 120, 3.0], [600, 40, 0.9], [560, -60, 2.6], [250, -30, 1.7]].map(([x, z, yaw], i) => {
      const bob = Math.sin(f * 0.06 + i) * 0.25, roll = Math.sin(f * 0.05 + i * 2) * 0.06;
      return (
        <group key={i} position={[x!, level + 0.2 + bob, z!]} rotation={[roll, yaw!, 0]}>
          <mesh castShadow material={mat(`hull${i % 3}`, ["#2f6f9a", "#b8442f", "#e3b23c"][i % 3]!, 0.6)}><boxGeometry args={[9, 1.4, 2.6]} /></mesh>
          <mesh position={[0, 0.75, 0]} material={mat("deck", "#7a5a3a", 0.8)}><boxGeometry args={[8.6, 0.15, 2.3]} /></mesh>
          <mesh position={[4.6, 0.4, 0]} rotation-z={0.5} material={mat(`hull${i % 3}`, ["#2f6f9a", "#b8442f", "#e3b23c"][i % 3]!, 0.6)}><boxGeometry args={[1.6, 1.2, 2.2]} /></mesh>
          <mesh position={[-1, 2.0, 0]} material={mat("cabin", "#efe9dc", 0.6)}><boxGeometry args={[2.4, 1.6, 1.8]} /></mesh>
          <mesh position={[1.5, 4, 0]} material={mat("mast", "#5a4632", 0.8)}><cylinderGeometry args={[0.08, 0.1, 6.5, 6]} /></mesh>
          <mesh position={[1.5, 6.6, 0]} rotation-z={0.3} material={mat("flag", "#e85a2a", 0.7)}><boxGeometry args={[1.2, 0.6, 0.04]} /></mesh>
        </group>
      );
    })}
  </group>
);

/** a seagull gliding round a centre, wings flapping */
export const Gulls: React.FC<{ f: number; at: V3; n?: number }> = ({ f, at, n = 6 }) => (
  <group position={at}>
    {Array.from({ length: n }, (_, i) => {
      const a = f * (0.008 + 0.002 * (i % 3)) + i * 1.1, r = 8 + i * 3;
      const flap = Math.sin(f * 0.35 + i) * 0.5;
      return (
        <group key={i} position={[Math.cos(a) * r, (i % 3) * 2.5 + Math.sin(f * 0.05 + i), Math.sin(a) * r]} rotation-y={-a}>
          <mesh material={mat("gull", "#f4f4f0", 0.7)}><capsuleGeometry args={[0.12, 0.45, 3, 6]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[0, 0, s * 0.45]} rotation-x={s * flap} material={mat("gullw", "#e6e6e2", 0.7)}><boxGeometry args={[0.35, 0.03, 0.9]} /></mesh>)}
        </group>
      );
    })}
  </group>
);

// ---- the Earth and the Moon in space --------------------------------------------------------------------

const LAND: [number, number][][] = [
  // India
  [[68, 23], [70, 21], [72.8, 19], [73.5, 16], [75, 12], [77, 8], [79, 10], [80, 13], [80.3, 15.5], [82, 17], [85, 19.5], [87, 21.5], [89, 22], [92, 22], [92, 25], [89, 26.5], [85, 27], [80, 29], [78, 31], [75, 33], [74, 35], [71, 34], [70, 30], [68, 27]],
  // Arabia
  [[35, 30], [39, 21], [43, 13], [52, 16], [59, 22], [56, 26], [50, 30], [48, 30], [35, 33]],
  // Africa
  [[-17, 21], [-17, 14], [-8, 5], [5, 5], [9, 4], [9, -1], [13, -6], [12, -17], [18, -34], [25, -34], [33, -26], [40, -15], [40, -3], [51, 11], [43, 12], [37, 21], [33, 31], [10, 37], [-6, 36], [-10, 30]],
  // Eurasia
  [[26, 40], [30, 46], [40, 45], [48, 40], [50, 37], [57, 26], [62, 25], [67, 24], [68, 27], [70, 30], [74, 35], [78, 31], [85, 27], [92, 26], [97, 28], [98, 16], [103, 1], [105, 10], [109, 12], [108, 21], [117, 23], [122, 31], [121, 40], [130, 43], [141, 52], [160, 60], [180, 68], [180, 72], [100, 78], [70, 73], [40, 68], [20, 70], [5, 62], [-10, 44], [-9, 37], [0, 38], [15, 40], [18, 40], [24, 38]],
  // Sri Lanka, Sumatra, Borneo
  [[79.8, 9.8], [81.8, 7.5], [81, 6], [80, 6.2]],
  [[95, 5.5], [98, 4], [104, -2], [106, -6], [101, -3], [96, 3]],
  [[109, 1], [114, 4.5], [119, 6], [118, 1], [116, -3], [110, -3]],
  // Australia
  [[114, -22], [122, -17], [131, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [131, -31], [115, -34]],
  // the Americas
  [[-168, 66], [-140, 70], [-95, 72], [-80, 63], [-65, 60], [-55, 52], [-66, 44], [-76, 35], [-80, 25], [-82, 30], [-90, 29], [-97, 26], [-97, 20], [-87, 21], [-83, 15], [-78, 8], [-90, 14], [-105, 20], [-115, 30], [-124, 40], [-125, 49], [-135, 58], [-150, 60], [-165, 60]],
  [[-78, 8], [-60, 10], [-50, 0], [-35, -6], [-40, -22], [-48, -27], [-58, -38], [-65, -55], [-73, -50], [-71, -18], [-81, -6], [-80, 1]],
  [[-50, 60], [-20, 70], [-25, 82], [-60, 82], [-70, 76]],
];

function earthTex(): THREE.CanvasTexture {
  return canvasTex("ha-earth", 2048, 1024, (g) => {
    const W = 2048, H = 1024;
    const P = (lon: number, lat: number): [number, number] => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];
    const sea = g.createLinearGradient(0, 0, 0, H);
    sea.addColorStop(0, "#1d4f7a"); sea.addColorStop(0.5, "#1f6a99"); sea.addColorStop(1, "#1d4f7a");
    g.fillStyle = sea; g.fillRect(0, 0, W, H);
    for (const poly of LAND) {
      g.beginPath();
      poly.forEach(([lo, la], i) => { const [x, y] = P(lo, la); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
      g.closePath();
      g.fillStyle = "#5f8a3a"; g.fill();
      g.lineWidth = 3; g.strokeStyle = "#c9b98a"; g.stroke();
    }
    // deserts and mountains as soft patches
    for (const [lo, la, r, c] of [[20, 23, 90, "#c8ad72"], [45, 23, 60, "#c8ad72"], [70, 27, 30, "#b79c62"], [85, 32, 50, "#9a8a6a"], [133, -25, 60, "#c29a5e"]] as [number, number, number, string][]) {
      const [x, y] = P(lo, la); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    g.fillStyle = "#eef3f6"; g.fillRect(0, H - 70, W, 70); g.fillRect(0, 0, W, 30);
  });
}
function cloudTex(): THREE.CanvasTexture {
  return canvasTex("ha-clouds", 1024, 512, (g) => {
    g.clearRect(0, 0, 1024, 512);
    for (let i = 0; i < 160; i++) { const x = random(`cx${i}`) * 1024, y = 60 + random(`cy${i}`) * 392, r = 5 + random(`cr${i}`) * 20; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * 0.55, 0, 0, TAU); g.fill(); }
  });
}
function labelTex(text: string): THREE.CanvasTexture {
  return canvasTex(`ha-label-${text}`, 512, 160, (g) => {
    g.clearRect(0, 0, 512, 160);
    g.fillStyle = "rgba(20,24,30,0.82)"; g.beginPath(); g.roundRect(8, 20, 496, 120, 26); g.fill();
    g.strokeStyle = "#ff5a4a"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; fitFont(g, text, 460, 84, 40); g.fillText(text, 256, 84);
  });
}

/** a point on the unit sphere at a longitude and latitude, in three's sphere mapping (u = 0 at lon -180) */
export function lonLat(lon: number, lat: number, r = 1): V3 {
  const phi = ((lon + 180) / 360) * TAU, th = (lat * Math.PI) / 180;
  return [-Math.cos(phi) * Math.cos(th) * r, Math.sin(th) * r, Math.sin(phi) * Math.cos(th) * r];
}
export const MUMBAI = { lon: 72.8, lat: 19.1 };
/** the Earth's turn (radians about y) that puts a longitude facing +x (toward the Moon) */
export function facingMoon(lon: number): number {
  const p = lonLat(lon, 0);
  return Math.atan2(p[2], p[0]);
}

/** the Earth (radius `r`) turned by `spin`, its blue water layer stretched along +x (toward the Moon) by `bulge` 0..1,
 * the layer lit by `lit`; a Mumbai pin (`pin` 0..1 pops it, `label` its name from the caller) and how high the water
 * stands over it (`under` 0..1) */
export const Earth: React.FC<{ r?: number; spin: number; bulge: number; lit?: number; pin?: number; label?: string; under?: number; f: number; hit?: number }> = ({ r = 5, spin, bulge, lit = 0, pin = 0, label = "", under = 0, f, hit }) => {
  const k = kick(f, hit, 24);
  const tex = useMemo(() => earthTex(), []);
  const ct = useMemo(() => cloudTex(), []);
  const lt = label ? labelTex(label) : null;
  const pPos = lonLat(MUMBAI.lon, MUMBAI.lat, r * 1.005);
  const n = new THREE.Vector3(...pPos).normalize();
  const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
  const b = clamp01(bulge);
  const pk = clamp01(pin);
  return (
    <group>
      <group rotation-y={spin}>
        <mesh castShadow receiveShadow><sphereGeometry args={[r, 96, 64]} /><meshStandardMaterial map={tex} roughness={0.7} metalness={0} /></mesh>
        <mesh rotation-y={f * 0.0008}><sphereGeometry args={[r * 1.012, 64, 48]} /><meshStandardMaterial map={ct} transparent opacity={0.4} depthWrite={false} roughness={1} /></mesh>
        {pk > 0 && (
          <group position={pPos} quaternion={qn} scale={(0.3 + 0.7 * pk) * (1 + 0.4 * k)}>
            <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.04, 0.04, 1, 8]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
            <mesh position={[0, 1.05, 0]}><sphereGeometry args={[0.2 + 0.06 * under, 16, 12]} /><meshBasicMaterial color={under > 0.5 ? "#7fd4ff" : "#ff4a3d"} toneMapped={false} /></mesh>
            {/* the water standing over the pin */}
            <mesh position={[0, 0.02, 0]} scale={[1, 0.15 + 0.85 * under, 1]}><cylinderGeometry args={[0.45, 0.6, 0.5 * under + 0.01, 20]} /><meshBasicMaterial color="#5fc4ff" transparent opacity={0.55 * under} toneMapped={false} depthWrite={false} /></mesh>
          </group>
        )}
        {pk > 0 && lt && (
          <sprite position={lonLat(MUMBAI.lon, MUMBAI.lat, r + 1.9)} scale={[2.6 * pk, 0.81 * pk, 1]}>
            <spriteMaterial map={lt} transparent depthTest={false} toneMapped={false} />
          </sprite>
        )}
      </group>
      {/* the water layer: two bulges along the Earth-Moon line, never turning with the planet */}
      <mesh scale={[1 + 0.3 * b, 1 - 0.012 * b, 1 - 0.012 * b]} renderOrder={3}>
        <sphereGeometry args={[r * 1.03, 96, 64]} />
        <meshPhysicalMaterial color={lit > 0.5 ? "#62c7ff" : "#3fa6e8"} transparent opacity={0.12 + 0.16 * clamp01(lit) + 0.12 * k} roughness={0.15} clearcoat={1} depthWrite={false} emissive="#1d6fb0" emissiveIntensity={0.15 + 0.45 * clamp01(lit)} />
      </mesh>
    </group>
  );
};

/** the Moon in space at `at` (radius `r`) */
export const SpaceMoon: React.FC<{ at: V3; r?: number }> = ({ at, r = 1.4 }) => {
  const t = useMemo(() => moonTex(), []);
  return <mesh position={at} castShadow><sphereGeometry args={[r, 48, 32]} /><meshStandardMaterial map={t} roughness={0.95} color="#d9dde2" /></mesh>;
};

function spaceTex(): THREE.CanvasTexture {
  return canvasTex("ha-space", 2048, 1024, (g) => {
    g.fillStyle = "#03060d"; g.fillRect(0, 0, 2048, 1024);
    // the Milky Way: a soft band of light and dust across the sky
    for (let i = 0; i < 900; i++) {
      const x = random(`mw${i}`) * 2048, y = 512 + Math.sin(x / 2048 * TAU) * 220 + (random(`mv${i}`) - 0.5) * 260, r = 10 + random(`mr${i}`) * 60;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c = random(`mc${i}`) > 0.8 ? "120,90,140" : random(`mc${i}`) > 0.4 ? "150,160,190" : "60,70,110";
      gr.addColorStop(0, `rgba(${c},0.16)`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    for (let i = 0; i < 6000; i++) { const b = 120 + Math.floor(random(`sb${i}`) * 135); g.fillStyle = `rgb(${b},${b},${Math.min(255, b + 20)})`; const s = random(`sz${i}`) > 0.97 ? 3 : random(`sz${i}`) > 0.8 ? 2 : 1; g.fillRect(random(`sx${i}`) * 2048, random(`sy${i}`) * 1024, s, s); }
  });
}

/** black space with stars, as a big sphere round the scene (no fog) */
export const Stars: React.FC<{ r?: number }> = ({ r = 220 }) => {
  const pts = useMemo(() => Array.from({ length: 500 }, (_, i) => {
    const u = random(`su${i}`) * 2 - 1, a = random(`sa${i}`) * TAU, s = Math.sqrt(1 - u * u);
    return { p: [Math.cos(a) * s * r * 0.95, u * r * 0.95, Math.sin(a) * s * r * 0.95] as V3, s: 0.25 + random(`ss${i}`) * 0.6 };
  }), [r]);
  return (
    <group>
      <mesh><sphereGeometry args={[r, 48, 24]} /><meshBasicMaterial map={spaceTex()} side={THREE.BackSide} fog={false} toneMapped={false} /></mesh>
      {pts.map((s, i) => <mesh key={i} position={s.p}><sphereGeometry args={[s.s, 6, 4]} /><meshBasicMaterial color="#e8eefc" fog={false} toneMapped={false} /></mesh>)}
    </group>
  );
};

// ---- the entrance board -------------------------------------------------------------------------------------

function boardTex(label: string, text: string, k: number): THREE.CanvasTexture {
  k = q(k, 8);
  return canvasTex(`ha-board-${label}-${text}-${k}`, 768, 480, (g) => {
    g.fillStyle = "#16603e"; g.fillRect(0, 0, 768, 480);
    g.strokeStyle = "#f2efe6"; g.lineWidth = 12; g.strokeRect(14, 14, 740, 452);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#f2efe6"; fitFont(g, label, 680, 92, 40); g.fillText(label, 384, 130);
    if (k <= 0) return;
    g.globalAlpha = k;
    g.fillStyle = "#ffd24a"; fitFont(g, text, 680, 170, 60); g.fillText(text, 384, 330);
  });
}

/** the name board at the causeway's shore end; its label and its figure come from the caller; `k` paints the figure */
export const EntranceBoard: React.FC<{ at: V3; label: string; text: string; k: number; yaw?: number; hit?: number; f?: number }> = ({ at, label, text, k, yaw = 0, hit, f = 0 }) => {
  const t = boardTex(label, text, k);
  const s = 1 + 0.08 * kick(f, hit, 18);
  return (
    <group position={at} rotation-y={yaw} scale={[s, s, 1]}>
      {[-2.6, 2.6].map((x) => <mesh key={x} position={[x, 2, -0.08]} castShadow material={mat("bleg", "#3c3f43", 0.5, 0.6)}><cylinderGeometry args={[0.1, 0.1, 4, 8]} /></mesh>)}
      <mesh position={[0, 5.2, -0.06]} castShadow material={mat("bframe", "#2b2f33", 0.5, 0.4)}><BevelGeometry args={[6.4, 4.1, 0.12]} /></mesh>
      <mesh position={[0, 5.2, 0.01]}><planeGeometry args={[6.2, 3.88]} /><meshStandardMaterial map={t} roughness={0.7} /></mesh>
    </group>
  );
};

export default {};
