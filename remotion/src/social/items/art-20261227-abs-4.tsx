// A Billion Switches, social day 2026-12-27, Story abs-4: the models. A Boeing 787-8 test airframe (56.7 m long,
// 60.1 m span) with wings that bend, the steel rig pulling them up and the test hall. Units are metres; the nose points
// to +z, the wing's leading edge meets the body at z = 0. The airframe's shape is to scale, the rig is an illustration.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { BBox, Rod } from "./art-20261219-abs";
import { canvasTex, mat, speckle } from "./art-20261225-abs-1";

const phys = (key: string, p: THREE.MeshPhysicalMaterialParameters) => mat(`abs27-${key}`, () => new THREE.MeshPhysicalMaterial(p));
const M = {
  skin: () => phys("skin", { map: canvasTex("abs27-skin", 2048, 2048, (g) => {
    g.fillStyle = "#eceee9"; g.fillRect(0, 0, 2048, 2048);
    speckle(g, "sk", 2048, 2048, 90, ["#d9dcd6", "#f7f8f4"], 40, 160, 0.25);
    // v = along the body: the barrel joints (primer bands) and fastener rows
    for (const v of [0.155, 0.33, 0.5, 0.68, 0.84]) { g.fillStyle = "#b9c4a4"; g.fillRect(0, v * 2048 - 11, 2048, 22); g.fillStyle = "#6d7468"; g.fillRect(0, v * 2048 - 1.5, 2048, 3); }
    g.fillStyle = "rgba(90,98,104,.35)";
    for (let u = 0; u < 16; u++) g.fillRect(u * 128, 320, 2, 1728);
  }), roughness: 0.34, clearcoat: 0.45, clearcoatRoughness: 0.3, side: THREE.DoubleSide }),
  wing: () => phys("wing", { map: canvasTex("abs27-wing", 2048, 1024, (g) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 2048, 1024);
    speckle(g, "wg", 2048, 1024, 70, ["#eceff0", "#ffffff"], 30, 130, 0.25);
    // x = along the span, y = round the section (0 leading edge, 0.5 trailing edge)
    for (const o of [0, 512]) {
      const y = (c: number) => (o ? 1024 - c * 512 : c * 512);
      g.fillStyle = "#eef1e6"; const a = y(0.13), b = y(0.72); g.fillRect(0, Math.min(a, b), 2048, Math.abs(b - a));
      g.strokeStyle = "#7a837a"; g.lineWidth = 5;
      for (const c of [0.13, 0.72]) { g.beginPath(); g.moveTo(0, y(c)); g.lineTo(2048, y(c)); g.stroke(); }
      g.lineWidth = 4;
      for (const x of [250, 560, 610, 1080, 1500, 1880]) { g.beginPath(); g.moveTo(x, y(0.72)); g.lineTo(x, y(0.99)); g.stroke(); }
      for (const x of [420, 760, 1100, 1440, 1780]) { g.beginPath(); g.moveTo(x, y(0.0)); g.lineTo(x, y(0.13)); g.stroke(); }
      g.strokeStyle = "rgba(90,100,90,.45)"; g.lineWidth = 2;
      for (let x = 60; x < 2048; x += 62) { g.beginPath(); g.moveTo(x, y(0.13)); g.lineTo(x, y(0.72)); g.stroke(); }
      // strain gauges and their orange wires
      g.strokeStyle = "#e2641c"; g.lineWidth = 5;
      for (const c of [0.3, 0.5]) { g.beginPath(); g.moveTo(0, y(c)); g.lineTo(1900, y(c)); g.stroke(); }
      g.fillStyle = "#fff"; for (let x = 130; x < 1900; x += 186) for (const c of [0.3, 0.5]) g.fillRect(x - 11, y(c) - 9, 22, 18);
    }
  }), roughness: 0.4, clearcoat: 0.3, side: THREE.DoubleSide }),
  glass: () => phys("glass", { color: "#10171f", roughness: 0.08, metalness: 0.2, clearcoat: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }),
  seam: () => phys("seam", { color: "#3a444c", roughness: 0.6, side: THREE.DoubleSide }),
  grey: () => phys("grey", { color: "#d5d9db", roughness: 0.35, clearcoat: 0.5, side: THREE.DoubleSide }),
  lip: () => phys("lip", { color: "#e6eaee", roughness: 0.16, metalness: 0.95, side: THREE.DoubleSide }),
  blank: () => phys("blank", { color: "#5a636b", roughness: 0.6, metalness: 0.3 }),
  blue: () => phys("blue", { color: "#1f5f9e", roughness: 0.5, metalness: 0.2 }),
  yellow: () => phys("yellow", { color: "#f0aa00", roughness: 0.45, clearcoat: 0.4 }),
  cable: () => phys("cable", { color: "#dfe4e8", roughness: 0.35, metalness: 0.5 }),
  steel: () => phys("steel", { color: "#c4cad0", roughness: 0.28, metalness: 0.9 }),
  dark: () => phys("dark", { color: "#262b31", roughness: 0.6, metalness: 0.3 }),
  frame: () => phys("frame", { color: "#46535f", roughness: 0.7, metalness: 0.2 }),
  screen: () => phys("screen", { color: "#0d2230", emissive: "#3fb6e8", emissiveIntensity: 0.6 }),
  lamp: () => phys("lamp", { color: "#fff", emissive: "#fff4dc", emissiveIntensity: 2.2 }),
};

export const BODY_Y = 6.7, ROOT_Y = 5.25, RISE = 7.62;
const R0 = 2.9, LEN = 27.16, NOSE = 17.2, TAIL = -39.5;
const pw = (keys: [number, number][], v: number) => {
  for (let i = 1; i < keys.length; i++) if (v <= keys[i]![0] || i === keys.length - 1) { const [a, x] = keys[i - 1]!, [b, y] = keys[i]!; return x + ((y - x) * (v - a)) / (b - a); }
  return 0;
};
const LE = (q: number) => pw([[0, 2], [2.9, 0], [26.3, -16.2], [27.6, -17.3], [28.8, -18.7], [29.6, -19.9], [30.06, -20.9]], q);
const TE = (q: number) => pw([[0, -11.8], [2.9, -11.7], [7, -11.95], [9.7, -12.5], [12, -13.3], [26.3, -19.1], [30.06, -21.15]], q);

/** the wing's bent line: arc length kept, `rise` metres at the tip over its rest (a beam's curve) */
const bendCache = new Map<number, { x: number; y: number; a: number }[]>();
const N = 160;
function line(rise: number) {
  const hit = bendCache.get(rise); if (hit) return hit;
  const run = (k: number) => {
    let x = R0, y = 0; const out = [{ x, y, a: 0.105 }];
    for (let i = 1; i <= N; i++) {
      const s = (i - 0.5) / N, a = 0.105 + (k * 2.1 * s ** 1.1) / LEN;
      x += Math.cos(a) * (LEN / N); y += Math.sin(a) * (LEN / N); out.push({ x, y, a });
    }
    return out;
  };
  const y0 = run(0)[N]!.y; let k = rise;
  for (let i = 0; i < 12; i++) k += rise - (run(k)[N]!.y - y0);
  const res = run(k); bendCache.set(rise, res); return res;
}
/** a point on the wing: s 0 body .. 1 tip, c 0 leading .. 1 trailing edge, `up` metres off the chord plane */
export function wingAt(s: number, c: number, rise: number, side: number, up = 0): V3 {
  const p = line(rise)[Math.round(s * N)]!, q = R0 + s * LEN, a = LE(q), b = TE(q);
  return [side * (p.x - Math.sin(p.a) * up), ROOT_Y + p.y + Math.cos(p.a) * up, a + (b - a) * c];
}
const thick = (s: number) => pw([[0, 0.135], [0.3, 0.11], [1, 0.09]], s);

const Wing: React.FC<{ side: number }> = ({ side }) => {
  const geo = useMemo(() => {
    const NU = 64, pos: number[] = [], uv: number[] = [], idx: number[] = [], w = NU + 1;
    for (let i = 0; i <= N; i++) {
      const s = i / N, q = R0 + s * LEN, ch = LE(q) - TE(q), t = thick(s) * ch;
      for (let j = 0; j <= NU; j++) {
        const f = j / NU, top = f <= 0.5, w0 = top ? f * 2 : 2 - f * 2, c = (1 - Math.cos(w0 * Math.PI)) / 2;
        const h = 5 * t * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c ** 3 - 0.1036 * c ** 4);
        pos.push(...wingAt(s, c, RISE, side, (top ? 1.1 : -0.9) * h + 0.012 * ch * Math.sin(Math.PI * c)));
        uv.push(s, 1 - (top ? c * 0.5 : 1 - c * 0.5));
      }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < NU; j++) { const a = i * w + j; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }, [side]);
  return (
    <group>
      <mesh geometry={geo} material={M.wing()} castShadow receiveShadow />
      {/* flap track fairings */}
      {[0.13, 0.37, 0.56].map((s) => {
        const p = wingAt(s, 0.86, RISE, side, -0.5), a = line(RISE)[Math.round(s * N)]!.a;
        return <mesh key={s} position={p} rotation-z={side * a} scale={[0.26, 0.36, 2.3 - s]} material={M.grey()} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>;
      })}
    </group>
  );
};

/** the body's section `d` metres behind the nose tip: half width, top and bottom about its axis */
function sect(d: number) {
  const f = (t: number, p: number) => (t >= 1 ? 1 : (1 - (1 - t) ** 2) ** p);
  let w = 2.885 * f(d / 9, 0.6), top = -0.95 + 3.92 * f(d / 10.5, 0.72), bot = -0.95 - 2.02 * f(d / 6.5, 0.58);
  if (d > 35) { const t = Math.min(1, (d - 35) / 21.7); w *= 1 - 0.93 * t ** 1.7; bot += 4.3 * t ** 1.5; top -= 0.9 * t ** 2; }
  return { w, top, bot };
}
/** a point on the skin: `d` behind the nose, `phi` from the crown (radians), `o` off the skin */
export function skinAt(d: number, phi: number, o = 0): V3 {
  const { w, top, bot } = sect(d), c = (top + bot) / 2, h = (top - bot) / 2;
  return [Math.sin(phi) * (w + o), BODY_Y + c + Math.cos(phi) * (h + o), NOSE - d + (d < 6 ? o : 0)];
}
const Pane: React.FC<{ pts: [number, number][]; m?: THREE.Material }> = ({ pts, m }) => { // four corners (d, phi in degrees), bilinear on the skin
  const g = useMemo(() => {
    const n = 14, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const u = i / n, v = j / n, L = (k: 0 | 1) => (pts[0]![k] * (1 - u) + pts[1]![k] * u) * (1 - v) + (pts[3]![k] * (1 - u) + pts[2]![k] * u) * v;
      pos.push(...skinAt(L(0), (L(1) * Math.PI) / 180, 0.025));
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); b.setIndex(idx); b.computeVertexNormals(); return b;
  }, [pts]);
  return <mesh geometry={g} material={m ?? M.glass()} />;
};

const DOORS = [6.3, 15.8, 34.2, 45.6]; // metres behind the nose
const Fuselage: React.FC = () => {
  const geo = useMemo(() => {
    const ND = 220, NP = 72, L = NOSE - TAIL, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= ND; i++) { const d = L * (i / ND) ** 1.6; for (let j = 0; j <= NP; j++) { pos.push(...skinAt(d, (j / NP) * Math.PI * 2)); uv.push(j / NP, 1 - d / L); } }
    for (let i = 0; i < ND; i++) for (let j = 0; j < NP; j++) { const a = i * (NP + 1) + j; idx.push(a, a + NP + 1, a + 1, a + 1, a + NP + 1, a + NP + 2); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }, []);
  const fin = useMemo(() => {
    const s = new THREE.Shape(); ([[-24.5, 0], [-27.5, 1.2], [-35.2, 8.6], [-37.8, 8.6], [-36.4, 0]] as [number, number][]).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 4 }); g.translate(0, 0, -0.15); g.rotateY(-Math.PI / 2); return g;
  }, []);
  const stab = useMemo(() => {
    const s = new THREE.Shape(); ([[0, -30], [9.9, -36.6], [9.9, -38], [0, -35.8]] as [number, number][]).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 }); g.rotateX(Math.PI / 2); return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={M.skin()} castShadow receiveShadow />
      {[1, -1].map((s) => (
        <group key={s}>
          <Pane pts={[[1.3, 3 * s], [1.65, 40 * s], [2.6, 32 * s], [2.6, 2.4 * s]]} />
          <Pane pts={[[1.74, 43.5 * s], [2.5, 64 * s], [3.3, 54 * s], [2.72, 35 * s]]} />
          {/* doors and cabin windows */}
          {Array.from({ length: 62 }, (_, i) => 8.4 + i * 0.62).filter((d) => DOORS.every((e) => d < e - 0.4 || d > e + 1.2)).map((d) => <Pane key={d} pts={[[d, 70 * s], [d, 79.5 * s], [d + 0.3, 79.5 * s], [d + 0.3, 70 * s]]} />)}
          {DOORS.map((d) => ([[d, d + 0.1, 64, 104], [d + 1.0, d + 1.1, 64, 104], [d, d + 1.1, 64, 66], [d, d + 1.1, 102, 104], [d + 0.4, d + 0.7, 71, 78]] as const).map(([a, b, u, v]) => <Pane key={`${d}${a}${u}${v}`} m={M.seam()} pts={[[a, u * s], [a, v * s], [b, v * s], [b, u * s]]} />))}
          <mesh geometry={stab} position={[0, BODY_Y + 1.2, 0]} rotation-z={s * 0.1} scale={[s, 1, 1]} material={M.grey()} castShadow />
        </group>
      ))}
      <mesh geometry={fin} position={[0, BODY_Y + 2.4, 0]} material={M.grey()} castShadow />
      {/* the wing-to-body fairing */}
      <mesh position={[0, BODY_Y - 1.75, -6]} scale={[3.5, 1.75, 11]} material={M.grey()} castShadow receiveShadow><sphereGeometry args={[1, 56, 36]} /></mesh>
    </group>
  );
};

/** an engine position: nacelle and pylon, the inlet closed with a plate */
const Engine: React.FC<{ side: number }> = ({ side }) => {
  const lathe = (k: [number, number][]) => new THREE.LatheGeometry(new THREE.SplineCurve(k.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(60), 80);
  const cowl = useMemo(() => lathe([[1.62, -0.15], [1.75, -0.38], [1.86, -1.2], [1.86, -2.4], [1.7, -4], [1.4, -5.6]]), []);
  const lip = useMemo(() => lathe([[1.36, -0.5], [1.38, -0.16], [1.5, 0], [1.62, -0.15]]), []);
  const p = wingAt(0.25, 0, RISE, side), y = p[1] - 1.95, z = p[2] + 4.6;
  return (
    <group position={[p[0], y, z]}>
      <group rotation-x={Math.PI / 2}>
        <mesh geometry={cowl} material={M.grey()} castShadow receiveShadow /><mesh geometry={lip} material={M.lip()} castShadow />
        <mesh position={[0, -0.5, 0]} material={M.blank()} receiveShadow><cylinderGeometry args={[1.38, 1.38, 0.05, 64]} /></mesh>
        <mesh position={[0, -0.42, 0]} material={M.yellow()}><cylinderGeometry args={[0.3, 0.3, 0.16, 32]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[Math.sin((i / 12) * 6.283) * 1.18, -0.45, Math.cos((i / 12) * 6.283) * 1.18]} material={M.steel()}><cylinderGeometry args={[0.06, 0.06, 0.1, 6]} /></mesh>)}
      </group>
      {[0, Math.PI / 2].map((r) => <mesh key={r} position={[0, 0, -0.44]} rotation-z={r + 0.785} material={M.frame()}><boxGeometry args={[2.5, 0.14, 0.08]} /></mesh>)}
      <BBox args={[0.5, 1.1, 5.2]} position={[0, 1.75, -4.0]} rotation-x={-0.06} material={M.grey()} />
    </group>
  );
};

export const Airframe: React.FC = () => <><Fuselage />{[1, -1].map((s) => <group key={s}><Wing side={s} /><Engine side={s} /></group>)}</>;

const TOP = 21.5;
/** a lattice girder between two points (equal heights), `h` deep */
const Truss: React.FC<{ a: V3; b: V3; h?: number; n: number; w?: number }> = ({ a, b, h = 1.7, n, w = 0.34 }) => {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), d = L / n;
  return (
    <group position={a} rotation-y={yaw}>
      {[0, h].map((y) => <BBox key={y} args={[L + 0.4, w, w]} position={[L / 2, y, 0]} material={M.blue()} />)}
      {Array.from({ length: n + 1 }, (_, i) => <mesh key={i} position={[i * d, h / 2, 0]} material={M.blue()} castShadow><boxGeometry args={[0.16, h, 0.16]} /></mesh>)}
      {Array.from({ length: n }, (_, i) => <Rod key={i} a={[i * d, i % 2 ? h : 0, 0]} b={[(i + 1) * d, i % 2 ? 0 : h, 0]} r={0.08} material={M.blue()} seg={8} />)}
    </group>
  );
};
const LOADS = [0.12, 0.28, 0.43, 0.57, 0.7, 0.82, 0.93];
/** the loading rig: lattice girders over each wing on columns, load lines with whiffletrees down to pads on the wing */
export const Rig: React.FC = () => (
  <group>
    {[1, -1].map((s) => {
      const g = (s0: number): V3 => { const p = wingAt(s0, 0.42, RISE, s); return [p[0], TOP, p[2]]; };
      const p0 = g(0.02), p1: V3 = [s * 32, TOP, g(1)[2] - 1.5];
      return (
        <group key={s}>
          <Truss a={p0} b={p1} n={16} />
          {LOADS.map((f) => {
            const A = wingAt(f, 0.2, RISE, s, 0.45 - f * 0.25), B = wingAt(f, 0.66, RISE, s, 0.4 - f * 0.25), mx = (A[0] + B[0]) / 2, mz = (A[2] + B[2]) / 2, y = Math.max(A[1], B[1]) + 1.7;
            const u = (mx - p0[0]) / (p1[0] - p0[0]), gz = p0[2] + (p1[2] - p0[2]) * u;
            return (
              <group key={f}>
                {[A, B].map((p, i) => <group key={i}><BBox args={[0.9, 0.16, 0.7]} position={p} material={M.yellow()} /><Rod a={p} b={[mx, y, p[2]]} r={0.045} material={M.cable()} seg={8} /></group>)}
                <BBox args={[0.24, 0.3, Math.abs(A[2] - B[2]) + 0.5]} position={[mx, y, mz]} material={M.yellow()} />
                <Rod a={[mx, y, mz]} b={[mx, TOP - 1.9, gz]} r={0.05} material={M.cable()} seg={8} />
                <Rod a={[mx, TOP - 1.9, gz]} b={[mx, TOP - 0.1, gz]} r={0.19} material={M.yellow()} />
              </group>
            );
          })}
          {/* columns behind the wing, arms forward to the girder, diagonal braces */}
          {[0.3, 0.64, 1].map((u) => {
            const x = p0[0] + (p1[0] - p0[0]) * u, z = p0[2] + (p1[2] - p0[2]) * u, cz = z - (u === 1 ? 0 : 7.5);
            return (
              <group key={u}>
                {[-0.55, 0.55].map((d) => <BBox key={d} args={[0.36, TOP + 1.7, 0.36]} position={[x + d, (TOP + 1.7) / 2, cz]} material={M.blue()} />)}
                {Array.from({ length: 12 }, (_, i) => <Rod key={i} a={[x + (i % 2 ? 0.55 : -0.55), i * 1.8 + 0.3, cz]} b={[x + (i % 2 ? -0.55 : 0.55), i * 1.8 + 2.1, cz]} r={0.07} material={M.blue()} seg={8} />)}
                <BBox args={[2.4, 0.3, 1.6]} position={[x, 0.15, cz]} material={M.dark()} />
                {u < 1 && <BBox args={[0.4, 0.5, 7.6]} position={[x, TOP + 1.9, z - 3.75]} material={M.blue()} />}
              </group>
            );
          })}
        </group>
      );
    })}
    <Truss a={[-4, TOP, -4.5]} b={[4, TOP, -4.5]} n={4} />
    {/* cradles holding the body */}
    {[8.2, -17].map((z) => (
      <group key={z} position={[0, 0, z]}>
        <mesh position={[0, BODY_Y, 0]} rotation-z={Math.PI * 1.2} material={M.blue()} castShadow><torusGeometry args={[3.16, 0.2, 12, 60, Math.PI * 0.6]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Rod a={[s * 2.7, 0.3, 0]} b={[s * 2.05, BODY_Y - 2.4, 0]} r={0.2} material={M.blue()} />
            <Rod a={[s * 2.7, 0.3, 0]} b={[s * 0.4, BODY_Y - 3.1, 0]} r={0.12} material={M.blue()} />
          </group>
        ))}
        <BBox args={[6.8, 0.32, 1.3]} position={[0, 0.17, 0]} material={M.dark()} />
      </group>
    ))}
  </group>
);

/** a data desk: cabinets, two screens, cables to the airframe */
export const DataDesk: React.FC<{ at: V3; yaw: number }> = ({ at, yaw }) => (
  <group position={at} rotation-y={yaw}>
    <BBox args={[2.6, 0.08, 0.9]} position={[0, 0.78, 0]} material={M.grey()} />
    {[-1.15, 1.15].map((x) => <BBox key={x} args={[0.08, 0.76, 0.8]} position={[x, 0.38, 0]} material={M.dark()} />)}
    {[-0.6, 0.35].map((x) => <group key={x} position={[x, 1.2, -0.15]}><BBox args={[0.82, 0.52, 0.06]} material={M.dark()} /><mesh position={[0, 0, 0.035]} material={M.screen()}><planeGeometry args={[0.76, 0.46]} /></mesh><BBox args={[0.08, 0.3, 0.06]} position={[0, -0.3, -0.03]} material={M.dark()} /></group>)}
    {[1.9, 2.65].map((x) => <group key={x} position={[x, 0.95, 0]}><BBox args={[0.7, 1.9, 0.8]} material={M.blue()} />{[0.6, 0.35, 0.1, -0.15].map((y) => <mesh key={y} position={[0, y, 0.42]} material={M.dark()}><boxGeometry args={[0.56, 0.16, 0.02]} /></mesh>)}</group>)}
  </group>
);

/** the test hall, 92 m wide, roof off: dark cladding on columns, the great doors, a sealed floor */
export const TestHall: React.FC = () => {
  const HW = 46, EAVE = 56, END = -56;
  const wall = phys("wall", { map: canvasTex("abs27-wall", 256, 64, (g) => {
    for (let i = 0; i < 16; i++) { const k = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); k.addColorStop(0, "#33444f"); k.addColorStop(0.5, "#40535f"); k.addColorStop(1, "#2e3e49"); g.fillStyle = k; g.fillRect(i * 16, 0, 16, 64); }
  }, [14, 1]), roughness: 0.8, side: THREE.DoubleSide });
  const floor = phys("floor", { map: canvasTex("abs27-floor", 1024, 1024, (g) => {
    g.fillStyle = "#7f8582"; g.fillRect(0, 0, 1024, 1024);
    speckle(g, "f1", 1024, 1024, 140, ["#707673", "#8f9491", "#666c69"], 20, 100, 0.14);
    g.strokeStyle = "rgba(60,64,64,.5)"; g.lineWidth = 3;
    for (let i = 0; i <= 1024; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  }, [5, 6]), roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.25 });
  const pane = phys("pane", { color: "#6f7f88", emissive: "#ffcf8a", emissiveIntensity: 0.12, roughness: 0.4 });
  const F = M.frame();
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 20]} material={floor} receiveShadow><planeGeometry args={[HW * 2, 160]} /></mesh>
      <mesh position={[0, EAVE / 2, END]} material={wall} receiveShadow><planeGeometry args={[HW * 2, EAVE + 4]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * HW, EAVE / 2, 20]} rotation-y={Math.PI / 2} material={wall}><planeGeometry args={[160, EAVE + 4]} /></mesh>)}
      {/* the great doors: leaves with a row of warm windows */}
      {Array.from({ length: 8 }, (_, i) => -35 + i * 10).map((x) => (
        <group key={x} position={[x, 0, END + 0.3]}>
          <mesh position={[0, 9, 0]} material={phys("leaf", { color: "#4a606d", roughness: 0.7 })} receiveShadow><boxGeometry args={[9.8, 18, 0.2]} /></mesh>
          <mesh position={[0, 13.4, 0.12]} material={pane}><planeGeometry args={[8.6, 6]} /></mesh>
          {[-4.3, -1.43, 1.43, 4.3].map((d) => <mesh key={d} position={[d, 13.4, 0.2]} material={F}><boxGeometry args={[0.18, 6.2, 0.14]} /></mesh>)}
          {[10.4, 13.4, 16.4].map((y) => <mesh key={y} position={[0, y, 0.2]} material={F}><boxGeometry args={[8.8, 0.18, 0.14]} /></mesh>)}
        </group>
      ))}
      {/* wall columns and rails, wall lamps; the roof is left off so the camera can look in from above */}
      {Array.from({ length: 10 }, (_, i) => -45 + i * 10).map((x) => <mesh key={x} position={[x, EAVE / 2, END + 0.5]} material={F}><boxGeometry args={[0.6, EAVE, 0.7]} /></mesh>)}
      {Array.from({ length: 9 }, (_, i) => -52 + i * 12).map((z) => <mesh key={z} position={[-HW + 0.5, EAVE / 2, z]} material={F}><boxGeometry args={[0.7, EAVE, 0.6]} /></mesh>)}
      {[20, 28, 36].map((y) => <group key={y}><mesh position={[0, y, END + 0.6]} material={F}><boxGeometry args={[HW * 2, 0.5, 0.5]} /></mesh><mesh position={[-HW + 0.6, y, 20]} material={F}><boxGeometry args={[0.5, 0.5, 160]} /></mesh></group>)}
      {/* yellow safety line round the test area */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 8.6, 0.012, 13]} material={M.yellow()} receiveShadow><boxGeometry args={[0.2, 0.02, 14]} /></mesh>)}
      <mesh position={[0, 0.012, 20]} material={M.yellow()} receiveShadow><boxGeometry args={[17.4, 0.02, 0.2]} /></mesh>
    </group>
  );
};
