// A small brass garden sundial on a carved stone pedestal (about 1.1 m tall), for v-20261222-74's "a small sundial"
// comparison beside the Samrat Yantra: a turned stone pedestal whose profile carries its own cut mouldings (a cavetto
// and bead under the capital, a scotia and torus at the foot, deep grooves cut into the shaft), a square chamfered plinth
// stone, a satin brass dial with its rim, chapter ring, hour, half- and quarter-hour lines and a compass rose, a pierced
// triangular style set at Jaipur's latitude starting where the hour lines meet, and the fixing bolts. Pure function.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";

const TAU = Math.PI * 2;
const PHI = (26.9 * Math.PI) / 180;

function stoneTex(col: string, seed: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  let s = 0; for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) % 9973;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 5000; i++) { const x = rnd() * 512, y = rnd() * 512, r = 0.6 + rnd() * 1.8; g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(60,45,30,0.07)"; g.fillRect(x, y, r, r); }
  for (let i = 0; i < 30; i++) { const x = rnd() * 512, y = rnd() * 300, l = 60 + rnd() * 200; const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, "rgba(90,75,55,0.12)"); gr.addColorStop(1, "rgba(90,75,55,0)"); g.fillStyle = gr; g.fillRect(x, y, 2 + rnd() * 6, l); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** brass weathered unevenly: duller blotches, a green verdigris edge and fine polish streaks */
function patinaTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  let s = 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 60; i++) { const x = rnd() * 512, y = rnd() * 512, r = 20 + rnd() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(120,100,70,0.22)"); gr.addColorStop(1, "rgba(120,100,70,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const ring = g.createRadialGradient(256, 256, 200, 256, 256, 256); ring.addColorStop(0, "rgba(90,140,110,0)"); ring.addColorStop(1, "rgba(90,140,110,0.35)"); g.fillStyle = ring; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) { g.strokeStyle = "rgba(255,240,200,0.10)"; g.lineWidth = 1; const y = rnd() * 512; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + (rnd() - 0.5) * 40); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function mats() {
  return {
    stone: finish(new THREE.MeshStandardMaterial({ color: "#d8cdb8", roughness: 0.85, map: stoneTex("#d8cdb8", "st") }), "clay"),
    stoneDark: finish(new THREE.MeshStandardMaterial({ color: "#b3a78f", roughness: 0.9, map: stoneTex("#b3a78f", "sd") }), "clay"),
    brass: finish(new THREE.MeshStandardMaterial({ color: "#9c7a3c", roughness: 0.55, metalness: 0.6, map: patinaTex() }), "metal"),
    brassDark: finish(new THREE.MeshStandardMaterial({ color: "#6f5a33", roughness: 0.62, metalness: 0.55, map: patinaTex() }), "metal"),
    line: new THREE.MeshStandardMaterial({ color: "#2b2622", roughness: 0.6 }),
    iron: finish(new THREE.MeshStandardMaterial({ color: "#3b3d40", roughness: 0.5, metalness: 0.7 }), "metal"),
  };
}
let _m: ReturnType<typeof mats> | null = null;
const useM = () => useMemo(() => (_m ??= mats()), []);
type M4 = THREE.Matrix4;
const Inst: React.FC<{ mats: M4[]; material: THREE.Material; children: React.ReactNode; shadow?: boolean }> = ({ mats: ms, material, children, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    m.count = ms.length; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  });
  return <instancedMesh ref={ref} args={[undefined, undefined, ms.length]} material={material} castShadow={shadow} receiveShadow frustumCulled={false}>{children}</instancedMesh>;
};
const m4 = (p: V3, q: THREE.Quaternion, s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(...s));
const qE = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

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

export const BrassSundial: React.FC<{ at?: V3; rot?: number }> = ({ at = [0, 0, 0], rot = 0 }) => {
  const M = useM();
  const col = useMemo(() => {
    const P: [number, number][] = [
      [0, 0], [0.31, 0], [0.31, 0.05], [0.29, 0.06], [0.3, 0.08], [0.27, 0.1], // base slab, torus
      [0.24, 0.11], [0.235, 0.13], [0.2, 0.15], [0.175, 0.2], [0.16, 0.26], // scotia up into the shaft
      [0.152, 0.3], [0.14, 0.305], [0.14, 0.315], [0.15, 0.32], // a cut groove
      [0.145, 0.5], [0.133, 0.505], [0.133, 0.515], [0.143, 0.52], // a second groove
      [0.14, 0.7], [0.15, 0.72], [0.162, 0.735], [0.15, 0.75], // the astragal bead under the capital
      [0.16, 0.77], [0.19, 0.8], [0.23, 0.84], [0.26, 0.9], // cavetto flaring out
      [0.275, 0.92], [0.275, 0.96], [0.265, 0.97], [0.27, 1.0], [0, 1.0],
    ];
    return new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), 64);
  }, []);
  const style = useMemo(() => {
    const s = new THREE.Shape();
    const h = 0.16 * Math.tan(PHI) * 1.3;
    s.moveTo(0, 0); s.lineTo(0.19, 0); s.lineTo(0.19, h); s.lineTo(0, 0);
    const hole = new THREE.Path(); hole.absarc(0.13, 0.03, 0.022, 0, TAU, false); s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 });
  }, []);
  // a horizontal dial at Jaipur: hour h from noon lies at atan(sin(lat) * tan(h)) from the noon line, so the hours bunch
  // near noon and spread toward six (6.9, 14.6, 24.3, 38.0, 59.4, 90 degrees)
  const dialA = (h: number) => (Math.abs(Math.abs(h) - Math.PI / 2) < 1e-6 ? Math.sign(h) * Math.PI / 2 : Math.atan(Math.sin(PHI) * Math.tan(h)));
  const hourLines = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i <= 12; i++) {
      const a = dialA(-Math.PI / 2 + (i / 12) * Math.PI);
      out.push(m4([Math.sin(a) * 0.125, 0, -Math.cos(a) * 0.125 + 0.03], qE(0, -a, 0)));
    }
    // half- and quarter-hour marks between the hours, on the chapter ring only
    for (let i = 0; i < 48; i++) {
      if (i % 4 === 0) continue;
      const a = dialA(-Math.PI / 2 + (i / 48) * Math.PI);
      const r = i % 2 ? 0.168 : 0.163;
      out.push(m4([Math.sin(a) * r, 0, -Math.cos(a) * r + 0.03], qE(0, -a, 0), [1, 1, i % 2 ? 0.12 : 0.22]));
    }
    return out;
  }, []);
  // engraved Roman numerals VI..XII..VI just outside the chapter ring, each at its own hour's angle
  const numerals = useMemo(() => {
    const names = ["VI", "VII", "VIII", "IX", "X", "XI", "XII", "I", "II", "III", "IV", "V", "VI"];
    return names.map((n, i) => {
      const a = dialA(-Math.PI / 2 + (i / 12) * Math.PI);
      const c = document.createElement("canvas");
      c.width = 128; c.height = 64;
      const g = c.getContext("2d")!;
      g.clearRect(0, 0, 128, 64); g.fillStyle = "#2b2622"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "bold 46px Georgia, serif"; g.fillText(n, 64, 34);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      return { a, t };
    });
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
      {/* the square plinth stone it stands on, chamfered */}
      <mesh position={[0, -0.06, 0]} material={M.stoneDark} castShadow receiveShadow><boxGeometry args={[0.78, 0.12, 0.78]} /></mesh>
      <mesh position={[0, 0.005, 0]} material={M.stone}><boxGeometry args={[0.72, 0.02, 0.72]} /></mesh>
      <group position={[0, 1.005, 0]}>
        <mesh material={M.brass} castShadow receiveShadow><cylinderGeometry args={[0.22, 0.22, 0.012, 48]} /></mesh>
        <mesh position={[0, 0.007, 0]} rotation-x={Math.PI / 2} material={M.brassDark}><torusGeometry args={[0.215, 0.006, 8, 64]} /></mesh>
        {/* the dial's seat: a lead-dark bedding ring and a cut stone step under the plate */}
        <mesh position={[0, -0.009, 0]} material={M.iron}><cylinderGeometry args={[0.226, 0.226, 0.006, 64]} /></mesh>
        <mesh position={[0, -0.018, 0]} material={M.stoneDark}><cylinderGeometry args={[0.245, 0.25, 0.014, 64]} /></mesh>
        {numerals.map(({ a, t }, i) => (
          <mesh key={i} position={[Math.sin(a) * 0.192, 0.0072, -Math.cos(a) * 0.192 + 0.03]} rotation-x={-Math.PI / 2} rotation-z={-a}>
            <planeGeometry args={[0.032, 0.016]} /><meshStandardMaterial map={t} transparent depthWrite={false} roughness={0.6} />
          </mesh>
        ))}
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
