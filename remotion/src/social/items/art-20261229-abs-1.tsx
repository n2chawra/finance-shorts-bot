/**
 * An outdoor brass padlock locked on a chain on a wet steel gate, seen from below, and a bare hand bringing its key
 * (S-20261229-abs-1). 1 unit = 1 cm. The lock's underside is y = 0, its front faces +z; the gate is behind it at z = GATE.
 * Real proportions: a 64 mm solid brass body, an 11 mm hardened steel shackle, a pin-tumbler plug with a zigzag
 * keyway along the body, and beside it a plain 5 mm hole.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, mat, speckle, type Pose } from "./art-20261225-abs-1";

const phys = (k: string, p: THREE.MeshPhysicalMaterialParameters) => mat(`abs29-${k}`, () => new THREE.MeshPhysicalMaterial(p));
const basic = (k: string, p: THREE.MeshBasicMaterialParameters) => mat(`abs29-${k}`, () => new THREE.MeshBasicMaterial(p));
const TAU = Math.PI * 2;
const v2 = (p: [number, number][]) => p.map(([x, y]) => new THREE.Vector2(x, y));

export const GATE = -3.1;
const W = 6.4, D = 3.1, TALL = 4.1;
/** the keyhole's and the tiny hole's middles on the underside (x, z) */
const KEYX = -0.85, HOLEX = 1.62, HZ = 0, PLUG = 0.8, HOLE = 0.27;
const TURN: V3 = [0, 0.1, 0.035];
const place = (p: V3): V3 => { const v = new THREE.Vector3(...p).applyEuler(new THREE.Euler(...TURN)); return [v.x, v.y, v.z]; };
export const TINY = place([HOLEX, 0, HZ]), KEYHOLE = place([KEYX, 0, HZ]);

/** worn, brushed, rain-marked brass */
const brassTex = () => canvasTex("abs29-brass", 1024, 1024, (g) => {
  g.fillStyle = "#d8a545"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1500; i++) { const y = random(`b${i}`) * 1024, x = random(`bx${i}`) * 1024; g.globalAlpha = 0.05 + random(`bo${i}`) * 0.1; g.strokeStyle = random(`bc${i}`) > 0.5 ? "#f6d488" : "#94651d"; g.lineWidth = 1 + random(`bw${i}`) * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 80 + random(`bl${i}`) * 300, y + (random(`bd${i}`) - 0.5) * 5); g.stroke(); }
  g.filter = "blur(14px)";
  for (let i = 0; i < 46; i++) { g.globalAlpha = 0.08 + random(`p${i}`) * 0.13; g.fillStyle = random(`pc${i}`) > 0.35 ? "#7c5219" : "#5f7a55"; g.beginPath(); g.ellipse(random(`px${i}`) * 1024, random(`py${i}`) * 1024, 20 + random(`pr${i}`) * 70, 14 + random(`ps${i}`) * 40, random(`pa${i}`) * 3, 0, 7); g.fill(); }
  g.filter = "none";
  for (let i = 0; i < 60; i++) { const x = random(`s${i}`) * 1024, y = random(`sy${i}`) * 1024, a = random(`sa${i}`) * TAU, l = 20 + random(`sl${i}`) * 120; g.globalAlpha = 0.35; g.strokeStyle = random(`sc${i}`) > 0.4 ? "#fff0c0" : "#6d4712"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.globalAlpha = 1;
}, [0.14, 0.14]);
/** painted sheet steel with rust, runs of rain and beads */
const paintTex = () => canvasTex("abs29-paint", 1024, 1024, (g) => {
  g.fillStyle = "#24606a"; g.fillRect(0, 0, 1024, 1024);
  speckle(g, "pt", 1024, 1024, 2600, ["#2a6a79", "#17434f", "#34798a"], 1, 4, 0.3);
  for (let i = 0; i < 70; i++) { // dirty and wet runs, all straight down
    const x = random(`rx${i}`) * 1024, y = random(`ry${i}`) * 900, l = 120 + random(`rl${i}`) * 600, w = 3 + random(`rw${i}`) * 12, q = g.createLinearGradient(0, y, 0, y + l);
    const c = random(`rc${i}`) > 0.72 ? "150,84,40" : random(`rc${i}`) > 0.35 ? "10,34,42" : "120,176,188"; q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.3, `rgba(${c},.34)`); q.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = q; g.fillRect(x, y, w, l);
  }
  for (let i = 0; i < 40; i++) { const x = random(`cx${i}`) * 1024, y = random(`cy${i}`) * 1024, r = 3 + random(`cr${i}`) ** 3 * 22; g.fillStyle = "#6e3d1f"; g.globalAlpha = 0.7; g.filter = "blur(2px)"; g.beginPath(); for (let k = 0; k < 9; k++) g.lineTo(x + Math.cos((k / 9) * TAU) * r * (0.6 + random(`c${i}${k}`) * 0.6), y + Math.sin((k / 9) * TAU) * r * (0.6 + random(`d${i}${k}`) * 0.6)); g.fill(); g.filter = "none"; g.globalAlpha = 1; }
}, [1 / 22, 1 / 22]);
/** trees and a rain sky far behind the gate, out of focus */
const treesTex = () => canvasTex("abs29-trees", 1024, 1024, (g) => {
  const l = g.createLinearGradient(0, 0, 0, 1024); l.addColorStop(0, "#66757d"); l.addColorStop(1, "#aab7ba"); g.fillStyle = l; g.fillRect(0, 0, 1024, 1024);
  g.filter = "blur(9px)";
  for (let i = 0; i < 520; i++) { const x = random(`tx${i}`) * 1024, y = 1024 * (1 - random(`ty${i}`) ** 1.1 * 1.1), r = 14 + random(`tr${i}`) * 44; g.globalAlpha = 0.55; g.fillStyle = ["#28402f", "#39573a", "#1d3027", "#54704a"][Math.floor(random(`tc${i}`) * 4)]!; g.beginPath(); g.ellipse(x, y, r, r * 0.7, random(`ta${i}`) * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.filter = "none";
});

const M = {
  brass: () => phys("brass", { map: brassTex(), color: "#ffffff", roughness: 0.34, metalness: 0.72, clearcoat: 0.5, clearcoatRoughness: 0.12, emissive: "#5a3a08", emissiveIntensity: 0.22 }),
  plug: () => phys("plug", { color: "#f1c462", roughness: 0.3, metalness: 0.7, emissive: "#6b4a10", emissiveIntensity: 0.3 }),
  key: () => phys("key", { color: "#d5dadd", roughness: 0.28, metalness: 0.8, emissive: "#4d5357", emissiveIntensity: 0.35, side: THREE.DoubleSide }),
  steel: () => phys("steel", { color: "#c3cbd0", envMapIntensity: 0.5, roughness: 0.26, metalness: 0.9, clearcoat: 0.6, emissive: "#2c3337", emissiveIntensity: 0.3 }),
  chain: () => phys("chain", { map: canvasTex("abs29-zinc", 256, 256, (g) => { g.fillStyle = "#a6afb3"; g.fillRect(0, 0, 256, 256); speckle(g, "zn", 256, 256, 260, ["#c9d0d2", "#7f898e", "#8d5a34"], 2, 9, 0.35); }, [3, 1]), roughness: 0.36, metalness: 0.7, clearcoat: 0.5, emissive: "#1f2528", emissiveIntensity: 0.3 }),
  dark: () => basic("dark", { color: "#050403" }),
  bore: () => phys("bore", { color: "#3d2809", roughness: 0.7, metalness: 0.3, side: THREE.DoubleSide }),
  paint: () => phys("paint", { map: paintTex(), roughness: 0.45, envMapIntensity: 0.5, metalness: 0.05, clearcoat: 0.5, clearcoatRoughness: 0.15 }),
  bar: () => phys("bar", { color: "#1d4a52", roughness: 0.45, envMapIntensity: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.15 }),
  skin: () => phys("skin", { map: canvasTex("abs29-skin", 512, 512, (g) => { g.fillStyle = "#c08058"; g.fillRect(0, 0, 512, 512); speckle(g, "hd", 512, 512, 5200, ["#b37450", "#cf9068", "#a96a47"], 1, 3.4, 0.35); }, [0.3, 0.3]), roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  nail: () => phys("nail", { color: "#e3ab90", roughness: 0.25, clearcoat: 0.6 }),
  coat: () => phys("coat", { color: "#d63f2c", roughness: 0.3, clearcoat: 0.7 }),
};
const Me: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; s?: V3; cast?: boolean }> = ({ g, m, p, r, s, cast = true }) => <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow={cast} receiveShadow />;

const roundRect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false); return s;
};
/** the keyway: a slim zigzag slot along x, seen on the plug's end */
const SLOT: [number, number][] = [[-0.6, 0.13], [-0.3, 0.13], [-0.2, 0.02], [0.02, 0.02], [0.12, 0.15], [0.36, 0.15], [0.44, 0.07], [0.6, 0.07], [0.6, -0.12], [0.36, -0.12], [0.26, -0.03], [0.08, -0.03], [-0.04, -0.17], [-0.26, -0.17], [-0.36, -0.07], [-0.6, -0.07]];
/** a clear rain bead, painted: a dark upper rim, light gathered at the bottom, one bright point */
const dropTex = () => canvasTex("abs29-drop", 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  g.save(); g.beginPath(); g.arc(64, 64, 56, 0, 7); g.clip();
  const l = g.createLinearGradient(0, 8, 0, 120); l.addColorStop(0, "rgba(20,14,4,.62)"); l.addColorStop(0.45, "rgba(30,22,8,.16)"); l.addColorStop(0.7, "rgba(255,255,255,.12)"); l.addColorStop(1, "rgba(255,255,255,.62)"); g.fillStyle = l; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "rgba(15,12,6,.45)"; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 55, 0, 7); g.stroke(); g.restore();
  g.filter = "blur(2px)"; g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(44, 40, 11, 8, -0.6, 0, 7); g.fill(); g.filter = "none";
});
const Bead: React.FC<{ p: V3; r: number; n: V3; stretch?: number }> = ({ p, r, n, stretch = 1 }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n).normalize()), [n]);
  return <mesh position={[p[0] + n[0] * 0.015, p[1] + n[1] * 0.015, p[2] + n[2] * 0.015]} quaternion={q} scale={[r * 2, r * 2 * stretch, 1]} material={basic("drop", { map: dropTex(), transparent: true, depthWrite: false })}><planeGeometry args={[1, 1]} /></mesh>;
};

const Lock: React.FC = () => {
  const g = useMemo(() => {
    const s = roundRect(W - 0.24, D - 0.24, 0.72);
    for (const [x, r] of [[KEYX, PLUG + 0.1], [HOLEX, HOLE + 0.07]] as const) { const h = new THREE.Path(); h.absarc(x, HZ, r, 0, TAU, true); s.holes.push(h); }
    // shape y = world -z after the turn; extruded along +y
    const body = new THREE.ExtrudeGeometry(s, { depth: TALL - 0.24, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 5, curveSegments: 40 }).rotateX(-Math.PI / 2).translate(0, 0.12, 0);
    const ps = new THREE.Shape(); ps.absarc(0, 0, PLUG - 0.05, 0, TAU, false); ps.holes.push(new THREE.Path(v2(SLOT)));
    const plug = new THREE.ExtrudeGeometry(ps, { depth: 0.9, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 48 }).rotateX(-Math.PI / 2);
    const sx = 2.02, up = TALL + 1.9;
    const arc = Array.from({ length: 25 }, (_, i) => new THREE.Vector3(-Math.cos((i / 24) * Math.PI) * sx, up + Math.sin((i / 24) * Math.PI) * sx, 0));
    const pts = [new THREE.Vector3(-sx, TALL - 0.5, 0), new THREE.Vector3(-sx, TALL + 1, 0), ...arc, new THREE.Vector3(sx, TALL + 1, 0), new THREE.Vector3(sx, TALL - 0.5, 0)];
    return { body, plug, shackle: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), 120, 0.55, 28), collar: new THREE.TorusGeometry(0.62, 0.09, 12, 40) };
  }, []);
  const beads = useMemo(() => {
    const out: { p: V3; r: number; n: V3; stretch?: number }[] = [];
    for (let i = 0; i < 95; i++) { const r = 0.035 + random(`fr${i}`) ** 3 * 0.13; out.push({ p: [(random(`fx${i}`) - 0.5) * (W - 1.6), 0.35 + random(`fy${i}`) * (TALL - 0.7), D / 2], r, n: [0, 0, 1], stretch: 1.1 + random(`fs${i}`) * 0.5 }); }
    for (let i = 0; i < 70; i++) { // underside: well away from both holes
      const x = (random(`ux${i}`) - 0.5) * (W - 1), z = (random(`uz${i}`) - 0.5) * (D - 0.6), r = 0.03 + random(`ur${i}`) ** 3 * 0.09;
      if (Math.hypot(x - KEYX, z) < 1.12 || Math.hypot(x - HOLEX, z) < 0.95) continue; out.push({ p: [x, 0, z], r, n: [0, -1, 0] });
    }
    return out;
  }, []);
  return (
    <group rotation={TURN}>
      <Me g={g.body} m={M.brass()} />
      <Me g={g.plug} m={M.plug()} p={[KEYX, 0.09, HZ]} />
      <mesh position={[KEYX, 0.75, HZ]} rotation-x={Math.PI / 2} material={M.dark()}><circleGeometry args={[PLUG + 0.12, 40]} /></mesh>
      <mesh position={[HOLEX, 0.65, HZ]} material={M.bore()}><cylinderGeometry args={[HOLE - 0.015, HOLE - 0.015, 1.2, 40, 1, true]} /></mesh>
      <mesh position={[HOLEX, 0.5, HZ]} rotation-x={Math.PI / 2} material={M.dark()}><circleGeometry args={[HOLE, 40]} /></mesh>
      <Me g={g.shackle} m={M.steel()} />
      {[-2.02, 2.02].map((x) => <Me key={x} g={g.collar} m={M.brass()} p={[x, TALL + 0.02, 0]} r={[Math.PI / 2, 0, 0]} />)}
      {beads.map((b, i) => <Bead key={i} {...b} />)}
    </group>
  );
};

/** one welded chain link along a -> b, turned about its length by `roll` */
const linkGeo = (() => { let t: THREE.BufferGeometry | null = null; return () => {
  if (t) return t;
  const L = 1.25, r = 0.82, pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI; pts.push(new THREE.Vector3(L + Math.cos(a) * r, Math.sin(a) * r, 0)); }
  for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + (i / 12) * Math.PI; pts.push(new THREE.Vector3(-L + Math.cos(a) * r, Math.sin(a) * r, 0)); }
  return (t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, "centripetal"), 110, 0.34, 18, true));
}; })();
/** `first` moves the link on the shackle clear of it: an offset and a turn about its length */
const Chain: React.FC<{ pts: V3[]; roll?: number; first?: { by: V3; turn: number } }> = ({ pts, roll = 0, first }) => {
  const at = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), PITCH = 3.3, n = Math.max(1, Math.round(c.getLength() / PITCH));
    return Array.from({ length: n }, (_, i) => {
      const u = (i + 0.5) / n, p = c.getPointAt(u), t = c.getTangentAt(u), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), t);
      return { p, q: q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), roll + (i % 2) * (Math.PI / 2) + (random(`cr${i}${roll}`) - 0.5) * 0.3)) };
    }).map((l, i) => (i || !first ? l : { p: l.p.clone().add(new THREE.Vector3(...first.by)), q: l.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), first.turn)) }));
  }, [pts, roll, first]);
  return <>{at.map((l, i) => <mesh key={i} geometry={linkGeo()} material={M.chain()} position={l.p} quaternion={l.q} castShadow receiveShadow />)}</>;
};

const PANEL = 15;
const Gate: React.FC = () => {
  const box = (w: number, h: number, d: number, p: V3, m: THREE.Material, k: string) => <mesh key={k} position={p} material={m} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>;
  const sheet = useMemo(() => { const s = new THREE.PlaneGeometry(40, 60), uv = s.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 40, uv.getY(i) * 60); return s; }, []);
  const beads = useMemo(() => Array.from({ length: 170 }, (_, i) => ({ p: [(random(`gx${i}`) - 0.5) * 22, -6 + random(`gy${i}`) * 20, GATE] as V3, r: 0.05 + random(`gr${i}`) ** 3 * 0.17, n: [0, 0, 1] as V3, stretch: 1.2 + random(`gs${i}`) })), []);
  return (
    <group>
      {[-1, 1].map((k) => (
        <group key={k}>
          <Me g={sheet} m={M.paint()} p={[k * 20.35, PANEL - 30, GATE]} />
          {box(3, 160, 2.4, [k * 1.62, PANEL + 20, GATE - 0.6], M.bar(), `s${k}`)}
          {/* the welded loop the chain goes through */}
          <mesh position={[k * 5.6, 8.4, GATE + 0.1]} rotation={[0, Math.PI / 2, 0]} material={M.steel()} castShadow><torusGeometry args={[1.5, 0.42, 16, 40]} /></mesh>
          {Array.from({ length: 5 }, (_, i) => box(1.6, 100, 1.6, [k * (8.6 + i * 6.2), PANEL + 50, GATE - 0.8], M.bar(), `b${k}${i}`))}
          {box(40, 3, 3, [k * 20.5, PANEL + 1, GATE - 0.6], M.bar(), `r${k}`)}
        </group>
      ))}
      {beads.map((b, i) => <Bead key={i} {...b} />)}
    </group>
  );
};

/** smooth union of round bones, turned into one skin (surface nets) */
type Bone = [V3, V3, number, number];
function skin(bones: Bone[], k: number, step: number): THREE.BufferGeometry {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  bones.forEach(([a, b, r, s]) => [0, 1, 2].forEach((i) => { const m = Math.max(r, s) + 0.3; lo[i] = Math.min(lo[i]!, a[i]! - m, b[i]! - m); hi[i] = Math.max(hi[i]!, a[i]! + m, b[i]! + m); }));
  const f = (x: number, y: number, z: number) => {
    let d = 1e3;
    for (const [a, b, r, s] of bones) {
      const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
      const t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1)));
      const e = Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (r + (s - r) * t), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * 0.25;
    }
    return d;
  };
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i]! - lo[i]!) / step) + 1) as V3, [nx, ny, nz] = n, id = (i: number, j: number, l: number) => i + nx * (j + ny * l);
  const val = new Float32Array(nx * ny * nz), vid = new Int32Array(nx * ny * nz).fill(-1), v: number[] = [], idx: number[] = [];
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[id(i, j, l)] = f(lo[0]! + i * step, lo[1]! + j * step, lo[2]! + l * step);
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, sx = 0, sy = 0, sz = 0;
    for (let e = 0; e < 8; e++) for (const ax of [1, 2, 4]) { if (e & ax) continue; const o = e | ax, A = val[id(i + (e & 1), j + ((e >> 1) & 1), l + (e >> 2))]!, B = val[id(i + (o & 1), j + ((o >> 1) & 1), l + (o >> 2))]!; if (A < 0 === B < 0) continue; const t = A / (A - B); sx += (e & 1) + (ax === 1 ? t : 0); sy += ((e >> 1) & 1) + (ax === 2 ? t : 0); sz += (e >> 2) + (ax === 4 ? t : 0); c++; }
    if (!c) continue; vid[id(i, j, l)] = v.length / 3; v.push(lo[0]! + (i + sx / c) * step, lo[1]! + (j + sy / c) * step, lo[2]! + (l + sz / c) * step);
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const A = val[id(i, j, l)]! < 0;
    if (A !== val[id(i + 1, j, l)]! < 0) quad(vid[id(i, j - 1, l - 1)]!, vid[id(i, j, l - 1)]!, vid[id(i, j, l)]!, vid[id(i, j - 1, l)]!, !A);
    if (A !== val[id(i, j + 1, l)]! < 0) quad(vid[id(i - 1, j, l - 1)]!, vid[id(i - 1, j, l)]!, vid[id(i, j, l)]!, vid[id(i, j, l - 1)]!, !A);
    if (A !== val[id(i, j, l + 1)]! < 0) quad(vid[id(i - 1, j - 1, l)]!, vid[id(i, j - 1, l)]!, vid[id(i, j, l)]!, vid[id(i - 1, j, l)]!, !A);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(v.flatMap((_, i) => (i % 3 ? [] : [v[i]!, v[i + 1]!])), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** a thumbnail laid on the skin: a true oval as the viewer (at `eye`) sees it, in line with the thumb */
function nailOn(hand: THREE.BufferGeometry, eye: V3): THREE.BufferGeometry {
  const tip = new THREE.Vector3(0.3, -4.75, 0.95), z = new THREE.Vector3(...eye).sub(tip).normalize(), y = new THREE.Vector3(0.35, 1.15, -0.25);
  y.addScaledVector(z, -y.dot(z)).normalize();
  const x = new THREE.Vector3().crossVectors(y, z), ray = new THREE.Raycaster(), mesh = new THREE.Mesh(hand, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const R = 14, A = 44, v: number[] = [], idx: number[] = [];
  for (let i = 0; i <= R; i++) for (let j = 0; j < A; j++) {
    const r = i / R, t = (j / A) * TAU, o = tip.clone().addScaledVector(x, Math.cos(t) * r * 0.41).addScaledVector(y, 0.06 + Math.sin(t) * r * 0.52).addScaledVector(z, 4);
    ray.set(o, z.clone().negate()); const d = ray.intersectObject(mesh)[0]?.distance ?? 4;
    const q = o.addScaledVector(z, -d + 0.06 * Math.sqrt(1 - r ** 6) - 0.005); v.push(q.x, q.y, q.z);
    if (i < R) { const a = i * A + j, b = i * A + ((j + 1) % A); idx.push(a, a + A, b + A, a, b + A, b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** a bare hand holding the key by its bow; drawn in its own frame: the key's tip at the origin, pointing up (+y) */
const HandKey: React.FC<{ eye: V3 }> = ({ eye }) => {
  const g = useMemo(() => {
    const cuts = [0, 0.12, 0.3, 0.16, 0.34, 0.2, 0.36, 0.14, 0.26, 0.08], blade: [number, number][] = [[-0.12, 0], [0.18, -0.02], [0.36, -0.22]];
    cuts.forEach((c, i) => blade.push([0.4 - c, -0.3 - i * 0.26], [0.4 - c, -0.42 - i * 0.26]));
    blade.push([0.42, -3.0], [0.62, -3.0], [0.62, -3.35], [0.42, -3.45], [-0.42, -3.45], [-0.62, -3.35], [-0.62, -3.0], [-0.42, -3.0], [-0.42, -0.35]);
    const bow = new THREE.Shape(); bow.absellipse(0, -4.5, 1.3, 1.2, 0, TAU, false, 0); const h = new THREE.Path(); h.absarc(0, -5.1, 0.28, 0, TAU, true); bow.holes.push(h);
    const ex = { depth: 0.2, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 2, curveSegments: 40 };
    const hand = skin([
      // thumb in front of the bow
      [[0.3, -4.75, 0.95], [-0.05, -5.9, 1.2], 0.74, 0.84], [[-0.05, -5.9, 1.2], [-0.35, -7.2, 1.3], 0.84, 0.9], [[-0.35, -7.2, 1.3], [-1.9, -10.2, 0.5], 0.9, 1.5],
      // forefinger behind it, bent
      [[0.75, -4.55, -0.75], [1.5, -6.4, -1.25], 0.72, 0.88], [[1.5, -6.4, -1.25], [0.6, -9.2, -1.6], 0.9, 1.05],
      // the other three, curled under
      [[1.9, -6.6, 0.1], [2.75, -8.1, -1.0], 0.74, 0.9], [[2.75, -8.1, -1.0], [1.2, -10.4, -1.7], 0.92, 1.05],
      [[1.7, -8.4, 0.5], [2.9, -9.9, -0.6], 0.74, 0.9], [[2.9, -9.9, -0.6], [1.0, -12, -1.5], 0.92, 1.05],
      [[-1.5, -11, -0.6], [-4.5, -14.5, -0.4], 2.4, 2.2],
    ], 0.42, 0.11);
    return { blade: new THREE.ExtrudeGeometry(new THREE.Shape(v2(blade)), ex), bow: new THREE.ExtrudeGeometry(bow, ex), hand };
  }, []);
  const nail = useMemo(() => nailOn(g.hand, eye), [g, eye]);
  return (
    <group>
      <group scale={[1, 0.74, 1]}><Me g={g.blade} m={M.key()} /></group>
      <group position={[0, 0.9, 0]}><Me g={g.bow} m={M.key()} />
      <mesh position={[-0.12, -2.2, 0.24]} material={phys("groove", { color: "#6d757a", roughness: 0.5, metalness: 0.6 })}><boxGeometry args={[0.1, 1.8, 0.02]} /></mesh>
      <Me g={g.hand} m={M.skin()} />
      <Me g={nail} m={M.nail()} cast={false} />
      {/* the raincoat's cuff */}
      <mesh position={[-4.6, -14.6, -0.4]} rotation={[0, 0, -0.7]} material={M.coat()} castShadow><cylinderGeometry args={[2.75, 3.3, 5, 48, 1, false]} /></mesh>
      </group>
    </group>
  );
};

const Rain: React.FC = () => {
  const at = useMemo(() => Array.from({ length: 80 }, (_, i) => {
    const near = random(`rn${i}`) > 0.8; return { p: [(random(`rx${i}`) - 0.5) * 15, -6 + random(`ry${i}`) * 24, near ? 3 + random(`rz${i}`) * 2 : -2.4 + random(`rz${i}`) * 2] as V3, l: 0.8 + random(`rl${i}`) * 1.8, r: 0.014 + random(`rr${i}`) * 0.016 };
  }).filter(({ p }) => !(p[1] < 7 && Math.abs(p[0]) < 4.4 && p[2] > -2)), []);
  return <>{at.map((d, i) => <mesh key={i} position={d.p} rotation-z={0.1} material={basic("rain", { color: "#dff1f7", transparent: true, opacity: 0.5, depthWrite: false })}><capsuleGeometry args={[d.r, d.l, 4, 8]} /></mesh>)}</>;
};

/** the whole picture; `tip` is where the key's tip is, `roll` how the hand leans in the picture (radians) */
export const PadlockScene: React.FC<{ pose: Pose; tip: V3; roll: number; size?: number }> = ({ pose, tip, roll, size = 1 }) => {
  const q = useMemo(() => {
    const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...pose.pos), new THREE.Vector3(...pose.look), new THREE.Vector3(0, 1, 0));
    return new THREE.Quaternion().setFromRotationMatrix(m).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25, 0.35, roll, "ZXY")));
  }, [pose, roll]);
  const eye = useMemo(() => new THREE.Vector3(...pose.pos).sub(new THREE.Vector3(...tip)).applyQuaternion(q.clone().invert()).divideScalar(size).toArray() as V3, [pose, tip, q, size]);
  const y = TALL + 3.0;
  return (
    <group>
      <Lock />
      <Chain pts={[[-0.5, y, 0.2], [-3.2, y - 0.7, -0.7], [-6.2, 8.2, GATE + 1.2], [-9.5, 6.9, GATE + 1.1], [-14, 6.4, GATE + 1.0]]} roll={0.5} first={{ by: [0, -0.3, 0.6], turn: -0.2 }} />
      <Chain pts={[[0.5, y, -0.2], [3.2, y - 0.6, -0.7], [6.2, 8.2, GATE + 1.2], [9.5, 6.7, GATE + 1.1], [14, 6.1, GATE + 1.0]]} roll={0.7} />
      <Gate />
      <mesh position={[pose.pos[0], pose.pos[1] + 150 * 0.94, pose.pos[2] - 150 * 0.5]} onUpdate={(m) => m.lookAt(...pose.pos)} material={basic("trees", { map: treesTex(), fog: false })}><planeGeometry args={[150, 150]} /></mesh>
      <group position={tip} quaternion={q} scale={size}><HandKey eye={eye} /></group>
      <Rain />
      {/* the light off the wet ground */}
      <pointLight position={[-7, -13, 9]} color="#fff3df" intensity={420} distance={60} decay={1.8} />
      <pointLight position={[9, -8, 8]} color="#bfe0ff" intensity={190} distance={50} decay={1.8} />
    </group>
  );
};
