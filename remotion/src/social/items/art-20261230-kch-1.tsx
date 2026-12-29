// The art of 2026-12-30, Kaise Chalta Hai item 1: Chand Baori (Abhaneri, Rajasthan) cut open down the middle, in metres.
// Ground level is y = 0, the cut plane is z = 0 and the viewer stands on +z. The back wall (z < 0) and the left wall
// (x < 0) are two of the three stepped sides: 13 storeys of double flights, each storey set in from the one above.
// The right side (x > 0) is the pavilion side: a plain plinth with a balcony, then pillared galleries up to the ground.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { earthMaterial, rockMaterial } from "../../three/daylight/nature";
import { Human } from "./art-20261222-kch";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (x: number, y: number, z: number) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};

/** the well's numbers */
export const CB = { storeys: 13, H: 1.5, inset: 1.0, half: 17.5, stair: 0.72, risers: 7, tread: 0.25, land: 0.5, back: 16, pool: 4.2, poolFloor: -20.7, water: -19.9 };
const { H, risers: K } = CB, UNIT = 2 * (CB.land / 2 + (K - 1) * CB.tread), FLOOR = -CB.storeys * H;
/** half-width of the pit at storey i (0 = the top one) */
export const halfAt = (i: number) => CB.half - i * CB.inset;
/** the pavilion's gallery tiers: front edge x, floor y, roof y */
const TIERS = [{ f: 6.3, y0: -12, y1: -7.5 }, { f: 8.3, y0: -7.5, y1: -3.6 }, { f: 10.3, y0: -3.6, y1: 0 }, { f: 12.3, y0: 0, y1: 3.7 }];
const PLINTH = 4.8;
const frontAt = (y: number) => { let f = PLINTH; for (const t of TIERS) if (y >= t.y0) f = t.f; return f; };

type RGB = [number, number, number];
const rgb = (h: string): RGB => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const mixc = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

class Bag {
  P: number[] = []; N: number[] = []; C: number[] = []; I: number[] = [];
  quad(p: V3[], n: V3, c: RGB) {
    const s = this.P.length / 3;
    for (const q of p) { this.P.push(...q); this.N.push(...n); this.C.push(...c); }
    this.I.push(s, s + 1, s + 2, s, s + 2, s + 3);
  }
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: RGB, jit = 0.1) {
    const k = 1 - jit + 2 * jit * hash(x0 * 31.7 + z0 * 7.3, y0 * 17.1 + x1 * 3.3, z1 * 13.3 + y1 * 5.1), col: RGB = [c[0] * k, c[1] * k, c[2] * k];
    this.quad([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], col);
    this.quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], col);
    this.quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], col);
    this.quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], col);
    this.quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], col);
    this.quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], col);
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.C, 3));
    g.setIndex(this.I);
    return g;
  }
}

const STEP = rgb("#96836a"), STEP_DEEP = rgb("#5f6646"), TERR = rgb("#84735c"), BUFF = rgb("#c79f62"), CUT = rgb("#f3e8cf"), DARK = rgb("#241b13"), SAND = rgb("#c9ab78");
/** stone gets darker and greener toward the water */
const depthTone = (c: RGB, y: number) => mixc(c, STEP_DEEP, Math.min(1, Math.max(0, (-y - 7) / 13)) ** 1.4 * 0.75);

/** the top landing of a double flight: wall "back" or "left", storey i, flight n counted from the cut plane / the middle */
export function landing(wall: "back" | "left", i: number, n: number): V3 {
  const a = halfAt(i), u = (i % 2 ? UNIT / 2 : 0) + n * UNIT, d = a - 0.3;
  return wall === "back" ? [u, -i * H, -d] : [-d, -i * H, -u];
}

function build() {
  const terr = new Bag(), steps = new Bag(), pav = new Bag(), cut = new Bag(), dark = new Bag(), top = new Bag();
  /** a pavilion block; where it meets the cut plane its section is shown pale */
  const P = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: RGB = BUFF, jit = 0.07) => {
    pav.box(x0, x1, y0, y1, z0, z1, c, jit);
    if (z1 >= 0) cut.quad([[x0, y0, 0.03], [x1, y0, 0.03], [x1, y1, 0.03], [x0, y1, 0.03]], [0, 0, 1], CUT);
  };
  // the ground, one slab a storey, each set in from the one above
  for (let i = 0; i < CB.storeys; i++) {
    const a = halfAt(i), y1 = -i * H, y0 = y1 - H, c = depthTone(TERR, y0 + H / 2);
    terr.box(-80, -a, y0, y1, -80, 0, c, 0.04);
    terr.box(-a, CB.back, y0, y1, -80, -a, c, 0.04);
  }
  terr.box(CB.back, 80, FLOOR, 0, -80, 0, TERR, 0);
  terr.box(-80, -CB.pool, CB.poolFloor, FLOOR, -80, 0, depthTone(TERR, FLOOR), 0);
  terr.box(-CB.pool, CB.back, CB.poolFloor, FLOOR, -80, -CB.pool, depthTone(TERR, FLOOR), 0);
  terr.box(-80, 80, -70, CB.poolFloor, -80, 0, depthTone(TERR, FLOOR), 0);
  // the flights: every storey a row of double flights, a half step sideways from the row above
  for (let i = 0; i < CB.storeys; i++) {
    const a = halfAt(i), yTop = -i * H, yBot = yTop - H, h = H / K, off = i % 2 ? UNIT / 2 : 0;
    const xr = frontAt(yBot + 0.01), base = depthTone(STEP, yBot);
    for (let n = -8; n <= 8; n++) {
      const c = off + n * UNIT;
      for (let j = 1; j < K; j++) {
        const half = CB.land / 2 + j * CB.tread, y1 = yTop - j * h;
        // back wall, along x
        const x0 = Math.max(c - half, -a), x1 = Math.min(c + half, xr);
        if (x1 > x0 + 0.01) steps.box(x0, x1, yBot, y1, -a, -a + CB.stair, base, 0.09);
        // left wall, along z (cut at z = 0)
        const z0 = Math.max(-c - half, -a), z1 = Math.min(-c + half, 0);
        if (z1 > z0 + 0.01) {
          steps.box(-a, -a + CB.stair, yBot, y1, z0, z1, base, 0.09);
          if (z1 >= 0) cut.quad([[-a, yBot, 0.03], [-a + CB.stair, yBot, 0.03], [-a + CB.stair, y1, 0.03], [-a, y1, 0.03]], [0, 0, 1], CUT);
        }
      }
    }
  }
  // ---- the pavilion side ----
  P(PLINTH, PLINTH + 1.2, FLOOR, -12, -CB.half, 0);
  P(PLINTH, CB.back, -12.45, -12, -CB.half, 0);
  P(CB.pool, PLINTH + 1.2, CB.poolFloor, FLOOR, -CB.half, 0, depthTone(BUFF, -19));
  P(PLINTH - 0.12, PLINTH + 0.3, -12, -11.45, -CB.half, 0);                                  // the plinth's parapet
  for (let y = -18.6; y < -12.6; y += 2.1) P(PLINTH - 0.1, PLINTH, y, y + 0.22, -CB.half, 0); // string courses
  for (let z = -1.6; z > -10; z -= 2.5) if (Math.abs(z + 4.1) > 1.6) dark.box(PLINTH - 0.03, PLINTH + 0.1, -15.6, -13.9, z - 0.5, z + 0.5, DARK, 0);
  // the balcony (jharokha) that hangs out over the water
  {
    const zc = -4.1, w = 1.5, x0 = 3.3, yf = -16.3;
    P(x0, PLINTH, yf - 0.25, yf, zc - w, zc + w);
    for (let s = 0; s < 3; s++) P(x0 + 0.35 + s * 0.38, PLINTH, yf - 0.25 - (s + 1) * 0.3, yf - 0.25 - s * 0.3, zc - w + 0.2, zc + w - 0.2);
    for (const z of [zc - w + 0.12, zc - 0.14, zc + w - 0.4]) for (const x of [x0 + 0.08]) {
      P(x, x + 0.28, yf, yf + 1.9, z, z + 0.28);
      P(x - 0.06, x + 0.34, yf + 1.9, yf + 2.1, z - 0.06, z + 0.34);
    }
    P(x0, x0 + 0.12, yf, yf + 0.55, zc - w, zc + w);
    P(x0 - 0.3, PLINTH, yf + 2.1, yf + 2.3, zc - w - 0.3, zc + w + 0.3);
    for (let s = 0; s < 4; s++) P(x0 + 0.1 + s * 0.16, PLINTH, yf + 2.3 + s * 0.22, yf + 2.52 + s * 0.22, zc - w + 0.25 + s * 0.3, zc + w - 0.25 - s * 0.3);
    dark.box(PLINTH - 0.03, PLINTH + 0.1, yf, yf + 1.9, zc - 0.9, zc + 0.9, DARK, 0);
  }
  const arcades: { f: number; y0: number; h: number }[] = [];
  TIERS.forEach((t, k) => {
    const roof = t.y1 - 0.38, last = k === TIERS.length - 1;
    P(t.f - 0.55, CB.back, roof, t.y1, -CB.half - (last ? 4 : 0), 0);                           // floor slab over it, with an eave
    P(t.f - 0.7, t.f - 0.5, roof + 0.1, roof + 0.3, -CB.half - (last ? 4 : 0), 0);
    P(t.f + 3.3, t.f + 3.7, t.y0, roof, -CB.half - (last ? 4 : 0), 0, mixc(BUFF, DARK, 0.25));   // the gallery's back wall
    if (!last) P(CB.back - 0.5, CB.back, t.y0, roof, -CB.half, 0);
    for (let z = -2.2; z > -CB.half - (last ? 4 : 0); z -= 2.5) dark.box(t.f + 3.27, t.f + 3.4, t.y0, t.y0 + 2.1, z - 0.45, z + 0.45, DARK, 0);
    if (k === 0) {
      // the oldest storey: square pillars with brackets under a beam
      for (let z = -0.02; z > -CB.half; z -= 2.5) {
        P(t.f + 0.1, t.f + 0.55, t.y0, roof - 0.5, z - 0.45, z);
        P(t.f, t.f + 0.65, t.y0, t.y0 + 0.3, z - 0.55, z + (z > -0.1 ? 0 : 0.1));
        P(t.f - 0.05, t.f + 0.7, roof - 0.75, roof - 0.5, z - 0.85, Math.min(0, z + 0.4));
      }
      P(t.f + 0.05, t.f + 0.6, roof - 0.5, roof, -CB.half, 0);
    } else arcades.push({ f: t.f + 0.12, y0: t.y0, h: roof - t.y0 });
    if (!last) P(TIERS[k + 1]!.f - 2.0 + 0.02, TIERS[k + 1]!.f - 1.85, t.y1, t.y1 + 0.5, -CB.half, 0); // parapet of the terrace above
  });
  // the roof: parapet and a small domed kiosk
  { const t = TIERS[3]!; P(t.f - 0.5, t.f - 0.3, t.y1, t.y1 + 0.6, -CB.half - 4, 0); P(CB.back - 0.2, CB.back, t.y1, t.y1 + 0.6, -CB.half - 4, 0); }
  // the walk round the rim and the pillared verandah that encloses the well
  top.box(-80, -27, 0, 0.06, -80, 0, SAND, 0); top.box(-27, 80, 0, 0.06, -80, -27, SAND, 0); top.box(CB.back + 4.5, 80, 0, 0.06, -27, 0, SAND, 0);
  const V = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: RGB = BUFF) => P(x0, x1, y0, y1, z0, z1, mixc(c, TERR, 0.35));
  V(-25.6, -25.2, 0, 3.2, -25.6, 0); V(-25.6, CB.back + 4, 0, 3.2, -25.6, -25.2);
  V(-25.8, -21.2, 3.2, 3.6, -25.8, 0); V(-25.8, CB.back + 4, 3.2, 3.6, -25.8, -21.2);
  V(-25.8, -21.0, 3.6, 3.75, -25.8, 0); V(-25.8, CB.back + 4, 3.6, 3.75, -25.8, -21.0);
  V(-22.2, -21.4, 0, 0.35, -22.2, 0); V(-22.2, TIERS[3]!.f, 0, 0.35, -22.2, -21.4);
  for (let z = -0.02; z > -21; z -= 2.6) { V(-22.0, -21.6, 0.35, 2.85, z - 0.4, z); V(-22.15, -21.45, 2.85, 3.2, z - 0.6, Math.min(0, z + 0.2)); }
  for (let x = -22; x < TIERS[3]!.f - 0.5; x += 2.6) { V(x, x + 0.4, 0.35, 2.85, -22.0, -21.6); V(x - 0.2, x + 0.6, 2.85, 3.2, -22.15, -21.45); }
  for (let z = -1.4; z > -21; z -= 2.6) dark.box(-25.22, -25.1, 0.35, 2.4, z - 0.5, z + 0.5, DARK, 0);
  for (let x = -20.6; x < TIERS[3]!.f - 1; x += 2.6) dark.box(x + 0.8, x + 1.8, 0.35, 2.4, -25.22, -25.1, DARK, 0);
  return { terr: terr.geo(), steps: steps.geo(), pav: pav.geo(), cut: cut.geo(), dark: dark.geo(), top: top.geo(), arcades };
}

/** a wall of pointed arches `len` long and `h` high, lying in the shape's x-y plane */
function arcadeGeo(len: number, h: number, bay = 2.5, depth = 0.42) {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len, h); s.lineTo(0, h); s.closePath();
  const w = bay * 0.66, spring = h * 0.56, rise = Math.min(h * 0.3, 1.0);
  for (let c = bay / 2; c + w / 2 < len - 0.05; c += bay) {
    const p = new THREE.Path(), a = c - w / 2, b = c + w / 2;
    p.moveTo(a, 0.06); p.lineTo(b, 0.06); p.lineTo(b, spring);
    p.quadraticCurveTo(b, spring + rise * 0.72, c, spring + rise);
    p.quadraticCurveTo(a, spring + rise * 0.72, a, spring);
    p.closePath(); s.holes.push(p);
  }
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 });
}

/** the cut face of the ground at z = 0: earth, with the stone lining of the stepped side */
function sectionShapes() {
  const prof: [number, number][] = [[-halfAt(0), 0]];
  for (let i = 0; i < CB.storeys; i++) prof.push([-halfAt(i), -(i + 1) * H], [-halfAt(i + 1), -(i + 1) * H]);
  const earth = new THREE.Shape();
  earth.moveTo(-80, 0);
  for (const [x, y] of prof) earth.lineTo(x, y);
  earth.lineTo(-CB.pool, FLOOR); earth.lineTo(-CB.pool, CB.poolFloor); earth.lineTo(PLINTH + 1.2, CB.poolFloor); earth.lineTo(PLINTH + 1.2, -12.45); earth.lineTo(CB.back, -12.45); earth.lineTo(CB.back, 0); earth.lineTo(80, 0); earth.lineTo(80, -70); earth.lineTo(-80, -70); earth.closePath();
  const lining = new THREE.Shape(), dx = -1.3, dy = -0.75;
  lining.moveTo(-halfAt(0) - 4, 0);
  for (const [x, y] of prof) lining.lineTo(x, y);
  lining.lineTo(-CB.pool, FLOOR); lining.lineTo(-CB.pool, CB.poolFloor);
  lining.lineTo(PLINTH + 1.2, CB.poolFloor); lining.lineTo(PLINTH + 1.2, CB.poolFloor - 0.7); lining.lineTo(-CB.pool - 1.2, CB.poolFloor - 0.7); lining.lineTo(-CB.pool - 1.2, FLOOR + dy);
  for (let k = prof.length - 1; k >= 1; k--) lining.lineTo(prof[k]![0] + dx, prof[k]![1] + dy);
  lining.lineTo(-halfAt(0) + dx, -0.5); lining.lineTo(-halfAt(0) - 4, -0.5); lining.closePath();
  return { earth: new THREE.ShapeGeometry(earth), lining: new THREE.ShapeGeometry(lining) };
}

const Tree: React.FC<{ at: V3; s?: number; seed: number; leaf: THREE.Material; bark: THREE.Material }> = ({ at, s = 1, seed, leaf, bark }) => (
  <group position={at} scale={s}>
    <mesh material={bark} position={[0, 2, 0]}><cylinderGeometry args={[0.28, 0.42, 4, 7]} /></mesh>
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
      <mesh key={k} material={leaf} castShadow position={[(hash(seed, k, 1) - 0.5) * 5.2, 4.4 + hash(seed, k, 2) * 3, (hash(seed, k, 3) - 0.5) * 5.2]} scale={[1, 0.7, 1]}>
        <icosahedronGeometry args={[1.3 + hash(seed, k, 4) * 1.1, 2]} />
      </mesh>
    ))}
  </group>
);

/** the whole place */
export const ChandBaori: React.FC = () => {
  const g = useMemo(build, []);
  const sec = useMemo(sectionShapes, []);
  const m = useMemo(() => ({
    terr: rockMaterial({ tint: "#ffffff", scale: 2.2, cracks: 0.3, dust: 0.35, bump: 0.6, vertexColors: true, seed: 3 }),
    steps: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93 }),
    pav: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
    flat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
    arch: new THREE.MeshStandardMaterial({ color: "#c79f62", roughness: 0.9 }),
    earth: earthMaterial({ layers: [{ color: "#c2a16c", depth: 2.5 }, { color: "#d0b07c", depth: 9 }, { color: "#b08a5c", depth: 17 }, { color: "#8c6a48", depth: 26 }, { color: "#6f5238", depth: 45 }], top: 0, depth: 46, stones: 0.5, wave: 1.1, seed: 5 }),
    lining: new THREE.MeshStandardMaterial({ color: "#f3e8cf", roughness: 1 }),
    water: new THREE.MeshStandardMaterial({ color: "#3f6418", roughness: 0.22, metalness: 0.05, emissive: "#2c5a10", emissiveIntensity: 0.3 }),
    waterCut: new THREE.MeshStandardMaterial({ color: "#35601c", roughness: 0.5, emissive: "#22520f", emissiveIntensity: 0.35 }),
    leaf: new THREE.MeshStandardMaterial({ color: "#3f6a2c", roughness: 0.95 }),
    leaf2: new THREE.MeshStandardMaterial({ color: "#58782f", roughness: 0.95 }),
    algae: new THREE.MeshStandardMaterial({ color: "#63892a", roughness: 0.6 }),
    bark: new THREE.MeshStandardMaterial({ color: "#5a4634", roughness: 1 }),
    house: new THREE.MeshStandardMaterial({ color: "#d9c39a", roughness: 1 }),
    dome: new THREE.MeshStandardMaterial({ color: "#d9c093", roughness: 0.85 }),
  }), []);
  const arches = useMemo(() => g.arcades.map((a, k) => ({ ...a, geo: arcadeGeo(CB.half + (k === g.arcades.length - 1 ? 4 : 0), a.h) })), [g]);
  return (
    <group>
      <mesh geometry={g.terr} material={m.terr} castShadow receiveShadow />
      <mesh geometry={g.steps} material={m.steps} castShadow receiveShadow />
      <mesh geometry={g.pav} material={m.pav} castShadow receiveShadow />
      <mesh geometry={g.top} material={m.flat} receiveShadow />
      <mesh geometry={g.dark} material={m.flat} />
      <mesh geometry={g.cut} material={m.flat} />
      {arches.map((a) => <mesh key={a.f} geometry={a.geo} material={m.arch} position={[a.f, a.y0, 0]} rotation-y={Math.PI / 2} castShadow receiveShadow />)}
      <mesh geometry={sec.earth} material={m.earth} position={[0, 0, 0.01]} />
      <mesh geometry={sec.lining} material={m.lining} position={[0, 0, 0.02]} />
      {/* the green water */}
      <mesh material={m.water} position={[0, CB.water, -CB.pool / 2]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[CB.pool * 2, CB.pool]} /></mesh>
      <mesh material={m.waterCut} position={[0, (CB.water + CB.poolFloor) / 2, 0.04]}><planeGeometry args={[CB.pool * 2, CB.water - CB.poolFloor]} /></mesh>
      {Array.from({ length: 60 }, (_, k) => (
        <mesh key={k} material={m.algae} position={[(hash(k, 1, 7) - 0.5) * 7.6, CB.water + 0.02 + k * 0.001, -0.3 - hash(k, 2, 7) * 3.6]} rotation-x={-Math.PI / 2} scale={[1 + hash(k, 3, 7) * 1.6, 0.6 + hash(k, 4, 7), 1]}>
          <circleGeometry args={[0.14 + hash(k, 5, 7) * 0.2, 12]} />
        </mesh>
      ))}
      {/* the kiosk on the pavilion's roof */}
      <group position={[14.1, TIERS[3]!.y1, -7]}>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <mesh key={`${a}${b}`} material={m.dome} position={[a! * 0.9, 1.1, b! * 0.9]} castShadow><boxGeometry args={[0.22, 2.2, 0.22]} /></mesh>)}
        <mesh material={m.dome} position={[0, 2.3, 0]} castShadow><boxGeometry args={[2.6, 0.2, 2.6]} /></mesh>
        <mesh material={m.dome} position={[0, 2.4, 0]} castShadow><sphereGeometry args={[1.05, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh material={m.dome} position={[0, 3.55, 0]}><coneGeometry args={[0.1, 0.5, 8]} /></mesh>
      </group>
      {/* the village behind: neem trees and flat-roofed houses */}
      {Array.from({ length: 70 }, (_, k) => {
        const u = (k % 35 + hash(k, 5, 9)) / 35, back = k % 4 !== 0;
        const at: V3 = back ? [lerp(-50, 50, u), 0, -30 - hash(k, 6, 2) * 34] : [-30 - hash(k, 7, 3) * 14, 0, lerp(-28, -2, hash(k, 5, 9))];
        return <Tree key={k} at={at} s={0.95 + hash(k, 8, 4) * 0.6} seed={k} leaf={k % 2 ? m.leaf : m.leaf2} bark={m.bark} />;
      })}
      {Array.from({ length: 16 }, (_, k) => (
        <Tree key={k} at={[CB.back + 9 + hash(k, 9, 1) * 26, 0, -26 + hash(k, 9, 2) * 24]} s={0.95 + hash(k, 9, 3) * 0.6} seed={k + 100} leaf={k % 2 ? m.leaf : m.leaf2} bark={m.bark} />
      ))}
      {Array.from({ length: 9 }, (_, k) => {
        const w = 6 + hash(k, 2, 2) * 5, hh = 3.4 + hash(k, 3, 3) * 2.6;
        return <mesh key={k} material={m.house} position={[-58 + k * 15 + hash(k, 4, 4) * 5, hh / 2, -44 - hash(k, 5, 5) * 14]} castShadow><boxGeometry args={[w, hh, 6]} /></mesh>;
      })}
    </group>
  );
};

/** people on the steps, for size */
export const Visitors: React.FC = () => {
  const on = (p: V3, dz = 0, dx = 0): V3 => [p[0] + dx, p[1], p[2] + dz];
  return (
    <group>
      <Human at={on(landing("back", 4, -1))} yaw={-Math.PI / 2} saree shirt="#c8322b" pants="#c8322b" s={1.04} />
      <Human at={on(landing("back", 8, 0))} yaw={-Math.PI / 2} shirt="#f2ead8" pants="#3a4a63" s={1.04} />
      <Human at={on(landing("left", 3, 0))} yaw={0} shirt="#e8a81c" pants="#2e3440" s={1.04} arm={0.3} />
      <Human at={on(landing("left", 9, 1))} yaw={0} saree shirt="#2f7f8f" pants="#2f7f8f" s={1.04} />
      <Human at={[-19.6, 0, -6]} yaw={0.4} shirt="#ffffff" pants="#5a4a3a" s={1.04} />
      <Human at={[7.4, -7.5, -1.6]} yaw={Math.PI} shirt="#7a3fa0" pants="#2e3440" s={1.04} />
    </group>
  );
};
