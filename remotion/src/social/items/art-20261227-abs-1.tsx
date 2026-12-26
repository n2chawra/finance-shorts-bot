/**
 * A down escalator seen low from its own steps (S-20261227-abs-1). 1 unit = 10 cm; it climbs along +x at 30 degrees.
 * Step k has its nosing at x = 4k, y = RISE * k; the steps span z -10..0, the near skirt panel stands at z = GAP.
 * Real proportions: 40 cm treads, 100 cm wide, 9 mm cleats, a skirt brush that stands about 45 mm off the panel just
 * above the line of the nosings, aluminium decking over the skirt, a glass balustrade, a black handrail.
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, mat, speckle } from "./art-20261225-abs-1";

export const TAN = Math.tan(Math.PI / 6), DEPTH = 4, RISE = DEPTH * TAN, WIDE = 10, GAP = 0.05;
/** the brush's middle above the nosing line */
export const BRUSH_Y = 0.85, BRUSH_OUT = 0.5;
const K0 = -4, K1 = 26;
const X0 = K0 * DEPTH, X1 = K1 * DEPTH;

const phys = (k: string, p: THREE.MeshPhysicalMaterialParameters) => mat(`abs27-${k}`, () => new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...p }));
const brushed = (key: string, base: string, a: string, b: string, rep: [number, number]) => canvasTex(`abs27-${key}`, 1024, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 1500; i++) {
    g.globalAlpha = 0.05 + random(`${key}a${i}`) * 0.12; g.fillStyle = random(`${key}c${i}`) > 0.5 ? a : b;
    g.fillRect(random(`${key}x${i}`) * 1024 - 200, random(`${key}y${i}`) * 512, 150 + random(`${key}w${i}`) * 500, 1);
  }
  g.globalAlpha = 1;
}, rep);
const denim = (key: string, base: string, a: string, b: string) => canvasTex(`abs27-${key}`, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speckle(g, key, 512, 512, 900, [a, b], 2, 7, 0.12);
  g.lineWidth = 1;
  for (let i = -512; i < 512; i += 4) { g.globalAlpha = 0.16; g.strokeStyle = i % 8 ? a : b; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 512, 512); g.stroke(); }
  g.globalAlpha = 1;
}, [2, 5]);

const M = {
  skirt: () => phys("skirt", { map: brushed("skirt", "#b9bfc4", "#e8ecee", "#868d93", [0.05, 0.12]), roughness: 0.34, metalness: 0.72 }),
  deck: () => phys("deck", { map: brushed("deck", "#cfd3d6", "#f4f6f7", "#9aa1a6", [0.05, 0.5]), roughness: 0.3, metalness: 0.7 }),
  alu: () => phys("alu", { color: "#dfe3e6", roughness: 0.3, metalness: 0.75 }),
  seam: () => phys("seam", { color: "#33383d", roughness: 0.7 }),
  body: () => phys("body", { color: "#383c41", roughness: 0.65, metalness: 0.5 }),
  cleat: () => mat("abs27-cleat", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.42, metalness: 0.45 })),
  yellow: () => mat("abs27-yellow", () => new THREE.MeshStandardMaterial({ color: "#f5b800", roughness: 0.5, metalness: 0.05 })),
  bristle: () => mat("abs27-bristle", () => new THREE.MeshStandardMaterial({ color: "#1b1c20", roughness: 0.42 })),
  core: () => phys("core", { color: "#0b0c0e", roughness: 0.9 }),
  glass: () => phys("glass", { color: "#bfe0dc", roughness: 0.04, transparent: true, opacity: 0.2, depthWrite: false }),
  edge: () => phys("edge", { color: "#8fc9bd", roughness: 0.15, emissive: "#3c7a6e", emissiveIntensity: 0.25 }),
  rail: () => phys("rail", { color: "#17181b", roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
  tile: () => phys("tile", { map: canvasTex("abs27-tile", 512, 512, (g) => {
    g.fillStyle = "#b9b2a4"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { const v = 222 + Math.floor(random(`t${i}-${j}`) * 16); g.fillStyle = `rgb(${v},${v - 5},${v - 16})`; g.fillRect(i * 128 + 2, j * 64 + 2, 124, 60); }
  }, [0.09, 0.09]), roughness: 0.4 }),
  concrete: () => phys("concrete", { color: "#cfcac0", roughness: 0.85 }),
  frame: () => phys("frame", { color: "#4a5158", roughness: 0.5, metalness: 0.4 }),
  light: () => mat("abs27-light", () => new THREE.MeshBasicMaterial({ color: "#fff3d6" })),
};

type Box = { p: V3; s: V3; r?: number };
/** many boxes in one draw */
const Boxes: React.FC<{ items: Box[]; material: THREE.Material; cast?: boolean; color?: (i: number) => string }> = ({ items, material, cast = true, color }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!, o = new THREE.Object3D(), c = new THREE.Color();
    items.forEach((b, i) => {
      o.position.set(...b.p); o.rotation.set(0, 0, b.r ?? 0); o.scale.set(...b.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      if (color) m.setColorAt(i, c.set(color(i)));
    });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items, color]);
  return <instancedMesh ref={ref} args={[undefined, undefined, items.length]} material={material} castShadow={cast} receiveShadow frustumCulled={false}><boxGeometry /></instancedMesh>;
};

const steel = (i: number) => ["#a9afb4", "#b4babf", "#a2a8ad"][i % 3]!;
const Steps: React.FC = () => {
  const { grey, yellow, body } = useMemo(() => {
    const grey: Box[] = [], yellow: Box[] = [], body: Box[] = [];
    const n = 104, w = WIDE / n, EDGE = 0.42, h = 0.12;
    for (let k = K0; k < K1; k++) {
      const x = k * DEPTH, y = k * RISE;
      body.push({ p: [x + DEPTH / 2, y - h - 0.2, -WIDE / 2], s: [DEPTH - 0.06, 0.4, WIDE] });
      body.push({ p: [x + 0.2, y - 1.35, -WIDE / 2], s: [0.1, RISE + 0.1, WIDE] });
      for (let i = 0; i < n; i++) {
        const z = -(i + 0.5) * w, side = i < 5 || i >= n - 5;
        (side ? yellow : grey).push({ p: [x + (DEPTH + EDGE) / 2, y - h / 2, z], s: [DEPTH - EDGE - 0.08, h, w * 0.55] });
        yellow.push({ p: [x + EDGE / 2 + 0.03, y - h / 2, z], s: [EDGE, h, w * 0.55] });
        grey.push({ p: [x + 0.09, y - 1.2, z], s: [0.14, RISE - 0.1, w * 0.55] });
      }
    }
    return { grey, yellow, body };
  }, []);
  return <group><Boxes items={body} material={M.body()} /><Boxes items={grey} material={M.cleat()} color={steel} /><Boxes items={yellow} material={M.yellow()} /></group>;
};

const LEN = (X1 - X0) / Math.cos(Math.PI / 6), MID = (X0 + X1) / 2;
/** a long bar along the slope; `up` is measured from the nosing line, square to the horizontal */
const Along: React.FC<{ up: number; z: number; h: number; d: number; material: THREE.Material; cast?: boolean; tilt?: number }> = ({ up, z, h, d, material, cast = true, tilt = 0 }) => (
  <group position={[MID, MID * TAN + up, z]} rotation-z={Math.PI / 6}><mesh rotation-x={tilt} material={material} castShadow={cast} receiveShadow><boxGeometry args={[LEN, h, d]} /></mesh></group>
);

/** the skirt brush: bristles in tufts, standing out from the panel and a little down */
const Bristles: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const x0 = -13, x1 = 40, rows = 5;
  const n = Math.floor((x1 - x0) * 26) * rows;
  useLayoutEffect(() => {
    const m = ref.current!, o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const r = i % rows, u = Math.floor(i / rows), R = (s: string) => random(`br${s}${i}`) - 0.5;
      const tuft = Math.round(u / 5) * 5; // five strands lean together
      const x = x0 + (tuft + (u - tuft) * 0.75) / 26 + (r % 2) * 0.09, len = BRUSH_OUT * (1 + R("l") * 0.16);
      const dir = new THREE.Vector3(R("dx") * 0.24 + (random(`tf${tuft}`) - 0.5) * 0.16, -0.16 + (r - 2) * 0.07 + R("dy") * 0.12, -1).normalize();
      o.position.set(x, x * TAN + BRUSH_Y + (r - 2) * 0.052, -0.06).addScaledVector(dir, len / 2);
      o.quaternion.setFromUnitVectors(up, dir); o.scale.set(1, len, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(["#15161a", "#24262c", "#33363d"][Math.floor(random(`bc${i}`) * 3)]!));
    }
    m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true;
  }, [n]);
  return <instancedMesh ref={ref} args={[undefined, undefined, n]} material={M.bristle()} castShadow receiveShadow frustumCulled={false}><cylinderGeometry args={[0.009, 0.016, 1, 5]} /></instancedMesh>;
};

/** one side: skirt, brush in its aluminium holder, decking, glass, handrail. `side` 1 = z 0, facing the steps */
const Side: React.FC<{ glassGap?: number }> = ({ glassGap = 13 }) => {
  const s = Math.sin(Math.PI / 6), c = Math.cos(Math.PI / 6);
  return (
    <group position={[0, 0, GAP]}>
      <Along up={-0.35} z={0.1} h={5.4 * c} d={0.2} material={M.skirt()} />
      <Along up={2.42} z={0.42} h={0.14} d={1.0} material={M.deck()} tilt={0.45} />
      <Along up={2.86} z={1.15} h={0.12} d={1.1} material={M.deck()} tilt={0.1} />
      {/* the holder and the dark root of the brush */}
      <Along up={BRUSH_Y + 0.27} z={-0.06} h={0.12} d={0.16} material={M.alu()} />
      <Along up={BRUSH_Y - 0.27} z={-0.06} h={0.12} d={0.16} material={M.alu()} />
      <Along up={BRUSH_Y} z={-0.1} h={0.3} d={0.2} material={M.core()} />
      <Bristles />
      {/* the glass with its joints and edge, then the handrail */}
      <Along up={6.05} z={1.3} h={5.5} d={0.1} material={M.glass()} cast={false} />
      {Array.from({ length: 9 }, (_, i) => X0 + 5 + i * glassGap).map((x) => (
        <group key={x}>
          <mesh position={[x - 2.75 * s, x * TAN + 2.95 + 2.75 * c, 1.3]} rotation-z={Math.PI / 6} material={M.edge()}><boxGeometry args={[0.07, 5.5, 0.12]} /></mesh>
          <mesh position={[x + 4, (x + 4) * TAN - 0.35, -0.005]} rotation-z={0} material={M.seam()}><boxGeometry args={[0.025, 6, 0.02]} /></mesh>
        </group>
      ))}
      <Along up={9.3} z={1.3} h={0.3} d={0.5} material={M.alu()} />
      <group position={[MID, MID * TAN + 9.65, 1.3]} rotation-z={Math.PI / 6 + Math.PI / 2}><mesh scale={[0.45, 1, 1]} material={M.rail()} castShadow><cylinderGeometry args={[0.45, 0.45, LEN, 24]} /></mesh></group>
    </group>
  );
};
export const Escalator: React.FC = () => (
  <group><Steps /><Side /><group position={[0, 0, -WIDE]} scale={[1, 1, -1]}><Side /></group></group>
);

// ---- the sneaker: local frame, heel at x 0, toe at x 2.9, sole on y 0 -------------------------------------------
const lerpT = (t: [number, number][], x: number) => {
  if (x <= t[0]![0]) return t[0]![1];
  for (let i = 1; i < t.length; i++) if (x <= t[i]![0]) { const [a, p] = t[i - 1]!, [b, q] = t[i]!, u = (x - a) / (b - a), e = u * u * (3 - 2 * u); return p + (q - p) * e; }
  return t[t.length - 1]![1];
};
const L = 2.9;
const halfW = (x: number) => { // rounded ends
  const w = lerpT([[0, 0.38], [0.9, 0.38], [2.0, 0.53], [2.4, 0.51], [2.9, 0.44]], x);
  const e = Math.min(1, x / 0.38), f = Math.min(1, (L - x) / 0.62);
  return w * Math.sqrt(Math.max(0, 1 - (1 - e) ** 2)) * Math.sqrt(Math.max(0, 1 - (1 - f) ** 2));
};
const midZ = (x: number) => lerpT([[0, 0], [1.2, -0.02], [2.9, 0.1]], x);
const topY = (x: number) => 0.28 + lerpT([[0, 0.92], [0.15, 0.98], [0.75, 0.8], [1.12, 0.94], [1.95, 0.56], [2.45, 0.42], [2.75, 0.32], [2.9, 0.08]], x);
const P = (x: number, a: number, off = 0): THREE.Vector3 => {
  const c = Math.cos(a), s = Math.sin(a), w = halfW(x) + off, h = topY(x) - 0.22 + off;
  return new THREE.Vector3(x, 0.22 + h * Math.pow(Math.abs(s), 0.85), midZ(x) + w * Math.sign(c) * Math.pow(Math.abs(c), 0.72));
};
const surface = (x0: number, x1: number, a0: number, a1: number, off = 0, nx = 60, na = 40) => {
  const g = new THREE.BufferGeometry(), v: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= na; j++) {
    const u = i / nx, x = x0 + (x1 - x0) * u, p = P(x, a0 + ((a1 - a0) * j) / na, off);
    v.push(p.x, p.y, p.z); uv.push(u * 3, (j / na) * 2);
    if (i < nx && j < na) { const q = i * (na + 1) + j; idx.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1); }
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
const outline = (grow: number) => {
  const s = new THREE.Shape(), n = 70;
  const xs = Array.from({ length: n + 1 }, (_, i) => (L * (1 - Math.cos((Math.PI * i) / n))) / 2);
  const pt = (x: number, k: number) => [L / 2 + (x - L / 2) * (1 + grow / 1.5), -(midZ(x) + k * (halfW(x) + grow))] as const;
  xs.forEach((x, i) => { const [a, b] = pt(x, 1); if (i) s.lineTo(a, b); else s.moveTo(a, b); });
  [...xs].reverse().forEach((x) => s.lineTo(...pt(x, -1)));
  return s;
};
const slab = (grow: number, h: number) => new THREE.ExtrudeGeometry(outline(grow), { depth: h, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 6 }).rotateX(-Math.PI / 2);
const Tube: React.FC<{ pts: THREE.Vector3[]; r: number; material: THREE.Material; flat?: boolean }> = ({ pts, r, material }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8, false), [pts, r]);
  return <mesh geometry={geo} material={material} castShadow receiveShadow />;
};

export type ShoeLook = { upper: string; trim: string; lace: string; sole: string };
const canvasCloth = () => canvasTex("abs27-cloth", 256, 256, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) { g.fillStyle = "rgba(0,0,0,.13)"; g.fillRect(i, 0, 1.6, 256); g.fillStyle = "rgba(0,0,0,.09)"; g.fillRect(0, i, 256, 1.6); }
}, [3, 3]);
const Shoe: React.FC<{ look: ShoeLook; id: string }> = ({ look, id }) => {
  const g = useMemo(() => {
    const A = Math.PI, lace: THREE.Vector3[][] = [], holes: V3[] = [];
    const xs = [1.24, 1.42, 1.6, 1.78, 1.96];
    const arc = (xa: number, xb: number, off: number) => Array.from({ length: 9 }, (_, i) => { const u = i / 8; return P(xa + (xb - xa) * u, A * (0.32 + 0.36 * u), off + Math.sin(u * A) * 0.02); });
    xs.forEach((x, i) => {
      lace.push(arc(x, x, 0.035));
      if (i) { lace.push(arc(x, xs[i - 1]!, 0.05)); lace.push(arc(xs[i - 1]!, x, 0.062)); }
      for (const a of [0.3, 0.7]) { const p = P(x, A * a, 0.03); holes.push([p.x, p.y, p.z]); }
    });
    const k = P(1.2, A / 2, 0.08), v = (x: number, y: number, z: number) => new THREE.Vector3(k.x + x, k.y + y, k.z + z);
    const bow = [-1, 1].flatMap((s) => [
      [v(0, 0, 0), v(0.08, 0.14, s * 0.2), v(0.16, 0.05, s * 0.46), v(0.24, -0.14, s * 0.5), v(0.2, -0.06, s * 0.26), v(0, 0, 0)],
      [v(0, 0, 0), v(0.2, 0.05, s * 0.12), v(0.42, -0.1, s * 0.3), v(0.52, -0.36, s * 0.46), v(0.6, -0.62, s * 0.55)],
    ]);
    return {
      lace, holes, bow, knot: k,
      upper: surface(0.004, L - 0.004, 0, A), tongue: surface(1.08, 2.02, A * 0.36, A * 0.64, 0.015), cap: surface(2.36, L - 0.004, 0, A, 0.018),
      stayA: surface(1.12, 2.1, A * 0.2, A * 0.37, 0.022), stayB: surface(1.12, 2.1, A * 0.63, A * 0.8, 0.022), heel: surface(0.004, 0.5, 0, A, 0.016),
      sole: slab(0.05, 0.26), line: slab(0.062, 0.03), tread: slab(0.04, 0.05),
    };
  }, []);
  const up = phys(`up-${id}`, { map: canvasCloth(), color: look.upper, roughness: 0.85 }), trim = phys(`trim-${id}`, { color: look.trim, roughness: 0.6 });
  const lace = phys(`lace-${id}`, { color: look.lace, roughness: 0.8 }), sole = phys(`sole-${id}`, { color: look.sole, roughness: 0.55 });
  const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, y = 0) => <mesh geometry={geo} material={m} position-y={y} castShadow receiveShadow />;
  return (
    <group>
      {mesh(g.tread, trim, 0.03)}{mesh(g.sole, sole, 0.08)}{mesh(g.line, trim, 0.22)}
      {mesh(g.upper, up)}{mesh(g.tongue, up)}{mesh(g.cap, sole)}{mesh(g.stayA, trim)}{mesh(g.stayB, trim)}{mesh(g.heel, trim)}
      {g.holes.map((p, i) => <mesh key={i} position={p} material={M.alu()}><sphereGeometry args={[0.035, 12, 8]} /></mesh>)}
      {g.lace.map((p, i) => <Tube key={i} pts={p} r={0.034} material={lace} />)}
      {g.bow.map((p, i) => <Tube key={`b${i}`} pts={p} r={0.032} material={lace} />)}
      <mesh position={g.knot} material={lace} scale={[1, 0.8, 1.2]} castShadow><sphereGeometry args={[0.085, 16, 12]} /></mesh>
      {/* the padded collar and the sock in it */}
      <mesh position={[0.58, 1.13, 0]} rotation={[Math.PI / 2, 0.06, 0]} scale={[1.35, 1, 1]} material={trim} castShadow><torusGeometry args={[0.35, 0.09, 14, 40]} /></mesh>
      <mesh position={[0.56, 1.5, 0]} scale={[1.2, 1, 1]} material={phys("sock", { color: "#f1efe9", roughness: 0.95 })} castShadow><cylinderGeometry args={[0.34, 0.36, 1.2, 28]} /></mesh>
    </group>
  );
};

/** a trouser leg from the hem up, with folds stacked over the shoe */
const legGeo = (seed: string, bend: number, len: number, r0: number) => {
  const g = new THREE.CylinderGeometry(1, 1, len, 56, 150, true), p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + len / 2, a = Math.atan2(p.getZ(i), p.getX(i)), t = y / len;
    const low = Math.exp(-y / 1.8), knee = Math.exp(-(((y - 4.4) / 0.9) ** 2));
    // creases: sharp ridges that slant round the leg, stacked over the shoe and behind the knee, fine pulls between
    const q = random(seed) * 6, ridge = (u: number) => Math.pow(1 - Math.abs(Math.sin(u)), 1.8) - 0.3;
    const fold = ridge(y * 3.1 + Math.sin(a + q) * 1.3) * 0.13 * low + ridge(y * 2.6 - Math.sin(a * 1 + q) * 1.6) * 0.07 * knee + ridge(a * 1.5 + y * 0.35 + q) * 0.035 * Math.min(1, y);
    const hem = y < 0.2 ? 0.05 : y < 0.26 ? 0.015 : 0;
    const r = r0 + 0.42 * t + 0.03 * knee + fold + hem;
    p.setXYZ(i, Math.cos(a) * r * 1.12 + bend * Math.sin(Math.min(1, t * 1.6) * Math.PI) , y, Math.sin(a) * r);
  }
  g.computeVertexNormals();
  return g;
};
const Leg: React.FC<{ id: string; cloth: THREE.Material; look: ShoeLook; at: V3; yaw?: number; bend?: number; len?: number }> = ({ id, cloth, look, at, yaw = 0, bend = 0.35, len = 9 }) => {
  const geo = useMemo(() => legGeo(id, bend, len, 0.54), [id, bend, len]);
  return <group position={at} rotation-y={Math.PI + yaw}><Shoe look={look} id={id} /><mesh geometry={geo} position={[0.6, 1.3, 0]} material={cloth} castShadow receiveShadow /></group>;
};

const RED: ShoeLook = { upper: "#e0442c", trim: "#a92a1c", lace: "#fbf8f0", sole: "#f6f2e8" };
/** where the main shoe stands: heel, on step 0, toe pointing down the escalator */
export const SHOE: V3 = [3.55, 0, -1.25];
export const Riders: React.FC = () => {
  const jeans = phys("jeans", { map: denim("jeans", "#5c6f8c", "#8fa3bd", "#3d4d68"), roughness: 0.9 });
  const beige = phys("beige", { map: denim("beige", "#b79f78", "#d3bf9c", "#927b57"), roughness: 0.9 }), dark = phys("darkp", { color: "#2a2c33", roughness: 0.9 });
  const coat = phys("coat", { color: "#2f6f73", roughness: 0.9 }), coat2 = phys("coat2", { color: "#d08a2e", roughness: 0.9 });
  const body = (at: V3, m: THREE.Material) => (
    <group position={at}>
      <mesh position={[-0.6, 12, 0]} material={m} castShadow scale={[0.72, 1, 1.05]}><cylinderGeometry args={[1.9, 2.3, 7.4, 36]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[-0.7, 12.2, s * 2.35]} rotation-x={s * -0.06} material={m} castShadow><capsuleGeometry args={[0.52, 5.4, 8, 20]} /></mesh>)}
      <mesh position={[-0.6, 17.6, 0]} material={phys("skin", { color: "#b9805c", roughness: 0.7 })} castShadow scale={[1, 1.2, 0.9]}><sphereGeometry args={[1.05, 32, 24]} /></mesh>
      <mesh position={[-0.35, 17.95, 0]} material={phys("hair", { color: "#2a1c14", roughness: 0.9 })} scale={[1, 1.1, 0.98]}><sphereGeometry args={[1.12, 32, 24, 0, Math.PI * 2, 0, 1.45]} /></mesh>
    </group>
  );
  const y = (k: number) => k * RISE, x = (k: number) => k * DEPTH + 3.55;
  return (
    <group>
      <Leg id="a" cloth={jeans} look={RED} at={SHOE} yaw={0.05} />
      <Leg id="b" cloth={jeans} look={RED} at={[3.7, 0, -3.05]} yaw={-0.12} />
      <Leg id="c" cloth={beige} look={{ upper: "#f0eee8", trim: "#b9b4a8", lace: "#ffffff", sole: "#ffffff" }} at={[x(4), y(4), -6.7]} yaw={0.04} />
      <Leg id="d" cloth={beige} look={{ upper: "#f0eee8", trim: "#b9b4a8", lace: "#ffffff", sole: "#ffffff" }} at={[x(4), y(4), -8.5]} yaw={-0.06} />
      {body([x(4), y(4), -7.6], coat)}
      <Leg id="e" cloth={dark} look={{ upper: "#2b2d33", trim: "#17181b", lace: "#777777", sole: "#dddddd" }} at={[x(9), y(9), -1.8]} />
      <Leg id="f" cloth={dark} look={{ upper: "#2b2d33", trim: "#17181b", lace: "#777777", sole: "#dddddd" }} at={[x(9), y(9), -3.6]} />
      {body([x(9), y(9), -2.7], coat2)}
    </group>
  );
};

/** the station hall round it: tiled walls with lit posters, a ceiling with light strips that follows the slope */
export const Hall: React.FC = () => (
  <group>
    {[1, -1].map((s) => {
      const z = s > 0 ? 9 : -WIDE - 9;
      return (
        <group key={s}>
          <mesh position={[40, 30, z]} rotation-y={s > 0 ? Math.PI : 0} material={M.tile()} receiveShadow><planeGeometry args={[150, 130]} /></mesh>
          {Array.from({ length: 6 }, (_, i) => {
            const x = 4 + i * 15;
            return (
              <group key={i} position={[x, x * TAN + 7.5, z - s * 0.3]}>
                <mesh material={M.frame()}><boxGeometry args={[7.4, 10.4, 0.5]} /></mesh>
                <mesh position={[0, 0, -s * 0.28]} rotation-y={s > 0 ? Math.PI : 0} material={phys(`poster${i % 3}`, { color: ["#2f8fb8", "#e8a33a", "#c9553f"][i % 3]!, emissive: ["#1c5d7c", "#8a5a14", "#7a2c20"][i % 3]!, emissiveIntensity: 0.6, roughness: 0.4 })}><planeGeometry args={[6.6, 9.6]} /></mesh>
                <mesh position={[0, -1.4, -s * 0.31]} rotation-y={s > 0 ? Math.PI : 0} material={phys("posterIn", { color: "#fff3dc", roughness: 0.5 })}><circleGeometry args={[1.9, 40]} /></mesh>
              </group>
            );
          })}
          <Along up={2.6} z={s > 0 ? 5.2 : -WIDE - 5.2} h={0.4} d={7.6} material={M.concrete()} />
        </group>
      );
    })}
  </group>
);
