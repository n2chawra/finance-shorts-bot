// The Dhola-Sadiya bridge in metres: a long low concrete girder deck on pairs of round piers over a braided, silty
// river with sandbars, green banks and blue hills; an Arjun main battle tank (real size) driving toward the viewer.
// The bridge runs along z, the tank's nose points to +z. Everything stays inside the sky dome (radius 300).
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { BevelGeometry } from "../../three/Bevel";
import { RiverSurface, rockMaterial } from "../../three/daylight/nature";
import { canvasTex, mat, speckle, std } from "./art-20261222-kch";

const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** road surface height and deck width */
export const DY = 9, DW = 12.9;
const Z0 = 70, Z1 = -190, SPAN = 27, PIER0 = -3;

const Box: React.FC<{ s: V3; p: V3; m: THREE.Material; r?: V3; shadow?: boolean }> = ({ s, p, m, r, shadow = true }) => (
  <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow><BevelGeometry args={s} /></mesh>
);

// ---- the bridge ---------------------------------------------------------------------------------------
const Bridge: React.FC = () => {
  const conc = rockMaterial({ tint: "#cdc6b8", scale: 4, cracks: 0, dust: 0, bump: 0.25, seed: 4 });
  const pier = rockMaterial({ tint: "#bdb5a5", scale: 4, cracks: 0, dust: 0, bump: 0.3, wetBelow: 1.6, seed: 9 });
  const len = Z0 - Z1, mid = (Z0 + Z1) / 2;
  const girder = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-3.2, DY - 3.0); s.lineTo(3.2, DY - 3.0); s.lineTo(4.1, DY - 0.75); s.lineTo(6.45, DY - 0.45); s.lineTo(6.45, DY - 0.06);
    s.lineTo(-6.45, DY - 0.06); s.lineTo(-6.45, DY - 0.45); s.lineTo(-4.1, DY - 0.75); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); g.translate(0, 0, Z1); return g;
  }, [len]);
  const road = mat("ds-road", () => {
    const map = canvasTex("ds-road", 512, 512, (g) => { g.fillStyle = "#4a4b4e"; g.fillRect(0, 0, 512, 512); speckle(g, "dsr", 512, 512, 5000, ["#2f3033", "#66676a", "#57585a"], 1, 2.5, 0.6); }, [2, 50]);
    return new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
  });
  const white = std("#ece8dc", 0.8), black = std("#26262a", 0.8), yellow = std("#f2b51d", 0.7), rail = std("#d9d6cc", 0.55, 0.3), seam = std("#8d877b", 0.9);
  const piers: number[] = []; for (let z = PIER0 + SPAN * 2; z > Z1; z -= SPAN) piers.push(z);
  const kerbs: number[] = []; for (let z = Z0; z > -150; z -= 1.6) kerbs.push(z);
  const posts: number[] = []; for (let z = Z0; z > -170; z -= 2.4) posts.push(z);
  const dashes: number[] = []; for (let z = Z0; z > -190; z -= 6) dashes.push(z);
  const seams: number[] = []; for (let z = 45; z > -110; z -= 3.4) seams.push(z);
  return (
    <group>
      <mesh geometry={girder} material={conc} castShadow receiveShadow />
      <mesh position={[0, DY - 0.05, mid]} material={road} receiveShadow><boxGeometry args={[DW - 1.4, 0.1, len]} /></mesh>
      {dashes.map((z) => <Box key={z} s={[0.18, 0.02, 3]} p={[0, DY + 0.01, z]} m={white} shadow={false} />)}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box s={[0.14, 0.02, len]} p={[s * 4.9, DY + 0.01, mid]} m={white} shadow={false} />
          <Box s={[0.75, 0.3, len]} p={[s * 6.05, DY + 0.1, mid]} m={conc} />
          {kerbs.map((z, i) => <Box key={z} s={[0.14, 0.32, 1.6]} p={[s * 5.66, DY + 0.14, z]} m={i % 2 ? black : yellow} shadow={false} />)}
          {posts.map((z) => <Box key={z} s={[0.2, 1.1, 0.22]} p={[s * 6.28, DY + 0.75, z]} m={rail} />)}
          {[0.75, 1.28].map((h) => <Box key={h} s={[0.14, 0.14, len]} p={[s * 6.28, DY + h, mid]} m={rail} />)}
          {seams.map((z) => <Box key={z} s={[0.05, 0.34, 0.05]} p={[s * 6.46, DY - 0.26, z]} m={seam} shadow={false} />)}
        </group>
      ))}
      {piers.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <Box s={[9.4, 1.3, 3.2]} p={[0, DY - 3.65, 0]} m={pier} />
          {[-2.7, 2.7].map((x) => <mesh key={x} position={[x, (DY - 4.2) / 2 - 0.5, 0]} material={pier} castShadow receiveShadow><cylinderGeometry args={[1.15, 1.15, DY - 3.2, 28]} /></mesh>)}
          <Box s={[9, 1.1, 3.6]} p={[0, 0.35, 0]} m={pier} />
          {[-2.5, 2.5].map((x) => <Box key={x} s={[1.1, 0.25, 1.4]} p={[x, DY - 2.95, 0]} m={black} />)}
        </group>
      ))}
    </group>
  );
};

// ---- the river, its sandbars and banks ------------------------------------------------------------------
/** a low irregular mound whose rim dips under the water */
function mound(seed: number, rx: number, rz: number, h: number, inner: string, outer: string) {
  const r = rng(seed);
  const rings = new THREE.RingGeometry(0.001, 1, 72, 8).rotateX(-Math.PI / 2), q = rings.attributes.position as THREE.BufferAttribute;
  const k1 = r() * 6, k2 = r() * 6, col = new Float32Array(q.count * 3), a = new THREE.Color(inner), b = new THREE.Color(outer), c = new THREE.Color();
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), z = q.getZ(i), d = Math.min(1, Math.hypot(x, z)), t = Math.atan2(z, x), w = 1 + 0.2 * Math.sin(3 * t + k1) + 0.1 * Math.sin(7 * t + k2);
    q.setXYZ(i, x * rx * w, h * (1 - d * d) - 0.12 + 0.12 * h * Math.sin(x * 9 + k1) * Math.sin(z * 11 + k2) * (1 - d), z * rz * w);
    c.copy(a).lerp(b, Math.min(1, Math.max(0, (d - 0.45) / 0.4))); col.set([c.r, c.g, c.b], i * 3);
  }
  rings.setAttribute("color", new THREE.BufferAttribute(col, 3)); rings.computeVertexNormals();
  return rings;
}
const BARS: { at: [number, number]; rx: number; rz: number; h: number; yaw: number; green?: boolean }[] = [
  { at: [24, -22], rx: 7, rz: 26, h: 0.9, yaw: 0.5 }, { at: [-28, -30], rx: 12, rz: 40, h: 1.3, yaw: -0.3, green: true },
  { at: [-20, 24], rx: 8, rz: 20, h: 0.8, yaw: -0.5 }, { at: [34, -70], rx: 13, rz: 42, h: 1.2, yaw: 0.45, green: true },
  { at: [6, 34], rx: 5, rz: 13, h: 0.7, yaw: 0.6 }, { at: [-60, -95], rx: 22, rz: 55, h: 1.6, yaw: -0.5, green: true },
  { at: [-12, -105], rx: 9, rz: 30, h: 0.8, yaw: 0.3 }, { at: [70, -130], rx: 28, rz: 50, h: 1.6, yaw: 0.6, green: true },
  { at: [-95, -20], rx: 25, rz: 70, h: 2, yaw: -0.15, green: true }, { at: [30, -160], rx: 18, rz: 34, h: 1, yaw: 0.9 },
];
function trees(list: { p: V3; s: number; c: string }[]) {
  const g = new THREE.IcosahedronGeometry(1, 1), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), list.length), o = new THREE.Object3D(), c = new THREE.Color();
  list.forEach((t, i) => { o.position.set(t.p[0], t.p[1] + t.s * 0.7, t.p[2]); o.scale.set(t.s, t.s * 1.15, t.s); o.rotation.set(0, i, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(t.c)); });
  m.castShadow = true; return m;
}
function ridge(seed: number, z: number, base: number, h: number) {
  const r = rng(seed), k = [r() * 6, r() * 6, r() * 6], s = new THREE.Shape();
  s.moveTo(-260, -2);
  for (let x = -260; x <= 260; x += 4) s.lineTo(x, base + h * (0.5 + 0.28 * Math.sin(x / 47 + k[0]!) + 0.16 * Math.sin(x / 19 + k[1]!) + 0.06 * Math.sin(x / 6.5 + k[2]!)));
  s.lineTo(260, -2);
  const g = new THREE.ShapeGeometry(s); g.translate(0, 0, z); return g;
}
const Land: React.FC = () => {
  const { bars, bank, wood, hills } = useMemo(() => {
    const r = rng(17), cols = ["#2f5a2a", "#3f6e2f", "#26491f", "#547d35"], list: { p: V3; s: number; c: string }[] = [];
    const bars = BARS.map((b, i) => ({ ...b, g: mound(i + 1, b.rx, b.rz, b.h, b.green ? "#6e8f3c" : "#d8c293", "#cbb083") }));
    for (const b of BARS) if (b.green) for (let i = 0; i < b.rx * 11; i++) {
      const a = r() * 6.28, d = 0.6 * Math.sqrt(r()), x = Math.cos(a) * d * b.rx, z = Math.sin(a) * d * b.rz, cs = Math.cos(b.yaw), sn = Math.sin(b.yaw);
      const wx = b.at[0] + x * cs + z * sn, wz = b.at[1] - x * sn + z * cs;
      if (Math.abs(wx) > 11) list.push({ p: [wx, b.h * (1 - d * d) - 0.5, wz], s: 0.35 + r() * 0.6, c: cols[Math.floor(r() * 4)]! });
    }
    for (let i = 0; i < 4200; i++) { const x = (r() - 0.5) * 390, z = -170 - r() * 34; if (Math.abs(x) < 8) continue; list.push({ p: [x, 1.2 + (-170 - z) * 0.07, z], s: 0.9 + r() * 1.6, c: cols[Math.floor(r() * 4)]! }); }
    const bank = new THREE.BoxGeometry(440, 2.4, 44);
    return { bars, bank, wood: trees(list), hills: [ridge(3, -210, 4, 11), ridge(8, -216, 8, 16), ridge(5, -222, 11, 22)] };
  }, []);
  const sand = rockMaterial({ tint: "#ffffff", scale: 3, cracks: 0, dust: 0, bump: 0.35, vertexColors: true, seed: 12 });
  return (
    <group>
      <RiverSurface size={[560, 440]} at={[0, 0, -60]} t={3.2} flow={[1.4, 0.4]} wave={0.07} scale={7} foam={0.04} murk={0.28} deep="#1c5670" shallow="#5e9aa4" segments={[200, 200]} />
      {bars.map((b, i) => <mesh key={i} geometry={b.g} material={sand} position={[b.at[0], 0, b.at[1]]} rotation-y={b.yaw} receiveShadow />)}
      <mesh geometry={bank} position={[0, 0, -190]} material={std("#4f7a30", 1)} receiveShadow />
      <primitive object={wood} />
      {hills.map((g, i) => <mesh key={i} geometry={g}><meshBasicMaterial color={["#587a62", "#6f93a0", "#93b2c9"][i]!} fog={false} toneMapped={false} /></mesh>)}
    </group>
  );
};

// ---- the Arjun tank (hull 7.6 m, width 3.85 m, gun out to 10.6 m) ----------------------------------------
const paint = (key: string, base: string, blobs: string[]) => mat(`ds-${key}`, () => new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.12, map: canvasTex(`ds-${key}`, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  blobs.forEach((c, i) => { const r = rng(31 + i * 7 + key.length); g.fillStyle = c; g.globalAlpha = 0.75; for (let k = 0; k < 5; k++) { let x = r() * 512, y = r() * 512; for (let j = 0; j < 9; j++) { g.beginPath(); g.ellipse(x, y, 16 + r() * 30, 9 + r() * 16, r() * 3, 0, 7); g.fill(); x += (r() - 0.3) * 34; y += (r() - 0.5) * 22; } } }); g.globalAlpha = 1;
  speckle(g, `${key}d`, 512, 512, 900, ["#a39a72", "#2c3320"], 1, 3, 0.35);
}, [0.55, 0.55]) }));

/** a solid from a side outline [z, y] pushed across the width w */
function side(pts: [number, number][], w: number, bevel = 0.07) {
  const s = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y))); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 2 });
  g.rotateY(-Math.PI / 2); g.translate(w / 2 - bevel, 0, 0); return g;
}
/** a solid from a top outline [x, z] raised from y0 to y1 */
function top(pts: [number, number][], y0: number, y1: number, bevel = 0.08) {
  const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0 + bevel, 0); return g;
}
/** the point a fraction u round the track loop (in z, y) */
const WR = 0.55, ZF = 3.3, ZB = -3.3;
function loop(u: number): [number, number, number] {
  const straight = ZF - ZB, arc = Math.PI * WR, total = 2 * straight + 2 * arc; let d = u * total;
  if (d < straight) return [ZB + d, 2 * WR + 0.06, 0]; d -= straight;
  if (d < arc) { const a = d / WR; return [ZF + WR * Math.sin(a), WR + 0.06 + WR * Math.cos(a), a]; } d -= arc;
  if (d < straight) return [ZF - d, 0.06, Math.PI]; d -= straight;
  const a = d / WR; return [ZB - WR * Math.sin(a), WR + 0.06 - WR * Math.cos(a), Math.PI + a];
}

export const Arjun: React.FC = () => {
  const green = paint("green", "#596a34", ["#35421f", "#837548"]);
  const green2 = paint("green2", "#66773c", ["#3f4d26", "#8c7e50"]);
  const dark = std("#1d1f1b", 0.7, 0.35), rubber = std("#26261f", 0.95), link = std("#4a463c", 0.6, 0.55), glass = std("#1b3240", 0.15, 0.6);
  const g = useMemo(() => ({
    hull: side([[-3.7, 0.75], [3.0, 0.62], [3.85, 1.28], [2.35, 1.72], [-3.55, 1.72], [-3.75, 1.45]], 2.55),
    deck: side([[-3.72, 1.3], [3.55, 1.3], [3.75, 1.38], [2.45, 1.74], [-3.68, 1.74]], 3.72, 0.05),
    turret: top([[-1.68, -2.45], [1.68, -2.45], [1.76, 0.95], [1.05, 1.72], [-1.05, 1.72], [-1.76, 0.95]], 1.78, 2.72, 0.1),
    links: Array.from({ length: 94 }, (_, i) => loop(i / 94)),
  }), []);
  const wheels = [-2.75, -1.83, -0.92, 0, 0.92, 1.83, 2.75];
  return (
    <group>
      <mesh geometry={g.hull} material={green} castShadow receiveShadow />
      <mesh geometry={g.deck} material={green2} castShadow receiveShadow />
      {[-1, 1].map((s) => (
        <group key={s}>
          {g.links.map(([z, y, a], i) => (
            <group key={i} position={[s * 1.63, y, z]} rotation-x={a}>
              <Box s={[0.6, 0.09, 0.19]} p={[0, 0, 0]} m={link} />
              <Box s={[0.34, 0.05, 0.1]} p={[0, 0.06, 0]} m={rubber} shadow={false} />
            </group>
          ))}
          {wheels.map((z) => (
            <group key={z} position={[s * 1.66, 0.54, z]} rotation-z={Math.PI / 2}>
              <mesh material={rubber} castShadow><cylinderGeometry args={[0.43, 0.43, 0.48, 30]} /></mesh>
              <mesh material={green2} position={[0, -s * 0.02, 0]}><cylinderGeometry args={[0.31, 0.31, 0.53, 30]} /></mesh>
              <mesh material={dark} position={[0, -s * 0.03, 0]}><cylinderGeometry args={[0.11, 0.11, 0.58, 16]} /></mesh>
              {[0, 1, 2, 3, 4, 5].map((k) => <mesh key={k} material={dark} position={[Math.cos(k) * 0.2, -s * 0.27, Math.sin(k) * 0.2]}><sphereGeometry args={[0.035, 8, 8]} /></mesh>)}
            </group>
          ))}
          {[ZF, ZB].map((z) => <mesh key={z} position={[s * 1.66, WR + 0.06, z]} rotation-z={Math.PI / 2} material={dark} castShadow><cylinderGeometry args={[0.43, 0.43, 0.4, 14]} /></mesh>)}
          {/* side skirts in bolted panels, fenders and mud flaps */}
          {Array.from({ length: 7 }, (_, i) => -2.91 + i * 0.97).map((z) => (
            <group key={z}>
              <Box s={[0.08, 0.62, 0.94]} p={[s * 1.99, 1.08, z]} m={green} />
              {[-0.3, 0.3].map((dz) => <mesh key={dz} position={[s * 2.04, 1.3, z + dz]} material={dark}><sphereGeometry args={[0.035, 8, 8]} /></mesh>)}
            </group>
          ))}
          <Box s={[0.72, 0.08, 7.5]} p={[s * 1.66, 1.45, -0.05]} m={green2} />
          <Box s={[0.66, 0.42, 0.06]} p={[s * 1.66, 1.14, 3.92]} m={rubber} r={[0.25, 0, 0]} />
          <Box s={[0.34, 0.2, 0.16]} p={[s * 1.25, 1.55, 3.3]} m={dark} />
          <mesh position={[s * 1.25, 1.55, 3.39]} material={std("#fff3c4", 0.2, 0.4)}><circleGeometry args={[0.08, 20]} /></mesh>
          <mesh position={[s * 0.75, 1.05, 3.62]} material={dark} castShadow><torusGeometry args={[0.13, 0.045, 10, 20]} /></mesh>
        </group>
      ))}
      <Box s={[0.7, 0.1, 0.55]} p={[0, 1.8, 2.45]} m={green} r={[0.27, 0, 0]} />
      {[-0.2, 0, 0.2].map((x) => <Box key={x} s={[0.14, 0.09, 0.08]} p={[x, 1.87, 2.68]} m={glass} />)}
      <mesh position={[0, 1.76, 0]} material={dark} castShadow><cylinderGeometry args={[1.35, 1.35, 0.14, 40]} /></mesh>
      {/* turret: slab faces, mantlet, sights, hatches, smoke dischargers, rear basket */}
      <mesh geometry={g.turret} material={green} castShadow receiveShadow />
      <Box s={[1.05, 0.66, 0.5]} p={[0, 2.22, 1.86]} m={green2} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box s={[0.86, 0.72, 0.1]} p={[s * 1.0, 2.25, 1.74]} m={green2} r={[0, s * 0.12, 0]} />
          <Box s={[0.08, 0.5, 1.5]} p={[s * 1.8, 2.22, -0.25]} m={green2} />
          {[0, 1, 2, 3].map((i) => <mesh key={i} position={[s * (1.86 + (i % 2) * 0.05), 2.42 + (i > 1 ? 0.2 : 0), 0.62 - (i % 2) * 0.3]} rotation={[1.1, 0, -s * 0.8]} material={dark} castShadow><cylinderGeometry args={[0.085, 0.085, 0.4, 14]} /></mesh>)}
          {[2.05, 2.55].map((y) => <Box key={y} s={[0.06, 0.06, 1.1]} p={[s * 1.78, y, -1.85]} m={dark} />)}
          <mesh position={[s * 1.55, 3.7, -2.15]} material={dark}><cylinderGeometry args={[0.012, 0.022, 2.1, 6]} /></mesh>
        </group>
      ))}
      {[2.05, 2.55].map((y) => <Box key={y} s={[3.55, 0.06, 0.06]} p={[0, y, -2.62]} m={dark} />)}
      <Box s={[1.0, 0.36, 0.3]} p={[-0.7, 2.2, -2.56]} m={std("#6d6642", 0.95)} />
      <Box s={[0.55, 0.42, 0.7]} p={[0.88, 2.9, 0.55]} m={green2} />
      <Box s={[0.36, 0.24, 0.04]} p={[0.88, 2.92, 0.92]} m={glass} />
      <mesh position={[-0.75, 2.8, -0.45]} material={green2} castShadow><cylinderGeometry args={[0.48, 0.52, 0.18, 30]} /></mesh>
      <mesh position={[0.72, 2.78, -0.7]} material={dark} castShadow><cylinderGeometry args={[0.36, 0.4, 0.14, 30]} /></mesh>
      <mesh position={[0.95, 3.06, -0.35]} material={green2} castShadow><cylinderGeometry args={[0.2, 0.22, 0.4, 20]} /></mesh>
      <Box s={[0.2, 0.2, 0.55]} p={[0.55, 3.0, -0.75]} m={dark} />
      <mesh position={[0.55, 3.02, -0.1]} rotation-x={Math.PI / 2} material={dark}><cylinderGeometry args={[0.035, 0.035, 0.95, 10]} /></mesh>
      {/* the commander, head and shoulders out of the hatch */}
      <group position={[-0.75, 2.85, -0.45]}>
        <mesh position={[0, 0.28, 0]} material={std("#4d5a30", 0.9)} castShadow><capsuleGeometry args={[0.25, 0.3, 8, 20]} /></mesh>
        <mesh position={[0, 0.79, 0]} material={std("#9a6a4a", 0.8)} castShadow><sphereGeometry args={[0.15, 20, 16]} /></mesh>
        <mesh position={[0, 0.83, -0.01]} material={std("#2b3020", 0.8)} castShadow><sphereGeometry args={[0.18, 20, 12, 0, Math.PI * 2, 0, Math.PI / 1.9]} /></mesh>
      </group>
      {/* the 120 mm gun: thermal sleeve, fume extractor, muzzle */}
      <group position={[0, 2.22, 2.0]} rotation-x={-0.025}>
        {([[0.2, 0.9, 0.45], [0.145, 1.5, 1.6], [0.215, 0.7, 2.7], [0.135, 1.6, 3.85], [0.155, 0.22, 4.7]] as const).map(([rad, l, z]) => (
          <mesh key={z} position={[0, 0, z]} rotation-x={Math.PI / 2} material={green2} castShadow receiveShadow><cylinderGeometry args={[rad, rad, l, 24]} /></mesh>
        ))}
        {[0.95, 2.3, 3.1].map((z) => <mesh key={z} position={[0, 0, z]} material={dark}><torusGeometry args={[0.15, 0.022, 8, 24]} /></mesh>)}
        <mesh position={[0, 0, 4.815]} material={std("#0b0b0a", 1)}><circleGeometry args={[0.095, 20]} /></mesh>
      </group>
    </group>
  );
};

export const BridgeScene: React.FC<{ tank: V3 }> = ({ tank }) => (
  <group>
    <Land />
    <Bridge />
    <group position={tank}><Arjun /></group>
  </group>
);
