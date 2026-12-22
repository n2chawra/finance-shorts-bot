// The Samrat Yantra of Jantar Mantar, Jaipur (first made for v-20261222-74), in metres, modelled from the Jantar
// Mantar Project's photographs and drawings (jantarmantar.org, Samrat Yantra) and Commons photos of the instrument:
// a huge right-triangle gnomon wall in the north-south plane whose sloping edge points at the north celestial pole
// (tilted at Jaipur's latitude), a straight flight of steps up that edge with railings, arched niches through its
// lower wall, a small domed chhatri (pavilion) on four pillars at the top; on either side a quadrant: a curved
// marble-faced scale lying in the plane of the equator, carried on lime-plastered masonry piers, its surface cut with
// hour, quarter and minute lines (finer marks toward the gnomon's edge); red
// sandstone copings and bands; a stone plinth. Plus a small brass garden sundial on a carved stone pedestal (dial with
// its ring, hour lines and compass rose, a pierced triangular style, bolts) for the "a small sundial" comparison.
//
// Units: metres; y up; the gnomon runs along z (south at +z, north at -z); east is +x. `polar` is the gnomon edge's
// direction; `edgeAt(y)` a point on it. The sun is the stage's own, so the shadow of the gnomon edge on the quadrant
// is drawn by the renderer: move the sun (sunAt) and the shadow moves. Pure functions of their props.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { bevelBoxGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Jaipur's latitude (degrees): the gnomon edge's tilt */
export const LAT = 26.9;
const PHI = (LAT * Math.PI) / 180;
export const SY = {
  H: 22,
  /** half thickness of the gnomon wall */
  t: 1.9,
  /** quadrant radius and width (along the polar axis) */
  R: 12.5,
  W: 3.4,
  /** height on the edge where the quadrants' centre is */
  cy: 13.6,
};
export const L = SY.H / Math.tan(PHI);
export const polar: V3 = [0, Math.sin(PHI), -Math.cos(PHI)];
/** the equatorial "down" direction (perpendicular to the polar axis, toward the ground) */
export const eqDown: V3 = [0, -Math.cos(PHI), -Math.sin(PHI)];
/** the point on the gnomon's sloping edge at height y */
export const edgeAt = (y: number): V3 => [0, y, L / 2 - y / Math.tan(PHI)];
export const C0 = edgeAt(SY.cy);

/** a point on a quadrant's scale: side +1 east, -1 west; th 0 (level with the centre, 6 o'clock) to PI/2 (noon,
 * straight under the edge); s along the band (-1..1) */
export function scaleAt(side: number, th: number, r = SY.R, s = 0): V3 {
  const u = side * Math.cos(th) * r, dv = Math.sin(th) * r, a = s * (SY.W / 2);
  return [C0[0] + u, C0[1] + eqDown[1] * dv + polar[1] * a, C0[2] + eqDown[2] * dv + polar[2] * a];
}
/** the sun's direction for an hour angle (radians, 0 = noon, + = afternoon): a point on the equator's circle seen from
 * Jaipur at the equinox, so the edge's shadow falls on the scale at the matching th */
export function sunAt(ha: number, dist = 60): V3 {
  // the sun moves in the plane perpendicular to the polar axis: up = -eqDown
  const up: V3 = [-eqDown[0], -eqDown[1], -eqDown[2]];
  const ew = -Math.sin(ha); // morning: sun in the east (+x)
  return [ew * dist, (up[1] * Math.cos(ha)) * dist, (up[2] * Math.cos(ha)) * dist];
}
/** the th on the scale the shadow of the edge falls on for an hour angle (morning sun lights the west quadrant) */
export const shadowTh = (ha: number) => Math.PI / 2 - Math.abs(ha);

function mats() {
  const plaster = finish(new THREE.MeshStandardMaterial({ color: "#e2cfa1", roughness: 0.9, map: plasterTex("#e2cfa1", "pl") }), "clay");
  const plasterDark = finish(new THREE.MeshStandardMaterial({ color: "#c9b383", roughness: 0.92, map: plasterTex("#c9b383", "pd") }), "clay");
  const sandstone = finish(new THREE.MeshStandardMaterial({ color: "#a9503a", roughness: 0.75, map: plasterTex("#a9503a", "ss", 0.22) }), "clay");
  const marble = finish(new THREE.MeshStandardMaterial({ color: "#f1ede3", roughness: 0.35, side: THREE.DoubleSide, map: plasterTex("#ece6d8", "mb", 0.12) }), "clay");
  const line = new THREE.MeshStandardMaterial({ color: "#2b2a28", roughness: 0.6 });
  const lineRed = new THREE.MeshStandardMaterial({ color: "#8e2c1e", roughness: 0.6 });
  const niche = new THREE.MeshStandardMaterial({ color: "#3a2f24", roughness: 1 });
  const iron = finish(new THREE.MeshStandardMaterial({ color: "#3b3d40", roughness: 0.5, metalness: 0.7 }), "metal");
  const brass = finish(new THREE.MeshStandardMaterial({ color: "#b8954a", roughness: 0.5, metalness: 0.85 }), "metal");
  const stone = finish(new THREE.MeshStandardMaterial({ color: "#d8cdb8", roughness: 0.85, map: plasterTex("#d8cdb8", "st") }), "clay");
  const course = new THREE.MeshStandardMaterial({ color: "#a88f62", roughness: 0.95 });
  const grime = new THREE.MeshStandardMaterial({ color: "#b49b6c", roughness: 1, transparent: true, opacity: 0.55 });
  const joint = new THREE.MeshStandardMaterial({ color: "#b9b3a6", roughness: 0.7 });
  const stoneDark = finish(new THREE.MeshStandardMaterial({ color: "#a99d87", roughness: 0.9, map: plasterTex("#a99d87", "sd", 0.08) }), "clay");
  const wallTex = stainTex("#ddc89a");
  wallTex.repeat.set(1 / 48, 1 / 24);
  const wallPlaster = finish(new THREE.MeshStandardMaterial({ color: "#e2cfa1", roughness: 0.92, map: wallTex }), "clay");
  return { plaster, plasterDark, sandstone, marble, line, lineRed, niche, iron, brass, stone, stoneDark, course, grime, joint, wallPlaster };
}
let _m: ReturnType<typeof mats> | null = null;
const useM = () => useMemo(() => (_m ??= mats()), []);

/** a whole wall face of lime plaster: patches of re-plastering, long rain streaks from the top, a dark damp band at
 * the foot, mottling and hairline cracks (one texture covers a whole face of the gnomon) */
function stainTex(col: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 2048; c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = col; g.fillRect(0, 0, 2048, 1024);
  let s = 11; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 26; i++) { const x = rnd() * 2048, y = rnd() * 1024, w = 120 + rnd() * 360, h = 60 + rnd() * 200; g.fillStyle = rnd() > 0.5 ? "rgba(255,248,225,0.18)" : "rgba(150,120,70,0.16)"; g.fillRect(x, y, w, h); }
  for (let i = 0; i < 9000; i++) { const x = rnd() * 2048, y = rnd() * 1024, r = 1 + rnd() * 3; g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(70,50,25,0.09)"; g.fillRect(x, y, r, r); }
  // canvas y runs down = world y up (flipped by the UVs), so streaks hang from the top edge (high y)
  for (let i = 0; i < 160; i++) { const x = rnd() * 2048, l = 80 + rnd() * 420, y = 1024 - l - rnd() * 300; const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, "rgba(95,75,45,0)"); gr.addColorStop(1, "rgba(95,75,45,0.28)"); g.fillStyle = gr; g.fillRect(x, y, 3 + rnd() * 10, l); }
  const damp = g.createLinearGradient(0, 0, 0, 140); damp.addColorStop(0, "rgba(90,70,40,0.45)"); damp.addColorStop(1, "rgba(90,70,40,0)"); g.fillStyle = damp; g.fillRect(0, 0, 2048, 140);
  g.strokeStyle = "rgba(80,60,35,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) { let x = rnd() * 2048, y = rnd() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (rnd() - 0.5) * 60; y += (rnd() - 0.3) * 50; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** lime plaster: a warm base with mottling, hairline cracks and rain darkening near the bottom */
function plasterTex(col: string, seed: string, amt = 0.1): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  let s = 0; for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) % 9973;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 4000; i++) {
    const x = rnd() * 512, y = rnd() * 512, r = 0.6 + rnd() * 2.2;
    g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${amt * 0.5})` : `rgba(60,40,20,${amt * 0.6})`;
    g.fillRect(x, y, r, r);
  }
  for (let i = 0; i < 40; i++) {
    const x = rnd() * 512, y = rnd() * 400, l = 40 + rnd() * 160;
    const gr = g.createLinearGradient(0, y, 0, y + l);
    gr.addColorStop(0, `rgba(80,60,40,${amt * 0.9})`); gr.addColorStop(1, "rgba(80,60,40,0)");
    g.fillStyle = gr; g.fillRect(x, y, 2 + rnd() * 5, l);
  }
  g.strokeStyle = `rgba(70,50,30,${amt * 2})`; g.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    let x = rnd() * 512, y = rnd() * 512;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 40; y += rnd() * 30; g.lineTo(x, y); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

type M4 = THREE.Matrix4;
const Inst: React.FC<{ mats: M4[]; material: THREE.Material; children: React.ReactNode; shadow?: boolean; order?: number }> = ({ mats: ms, material, children, shadow = true, order = 0 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    m.count = ms.length;
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!ms.length) return null;
  return <instancedMesh ref={ref} args={[undefined, undefined, ms.length]} material={material} castShadow={shadow} receiveShadow frustumCulled={false} renderOrder={order}>{children}</instancedMesh>;
};
const m4 = (p: V3, q: THREE.Quaternion, s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(...s));
const qE = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

/** the chhatri dome's outline (a slightly pointed Rajput dome) and a fluting rib just proud of it */
const DOME = [[1.2, 0], [1.25, 0.15], [1.2, 0.5], [1.0, 0.95], [0.7, 1.3], [0.35, 1.5], [0.1, 1.55], [0, 1.56]].map(([x, y]) => new THREE.Vector2(x, y));
const RIB = DOME.map((v) => new THREE.Vector2(v.x * 1.015 + 0.01, v.y));

// ---------------------------------------------------------------------------------------------------------------
// the gnomon: the triangle wall, its steps and railings, the niches, the chhatri

const Gnomon: React.FC<{ glowEdge?: number }> = ({ glowEdge = 0 }) => {
  const M = useM();
  const wall = useMemo(() => {
    const s = new THREE.Shape();
    // in (z, y): south foot at z = +L/2, north top at z = -L/2, y = H; the north face drops straight down
    s.moveTo(L / 2 + 1.5, 0); s.lineTo(L / 2, 0.0001); s.lineTo(-L / 2, SY.H); s.lineTo(-L / 2 - 2.2, SY.H); s.lineTo(-L / 2 - 2.2, 0); s.lineTo(L / 2 + 1.5, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: SY.t * 2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 });
    g.translate(0, 0, -SY.t);
    g.rotateY(Math.PI / 2); // shape x -> world -z ... map shape x to world z
    g.scale(1, 1, -1);
    return g;
  }, []);
  const steps = useMemo(() => {
    const n = Math.floor(SY.H / 0.22);
    const out: M4[] = [];
    for (let i = 0; i < n; i++) {
      const y = (i + 0.5) * (SY.H / n);
      const p = edgeAt(y);
      out.push(m4([0, y + 0.11, p[2] - 0.22], qE(0, 0, 0), [1, 1, 1]));
    }
    return out;
  }, []);
  const stepN = Math.floor(SY.H / 0.22);
  const stepGeo = useMemo(() => bevelBoxGeometry([SY.t * 2 - 0.5, 0.22, SY.H / stepN / Math.tan(PHI) + 0.05], 0.035, 2), [stepN]);
  // a pale worn stone top on each tread, and a darker footworn patch down the middle of the flight
  const treads = useMemo(() => steps.map((m) => { const p = new THREE.Vector3().setFromMatrixPosition(m); return m4([p.x, p.y + 0.112, p.z], qE(0, 0, 0)); }), [steps]);
  const wear = useMemo(() => steps.map((m, i) => { const p = new THREE.Vector3().setFromMatrixPosition(m); return m4([((i * 37) % 7 - 3) * 0.02, p.y + 0.12, p.z], qE(0, 0, 0)); }), [steps]);
  const posts = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i <= 70; i++) {
      const y = (i / 70) * SY.H;
      const p = edgeAt(y);
      for (const sx of [-1, 1]) out.push(m4([sx * (SY.t - 0.12), y + 0.55, p[2]], qE(0, 0, 0)));
    }
    return out;
  }, []);
  const railLen = Math.hypot(L, SY.H);
  const mid = edgeAt(SY.H / 2);
  // arched niches through the lower wall: three on each face
  const niches = useMemo(() => [0.16, 0.26, 0.36, 0.46, 0.56, 0.66, 0.76, 0.86].map((k) => {
    const z = L / 2 - k * L;
    const top = (L / 2 - z) * Math.tan(PHI);
    return { z, h: Math.min(4.6, top * 0.6) };
  }), []);
  const arch = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1, 0); s.lineTo(-1, 1.6); s.absarc(0, 1.6, 1, Math.PI, 0, true); s.lineTo(1, 0); s.lineTo(-1, 0);
    return new THREE.ShapeGeometry(s, 16);
  }, []);
  const top = edgeAt(SY.H);
  // string courses at four heights (each from where the slope meets it to the north face)
  const bands = useMemo(() => [5.6, 10.2, 14.8, 19.4].map((y) => {
    const zs = L / 2 - y / Math.tan(PHI) - 0.4, ze = -L / 2 - 2.2;
    return { y, z: (zs + ze) / 2, len: zs - ze };
  }), []);
  // nosings: a sandstone lip on the front of every tread
  const nosings = useMemo(() => {
    const n = Math.floor(SY.H / 0.22);
    const out: M4[] = [];
    for (let i = 0; i < n; i++) {
      const y = (i + 1) * (SY.H / n);
      const p = edgeAt(y);
      out.push(m4([0, y + 0.01, p[2] + 0.02], qE(0, 0, 0)));
    }
    return out;
  }, []);
  const courses = useMemo(() => {
    const out: M4[] = [];
    for (let y = 1.2; y < SY.H; y += 1.2) {
      const zs = L / 2 - y / Math.tan(PHI), ze = -L / 2 - 2.2;
      for (const sx of [-1, 1]) out.push(m4([sx * (SY.t + 0.065), y, (zs + ze) / 2], qE(0, 0, 0), [1, 1, zs - ze - 0.2]));
    }
    return out;
  }, []);
  return (
    <group>
      <mesh geometry={wall} material={M.wallPlaster} castShadow receiveShadow />
      {/* sandstone string courses across both faces, each running from the sloping edge to the north face */}
      {bands.map(({ y, z, len }, i) => [-1, 1].map((sx) => (
        <group key={`sc${i}${sx}`} position={[sx * (SY.t + 0.08), y, z]}>
          <mesh material={M.sandstone} castShadow><boxGeometry args={[0.16, 0.34, len]} /></mesh>
          <mesh position={[sx * 0.05, -0.24, 0]} material={M.sandstone}><boxGeometry args={[0.08, 0.1, len]} /></mesh>
        </group>
      )))}
      {/* rain streaks running down from each string course */}
      {bands.map(({ y, z, len }, i) => [-1, 1].map((sx) => (
        <mesh key={`rs${i}${sx}`} position={[sx * (SY.t + 0.066), y - 0.9, z]} material={M.grime}><boxGeometry args={[0.01, 1.4, len * 0.96]} /></mesh>
      )))}
      {/* red sandstone coping along both sides of the sloping edge, and a band at the foot */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * (SY.t + 0.02), mid[1] - 0.25, mid[2]]} rotation-x={PHI} material={M.sandstone} castShadow>
          <boxGeometry args={[0.18, 0.5, railLen]} />
        </mesh>
      ))}
      {[-1, 1].map((sx) => <mesh key={`b${sx}`} position={[sx * (SY.t + 0.03), 0.4, 0]} material={M.sandstone}><boxGeometry args={[0.1, 0.8, L + 3.6]} /></mesh>)}
      {/* the flight of steps up the edge */}
      <Inst mats={steps} material={M.plasterDark}><primitive object={stepGeo} attach="geometry" /></Inst>
      <Inst mats={treads} material={M.stone} shadow={false}><boxGeometry args={[SY.t * 2 - 0.62, 0.012, SY.H / stepN / Math.tan(PHI) - 0.06]} /></Inst>
      <Inst mats={wear} material={M.grime} shadow={false}><boxGeometry args={[0.9, 0.004, SY.H / stepN / Math.tan(PHI) - 0.1]} /></Inst>
      {/* iron railings: posts and two rails each side */}
      <Inst mats={posts} material={M.iron}><cylinderGeometry args={[0.05, 0.05, 1.1, 8]} /></Inst>
      {[-1, 1].map((sx) => [0.55, 1.05].map((dy) => (
        <mesh key={`${sx}${dy}`} position={[sx * (SY.t - 0.12), mid[1] + dy, mid[2]]} rotation-x={PHI} material={M.iron}><boxGeometry args={[0.07, 0.07, railLen]} /></mesh>
      )))}
      {/* the sloping edge itself: a thin bright line that can glow (it points at the pole star) */}
      {glowEdge > 0.01 && <mesh position={[0, mid[1] + 0.3, mid[2] + 0.0]} rotation-x={PHI}>
        <boxGeometry args={[0.12, 0.06, railLen]} />
        <meshStandardMaterial color="#f6e7c0" emissive="#ffd27a" emissiveIntensity={glowEdge * 2.5} roughness={0.5} transparent opacity={Math.min(1, glowEdge * 1.5)} />
      </mesh>}
      <Inst mats={nosings} material={M.sandstone}><boxGeometry args={[SY.t * 2 - 0.5, 0.06, 0.12]} /></Inst>
      {/* arched niches on both faces */}
      {niches.map(({ z, h }, i) => [-1, 1].map((sx) => (
        <group key={`${i}${sx}`} position={[sx * (SY.t + 0.07), 0.3, z]} rotation-y={sx * Math.PI / 2} scale={[1, h / 2.6, 1]}>
          {/* the recess: a dark back wall set in, its reveal sides, and a sandstone arch frame proud of the face */}
          <mesh geometry={arch} position={[0, 0, -0.55]} material={M.niche} />
          {[-1, 1].map((e) => <mesh key={e} position={[e * 1.0, 0.8, -0.27]} material={M.plasterDark}><boxGeometry args={[0.04, 1.6, 0.55]} /></mesh>)}
          <mesh position={[0, 1.6, -0.27]} rotation-x={Math.PI / 2} material={M.plasterDark}><cylinderGeometry args={[1.0, 1.0, 0.55, 20, 1, true, -Math.PI / 2, Math.PI]} /></mesh>
          <mesh position={[0, 1.6, 0.02]} material={M.sandstone}><torusGeometry args={[1.08, 0.1, 6, 20, Math.PI]} /></mesh>
          {[-1, 1].map((e) => <mesh key={`j${e}`} position={[e * 1.08, 0.8, 0.02]} material={M.sandstone}><boxGeometry args={[0.2, 1.6, 0.08]} /></mesh>)}
        </group>
      )))}
      {/* plaster course lines on both faces, and the sandstone edging up the north face */}
      <Inst mats={courses} material={M.course} shadow={false}><boxGeometry args={[0.02, 0.07, 1]} /></Inst>
      {[-1, 1].map((sx) => <mesh key={`d${sx}`} position={[sx * (SY.t + 0.062), 0.75, -2]} material={M.grime}><boxGeometry args={[0.02, 1.5, L - 2]} /></mesh>)}
      {[-1, 1].map((sx) => <mesh key={`n${sx}`} position={[sx * (SY.t + 0.03), SY.H / 2, -L / 2 - 2.2]} material={M.sandstone}><boxGeometry args={[0.1, SY.H, 0.4]} /></mesh>)}
      {/* the chhatri on top: a plinth with a moulding, four pillars with bases and bracket capitals, the sloping
          chhajja eaves, a parapet band, a fluted dome and a kalash finial */}
      <group position={[0, SY.H, top[2] - 1.1]}>
        <mesh position={[0, 0.2, 0]} material={M.plaster} castShadow><boxGeometry args={[SY.t * 2 + 0.4, 0.4, 2.8]} /></mesh>
        <mesh position={[0, 0.42, 0]} material={M.sandstone}><boxGeometry args={[SY.t * 2 + 0.5, 0.08, 2.9]} /></mesh>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
          <group key={i} position={[a! * (SY.t - 0.3), 0, b! * 1.0]}>
            <mesh position={[0, 0.6, 0]} material={M.sandstone}><boxGeometry args={[0.42, 0.3, 0.42]} /></mesh>
            <mesh position={[0, 1.55, 0]} material={M.plaster} castShadow><cylinderGeometry args={[0.14, 0.17, 1.7, 12]} /></mesh>
            {[0.9, 1.3, 1.7, 2.1].map((y) => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={M.sandstone}><torusGeometry args={[0.16, 0.025, 4, 14]} /></mesh>)}
            <mesh position={[0, 2.5, 0]} material={M.sandstone}><boxGeometry args={[0.4, 0.18, 0.4]} /></mesh>
            {[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz], k) => (
              <mesh key={k} position={[dx! * 0.28, 2.45, dz! * 0.28]} rotation={[dz! * 0.5, 0, -dx! * 0.5]} material={M.sandstone}><boxGeometry args={[0.12, 0.3, 0.12]} /></mesh>
            ))}
          </group>
        ))}
        {/* chhajja: one sloping eave all round, its underside shaded, a drip edge */}
        <group position={[0, 2.5, 0]} scale={[(SY.t * 2 + 1.9) / 2.6, 1.2, 4.3 / 2.6]}>
          <mesh rotation-y={Math.PI / 4} material={M.sandstone} castShadow><cylinderGeometry args={[1.45, 1.85, 0.32, 4, 1, true]} /></mesh>
          <mesh position={[0, -0.17, 0]} rotation-y={Math.PI / 4} material={M.sandstone}><cylinderGeometry args={[1.86, 1.86, 0.05, 4, 1, false]} /></mesh>
        </group>
        <mesh position={[0, 2.85, 0]} material={M.plaster} castShadow><boxGeometry args={[SY.t * 2 + 0.2, 0.4, 2.6]} /></mesh>
        <mesh position={[0, 3.06, 0]} material={M.sandstone}><boxGeometry args={[SY.t * 2 + 0.3, 0.06, 2.7]} /></mesh>
        <mesh position={[0, 3.1, 0]} material={M.plaster} castShadow><latheGeometry args={[DOME, 32]} /></mesh>
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} position={[0, 3.1, 0]} rotation-y={(i / 16) * TAU} material={M.plasterDark}><latheGeometry args={[RIB, 1, 0, 0.05]} /></mesh>
        ))}
        <mesh position={[0, 4.62, 0]} material={M.sandstone}><cylinderGeometry args={[0.18, 0.3, 0.12, 16]} /></mesh>
        <mesh position={[0, 4.78, 0]} material={M.sandstone} scale={[1, 0.8, 1]}><sphereGeometry args={[0.18, 14, 10]} /></mesh>
        <mesh position={[0, 5.0, 0]} material={M.sandstone}><cylinderGeometry args={[0.03, 0.08, 0.28, 8]} /></mesh>
        <mesh position={[0, 5.18, 0]} material={M.sandstone}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// a quadrant: the marble scale on its masonry, its marks, the stairs up to it

const Quadrant: React.FC<{ side: number; light?: (th: number) => number }> = ({ side, light }) => {
  const M = useM();
  const N = 48;
  // the scale surface: a strip of quads following the arc
  const surf = useMemo(() => {
    const pos: number[] = [], idx: number[] = [], uv: number[] = [];
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * (Math.PI / 2);
      for (const s of [-1, 1]) { pos.push(...scaleAt(side, th, SY.R, s)); uv.push(i / N, (s + 1) / 2); }
    }
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, [side]);
  // masonry piers: from the ground up under the arc, one per step, and the raised side walls of the band
  const piers = useMemo(() => {
    const out: M4[] = [];
    // a solid masonry block: dense slabs from the ground up to just under the scale, wider than the band so the
    // walkway steps and the copings sit on it
    const n = 90;
    for (let i = 0; i < n; i++) {
      const th = ((i + 0.5) / n) * (Math.PI / 2);
      const p = scaleAt(side, th, SY.R + 0.05, 0);
      // the top stays under the band's lower edge and the lower walkway (the band is tilted along the polar axis)
      const h = Math.max(0.3, p[1] - Math.sin(PHI) * (SY.W / 2 + 2.0) - 0.15 + 0.4);
      // each slab just meets the next (no stacked overlap: a close shot of the scale stays cheap to draw)
      const w = Math.max(0.12, SY.R * (Math.PI / 2 / n) * Math.sin(th) * 1.08);
      out.push(m4([p[0] + side * 0.6, h / 2 - 0.4, p[2]], qE(0, 0, 0), [w + (i === 0 ? 1.2 : 0), h, SY.W * Math.cos(PHI) + 4.4]));
    }
    return out;
  }, [side]);
  const lips = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i < N; i++) {
      const th = ((i + 0.5) / N) * (Math.PI / 2);
      for (const s of [-1.08, 1.08]) {
        const a = scaleAt(side, th, SY.R - 0.05, s), b = scaleAt(side, th + Math.PI / 2 / N, SY.R - 0.05, s);
        const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.clone().normalize());
        out.push(m4(mid, q, [dir.length() + 0.02, 1, 1]));
      }
    }
    return out;
  }, [side]);
  // the engraved marks: minute lines (thin), quarter lines (thicker), hour lines (red, across the whole band)
  const marks = useMemo(() => {
    const thin: M4[] = [], quarter: M4[] = [], hour: M4[] = [];
    const total = 6 * 60;
    for (let k = 0; k <= total; k++) {
      const th = (k / total) * (Math.PI / 2);
      const p = scaleAt(side, th, SY.R - 0.012, 0);
      // the line runs across the band (along the polar axis), lying on the surface
      const n = new THREE.Vector3(-side * Math.cos(th), -eqDown[1] * Math.sin(th), -eqDown[2] * Math.sin(th)).normalize();
      const along = new THREE.Vector3(...polar);
      const t = new THREE.Vector3().crossVectors(along, n).normalize();
      const basis = new THREE.Matrix4().makeBasis(t, n, along);
      const q = new THREE.Quaternion().setFromRotationMatrix(basis);
      if (k % 60 === 0) hour.push(m4(p, q, [1, 1, SY.W * 0.92]));
      else if (k % 15 === 0) quarter.push(m4(p, q, [1, 1, SY.W * 0.75]));
      else thin.push(m4(p, q, [1, 1, SY.W * (k % 5 === 0 ? 0.5 : 0.32)]));
    }
    return { thin, quarter, hour };
  }, [side]);
  // the marble's slab joints: across the band every few degrees, offset from the hour lines
  const joints = useMemo(() => {
    const out: M4[] = [];
    for (let k = 0; k < 14; k++) {
      const th = ((k + 0.37) / 14) * (Math.PI / 2);
      const p = scaleAt(side, th, SY.R - 0.008, 0);
      const n = new THREE.Vector3(-side * Math.cos(th), -eqDown[1] * Math.sin(th), -eqDown[2] * Math.sin(th)).normalize();
      const along = new THREE.Vector3(...polar);
      const t = new THREE.Vector3().crossVectors(along, n).normalize();
      out.push(m4(p, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, n, along)), [1, 1, SY.W]));
    }
    return out;
  }, [side]);
  // the walkway beside the band (both sides): steps following the arc, so a reader can climb down the scale
  const walk = useMemo(() => {
    const out: M4[] = [];
    const n = 44;
    for (let i = 0; i < n; i++) {
      const th = ((i + 0.5) / n) * (Math.PI / 2);
      for (const sgn of [-1, 1]) {
        const p = scaleAt(side, th, SY.R + 0.1, sgn * 1.75);
        out.push(m4([p[0], p[1] - 0.9, p[2]], qE(0, 0, 0), [SY.R * (Math.PI / 2 / n) + 0.05, 1.8, 1.1]));
      }
    }
    return out;
  }, [side]);
  // the walkway's steps made legible: a dark shadow line at each riser and a pale worn top on each tread
  const walkEdge = useMemo(() => walk.map((m) => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); m.decompose(p, q, sc); return m4([p.x - side * sc.x / 2, p.y + 0.9, p.z], qE(0, 0, 0)); }), [walk, side]);
  const walkTop = useMemo(() => walk.map((m) => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); m.decompose(p, q, sc); return m4([p.x, p.y + 0.91, p.z], qE(0, 0, 0), [sc.x - 0.08, 1, 1]); }), [walk, side]);
  const glowM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffe08a", transparent: true, depthWrite: false }), []);
  const lit = useMemo(() => {
    if (!light) return [] as { p: V3; k: number; q: THREE.Quaternion }[];
    const out: { p: V3; k: number; q: THREE.Quaternion }[] = [];
    for (let k = 0; k <= 24; k++) {
      const th = (k / 24) * (Math.PI / 2);
      const v = light(th);
      if (v < 0.02) continue;
      const p = scaleAt(side, th, SY.R - 0.03, 0);
      const n = new THREE.Vector3(-side * Math.cos(th), -eqDown[1] * Math.sin(th), -eqDown[2] * Math.sin(th)).normalize();
      const along = new THREE.Vector3(...polar);
      const t = new THREE.Vector3().crossVectors(along, n).normalize();
      out.push({ p, k: v, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, n, along)) });
    }
    return out;
  }, [light, side]);
  return (
    <group>
      <mesh geometry={surf} material={M.marble} receiveShadow castShadow renderOrder={-2} />
      <Inst mats={piers} material={M.plaster} order={2}><boxGeometry args={[1, 1, 1]} /></Inst>
      <Inst mats={walk} material={M.sandstone}><boxGeometry args={[1, 1, 1]} /></Inst>
      <Inst mats={walkEdge} material={M.niche} shadow={false}><boxGeometry args={[0.05, 0.05, 1.12]} /></Inst>
      <Inst mats={walkTop} material={M.stone} shadow={false}><boxGeometry args={[1, 0.02, 1.0]} /></Inst>
      <Inst mats={joints} material={M.joint} shadow={false}><boxGeometry args={[0.02, 0.004, 1]} /></Inst>
      <Inst mats={lips} material={M.sandstone}><boxGeometry args={[1, 0.35, 0.22]} /></Inst>
      <Inst mats={marks.thin} material={M.line} shadow={false}><boxGeometry args={[0.012, 0.006, 1]} /></Inst>
      <Inst mats={marks.quarter} material={M.line} shadow={false}><boxGeometry args={[0.03, 0.008, 1]} /></Inst>
      <Inst mats={marks.hour} material={M.lineRed} shadow={false}><boxGeometry args={[0.07, 0.01, 1]} /></Inst>
      {lit.map(({ p, k, q }, i) => (
        <mesh key={i} position={p} quaternion={q} material={glowM} scale={[1, 1, SY.W * 0.9]}>
          <boxGeometry args={[0.09, 0.012, 1]} />
          <meshBasicMaterial attach="material" color="#ffd75a" transparent opacity={k} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/** the whole Samrat Yantra on its plinth; `light(side, th)` 0..1 lights marks on the scale; `glowEdge` the edge */
export const SamratYantra: React.FC<{ light?: (side: number, th: number) => number; glowEdge?: number }> = ({ light, glowEdge = 0 }) => {
  const M = useM();
  const lE = useMemo(() => (light ? (th: number) => light(1, th) : undefined), [light]);
  const lW = useMemo(() => (light ? (th: number) => light(-1, th) : undefined), [light]);
  return (
    <group>
      {/* the stone plinth and its sandstone edge */}
      <mesh position={[0, -0.15, -2]} material={M.stone} receiveShadow castShadow><boxGeometry args={[2 * SY.R + 12, 0.5, L + 12]} /></mesh>
      <mesh position={[0, -0.35, -2]} material={M.stoneDark} receiveShadow><boxGeometry args={[2 * SY.R + 14, 0.3, L + 14]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <mesh key={`pj${i}`} position={[-(SY.R + 6) + (i + 1) * ((2 * SY.R + 12) / 15), 0.105, -2]} material={M.joint}><boxGeometry args={[0.04, 0.01, L + 11]} /></mesh>)}
      {[[0, (L + 12) / 2 - 2, 2 * SY.R + 12.2, 0.4], [0, -(L + 12) / 2 - 2, 2 * SY.R + 12.2, 0.4]].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x!, 0.12, z!]} material={M.sandstone}><boxGeometry args={[w!, 0.08, d!]} /></mesh>
      ))}
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * (SY.R + 6), 0.12, -2]} material={M.sandstone}><boxGeometry args={[0.4, 0.08, L + 12]} /></mesh>)}
      {/* a rounded sandstone nosing along the plinth's edges, and a flight of three steps up from the south */}
      {[[0, (L + 12) / 2 - 2, 2 * SY.R + 12.4, 0], [0, -(L + 12) / 2 - 2, 2 * SY.R + 12.4, 0], [SY.R + 6.1, -2, L + 12.4, 1], [-(SY.R + 6.1), -2, L + 12.4, 1]].map(([x, z, len, r], i) => (
        <mesh key={`no${i}`} position={[x!, 0.06, z!]} rotation={[r ? Math.PI / 2 : 0, 0, r ? 0 : Math.PI / 2]} material={M.sandstone} castShadow>
          <cylinderGeometry args={[0.13, 0.13, len!, 10]} />
        </mesh>
      ))}
      {[0, 1, 2].map((k) => (
        <group key={`ps${k}`} position={[0, -0.32 + k * 0.14, (L + 12) / 2 - 2 + 1.5 - k * 0.45]}>
          <mesh material={M.stone} castShadow receiveShadow><boxGeometry args={[9 - k * 0.6, 0.14, 0.9]} /></mesh>
          <mesh position={[0, 0.075, 0.43]} material={M.sandstone}><boxGeometry args={[9 - k * 0.6, 0.03, 0.06]} /></mesh>
        </group>
      ))}
      <Gnomon glowEdge={glowEdge} />
      <Quadrant side={1} light={lE} />
      <Quadrant side={-1} light={lW} />
    </group>
  );
};

const ROSE = (() => {
  const sh = new THREE.Shape();
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * TAU, r = i % 2 ? 0.012 : i % 4 === 0 ? 0.05 : 0.03;
    if (i === 0) sh.moveTo(Math.sin(a) * r, Math.cos(a) * r); else sh.lineTo(Math.sin(a) * r, Math.cos(a) * r);
  }
  return new THREE.ShapeGeometry(sh);
})();

// ---------------------------------------------------------------------------------------------------------------
// a small brass garden sundial on a carved stone pedestal (about 1.1 m tall)

export const GardenSundial: React.FC<{ at?: V3; rot?: number }> = ({ at = [0, 0, 0], rot = 0 }) => {
  const M = useM();
  const col = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.32, 0], [0.32, 0.08], [0.26, 0.12], [0.2, 0.18], [0.15, 0.3], [0.13, 0.7], [0.16, 0.82], [0.24, 0.9], [0.27, 0.96], [0.27, 1.0], [0, 1.0]].map(([x, y]) => new THREE.Vector2(x, y)), 48), []);
  const style = useMemo(() => {
    const s = new THREE.Shape();
    const h = 0.16 * Math.tan(PHI) * 1.3;
    s.moveTo(0, 0); s.lineTo(0.19, 0); s.lineTo(0.19, h); s.lineTo(0, 0);
    const hole = new THREE.Path(); hole.absarc(0.13, 0.03, 0.022, 0, TAU, false); s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 });
  }, []);
  const hourLines = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i <= 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * Math.PI;
      out.push(m4([Math.sin(a) * 0.125, 0, -Math.cos(a) * 0.125 + 0.03], qE(0, -a, 0)));
    }
    // half- and quarter-hour marks between the hours, on the chapter ring only
    for (let i = 0; i < 48; i++) {
      if (i % 4 === 0) continue;
      const a = -Math.PI / 2 + (i / 48) * Math.PI;
      const r = i % 2 ? 0.168 : 0.163;
      out.push(m4([Math.sin(a) * r, 0, -Math.cos(a) * r + 0.03], qE(0, -a, 0), [1, 1, i % 2 ? 0.12 : 0.22]));
    }
    return out;
  }, []);
  const ticks = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; out.push(m4([Math.sin(a) * 0.205, 0, Math.cos(a) * 0.205], qE(0, a, 0))); }
    return out;
  }, []);
  const bolts = useMemo(() => [0, 1, 2, 3].map((i) => m4([Math.sin((i * TAU) / 4 + 0.6) * 0.2, 0.004, Math.cos((i * TAU) / 4 + 0.6) * 0.2], qE(0, 0, 0))), []);
  return (
    <group position={at} rotation-y={rot}>
      <mesh geometry={col} material={M.stone} castShadow receiveShadow />
      {/* carved bands on the pedestal */}
      {[0.12, 0.82].map((y) => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={M.stoneDark}><torusGeometry args={[y < 0.5 ? 0.255 : 0.156, 0.018, 10, 48]} /></mesh>)}
      {/* a carved leaf band round the capital: long pointed leaves standing proud of the stone */}
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * TAU;
        return (
          <mesh key={i} position={[Math.sin(a) * 0.2, 0.87, Math.cos(a) * 0.2]} rotation-y={a} rotation-x={0.35} scale={[0.028, 0.07, 0.012]} material={M.stone} castShadow>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        );
      })}
      {/* the square plinth stone it stands on, chamfered */}
      <mesh position={[0, -0.06, 0]} material={M.stoneDark} castShadow receiveShadow><boxGeometry args={[0.78, 0.12, 0.78]} /></mesh>
      <mesh position={[0, 0.005, 0]} material={M.stone}><boxGeometry args={[0.72, 0.02, 0.72]} /></mesh>
      <group position={[0, 1.005, 0]}>
        <mesh material={M.brass} castShadow receiveShadow><cylinderGeometry args={[0.22, 0.22, 0.012, 48]} /></mesh>
        <mesh position={[0, 0.007, 0]} rotation-x={Math.PI / 2} material={M.brass}><torusGeometry args={[0.215, 0.006, 6, 48]} /></mesh>
        <group position={[0, 0.0065, 0]}>
          <Inst mats={hourLines} material={M.line} shadow={false}><boxGeometry args={[0.004, 0.002, 0.1]} /></Inst>
          <Inst mats={ticks} material={M.line} shadow={false}><boxGeometry args={[0.003, 0.002, 0.018]} /></Inst>
          {/* compass rose: an eight-point star with its north point darkened */}
          <mesh geometry={ROSE} position={[0, 0.001, 0.1]} rotation-x={-Math.PI / 2} material={M.line} />
          <mesh position={[0, 0.0015, 0.1]} rotation-x={-Math.PI / 2} material={M.brass}><circleGeometry args={[0.006, 12]} /></mesh>
        </group>
        {/* the chapter ring: two engraved circles round the hour marks */}
        {[0.155, 0.18].map((r) => <mesh key={r} position={[0, 0.0068, 0.03]} rotation-x={-Math.PI / 2} material={M.line}><ringGeometry args={[r - 0.0015, r, 64, 1, Math.PI, Math.PI]} /></mesh>)}
        <Inst mats={bolts} material={M.iron}><cylinderGeometry args={[0.008, 0.008, 0.008, 6]} /></Inst>
        {/* the style (gnomon), pierced, standing north-south */}
        <mesh geometry={style} position={[-0.003, 0.006, 0.03]} rotation-y={Math.PI / 2} material={M.brass} castShadow />
      </group>
    </group>
  );
};

export default {};
