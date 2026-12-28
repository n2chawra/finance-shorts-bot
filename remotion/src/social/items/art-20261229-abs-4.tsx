// A Billion Switches, social day 2026-12-29, Story abs-4: the models. A 36 inch freight-car wheel on a 136 lb rail, its
// truck and the loaded hopper car above, and a US dime (the torch side). 1 unit = 100 mm, everything to scale. The wheel
// touches the rail at the origin; the rail runs along x, +z is the outer (field) side, so the flange is on -z.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { canvasTex, mat, speckle } from "./art-20261225-abs-1";

const TAU = Math.PI * 2;
export const R = 4.572; // 36 in / 2
export const DIME = { r: 0.08955, t: 0.0135, x: 0.27 }; // 17.91 mm across, 1.35 mm thick
const BACK = -17.78, GAUGE = -15.1; // the truck's other axle (70 in), the other rail's middle

const std = (key: string, p: () => THREE.MeshPhysicalMaterialParameters) => mat(`abs29-${key}`, () => new THREE.MeshPhysicalMaterial(p()));
const rust = (key: string, base: string, cols: string[]) => canvasTex(`abs29-${key}`, 1024, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  speckle(g, `${key}1`, 1024, 1024, 90, cols, 60, 220, 0.12);
  speckle(g, `${key}2`, 1024, 1024, 16000, cols, 0.6, 2.4, 0.3);
});
const M = {
  wheel: () => std("wheel", () => ({ map: rust("wheel", "#5b4a42", ["#745747", "#463933", "#84644f", "#352c28"]), bumpMap: rust("wheel", "#5b4a42", ["#745747", "#463933", "#84644f", "#352c28"]), bumpScale: 1.2, roughness: 0.78, metalness: 0.35 })),
  rim: () => std("rim", () => ({ map: canvasTex("abs29-rim", 2048, 128, (g) => {
    g.fillStyle = "#847b75"; g.fillRect(0, 0, 2048, 128); speckle(g, "rim", 2048, 128, 9000, ["#7c5d4b", "#574d48", "#aaa5a0", "#6d5a50"], 0.5, 2, 0.35);
  }, [3, 1]), roughness: 0.5, metalness: 0.7 })),
  tread: () => std("tread", () => ({ map: canvasTex("abs29-tread", 1024, 256, (g) => {
    g.fillStyle = "#b3b4b4"; g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 300; i++) { g.globalAlpha = 0.05 + random(`tr${i}`) * 0.16; g.fillStyle = random(`trc${i}`) > 0.5 ? "#e9eaea" : "#6d675f"; g.fillRect(0, random(`try${i}`) * 256, 1024, 0.6 + random(`trh${i}`) * 2.5); }
    g.globalAlpha = 1; speckle(g, "tread", 1024, 256, 500, ["#7b6f64", "#d5d6d6"], 1, 6, 0.2);
  }, [4, 1]), roughness: 0.3, metalness: 0.92, envMapIntensity: 1.2 })),
  rail: () => std("rail", () => ({ map: rust("rail", "#5d4538", ["#775644", "#463329", "#866450", "#35271f"]), roughness: 0.88, metalness: 0.2 })),
  shine: () => std("shine", () => ({ map: canvasTex("abs29-shine", 1024, 256, (g) => {
    g.fillStyle = "#8f8b86"; g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 260; i++) { g.globalAlpha = 0.06 + random(`sh${i}`) * 0.16; g.fillStyle = random(`shc${i}`) > 0.5 ? "#cbc7c0" : "#524d49"; g.fillRect(0, random(`shy${i}`) * 256, 1024, 0.5 + random(`shh${i}`) * 2); }
    g.globalAlpha = 1;
    for (const [y0, y1] of [[0, 46], [256, 210]] as const) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, "#5f4a3e"); q.addColorStop(1, "rgba(95,74,62,0)"); g.fillStyle = q; g.fillRect(0, Math.min(y0, y1), 1024, 46); }
  }), roughness: 0.46, metalness: 0.55, envMapIntensity: 0.6 })),
  cast: () => std("cast", () => ({ map: rust("cast", "#54433a", ["#6f4c38", "#3a302b", "#7d5b45", "#2b2421"]), bumpMap: rust("cast", "#54433a", ["#6f4c38", "#3a302b", "#7d5b45", "#2b2421"]), bumpScale: 2, roughness: 0.85, metalness: 0.25 })),
  seal: () => std("seal", () => ({ color: "#2c2a2a", roughness: 0.55, metalness: 0.5 })),
  cap: () => std("cap", () => ({ color: "#7b7774", roughness: 0.45, metalness: 0.75 })),
  car: () => std("car", () => ({ map: rust("car", "#8b3a2a", ["#a34a33", "#6b2c22", "#5b3a2e", "#9c5a42"]), roughness: 0.75, metalness: 0.15 })),
  under: () => std("under", () => ({ color: "#3d322d", roughness: 0.9, metalness: 0.2 })),
  tie: () => std("tie", () => ({ map: canvasTex("abs29-tie", 1024, 256, (g) => {
    g.fillStyle = "#5d5147"; g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 420; i++) { g.globalAlpha = 0.12 + random(`ti${i}`) * 0.4; g.fillStyle = ["#2f2822", "#8b7c6c", "#463b33"][i % 3]!; g.fillRect(random(`tx${i}`) * 1024 - 200, random(`ty${i}`) * 256, 100 + random(`tw${i}`) * 500, 1 + random(`th${i}`) * 3); }
    g.globalAlpha = 1;
  }), roughness: 0.95 })),
  stone: () => std("stone", () => ({ color: "#ffffff", roughness: 0.93, flatShading: true })),
  soil: () => std("soil", () => ({ color: "#5a5047", roughness: 1 })),
  grass: () => std("grass", () => ({ color: "#8a8246", roughness: 1 })),
  tree: () => std("tree", () => ({ color: "#4c5a30", roughness: 1, flatShading: true })),
};

/** a ring surface from [radius, z] points, its axis along z */
const ring = (pts: [number, number][], seg = 300) => new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg).rotateX(Math.PI / 2);
// the real cross-section: rim 5 23/32 in wide, tread coned 1 in 20, a flange about 1 in high
const TREAD: [number, number][] = [[4.5, 0.67], [4.525, 0.64], [4.54, 0.6], [R - 0.02, 0.4], [R - 0.01, 0.2], [R, 0], [R + 0.01, -0.2], [R + 0.02, -0.3], [R + 0.06, -0.38], [R + 0.13, -0.43], [R + 0.21, -0.48], [R + 0.262, -0.55], [R + 0.272, -0.62], [R + 0.25, -0.7], [R + 0.17, -0.76], [R + 0.03, -0.78]];
const RIM: [number, number][] = [[3.92, 0.62], [3.97, 0.665], [4.2, 0.67], [4.5, 0.67]];
const PLATE: [number, number][] = [[1.0, 1.0], [1.36, 1.0], [1.43, 0.94], [1.47, 0.8], [1.56, 0.5], [1.75, 0.3], [2.1, 0.12], [2.5, 0.0], [2.9, -0.04], [3.25, 0.0], [3.55, 0.12], [3.75, 0.3], [3.86, 0.5], [3.92, 0.62]];
const BACKF: [number, number][] = [[R + 0.03, -0.78], [3.95, -0.78], [3.8, -0.6], [3.5, -0.32], [2.9, -0.26], [2.1, -0.1], [1.6, -0.3], [1.45, -0.7], [0.9, -0.78]];

export const Wheel: React.FC<{ x?: number; z?: number; mirror?: boolean }> = ({ x = 0, z = 0, mirror = false }) => {
  const g = useMemo(() => [[TREAD, M.tread()], [RIM, M.rim()], [PLATE, M.wheel()], [BACKF, M.wheel()]].map(([p, m]) => {
    const geo = ring(p as [number, number][]), mm = (m as THREE.MeshPhysicalMaterial); mm.side = THREE.DoubleSide;
    return [geo, mm] as const;
  }), []);
  return <group position={[x, R, z]} rotation-y={mirror ? Math.PI : 0}>{g.map(([geo, m], i) => <mesh key={i} geometry={geo} material={m} castShadow={i === 3} receiveShadow />)}</group>;
};

/** the wheel cut straight across just behind the spot: its bright steel section stands on the rail (for the lens) */
export const CutWheel: React.FC<{ x?: number; top?: number }> = ({ x = -0.1, top = 0.62 }) => {
  const g = useMemo(() => {
    const pts = TREAD.map(([r, z]) => new THREE.Vector2(-z, R - Math.sqrt(r * r - x * x)));
    const s = new THREE.Shape([new THREE.Vector2(-0.67, top), ...pts, new THREE.Vector2(0.78, top)]);
    return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
  }, [x, top]);
  const face = std("cutface", () => ({ map: canvasTex("abs29-cut", 256, 256, (c) => {
    c.fillStyle = "#b9bec2"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#9aa1a7"; c.lineWidth = 9;
    for (let i = -320; i < 576; i += 64) { c.beginPath(); c.moveTo(i - 64, 320); c.lineTo(i + 320, -64); c.stroke(); }
  }, [3, 3]), roughness: 0.6, metalness: 0.1 }));
  const side = std("cutside", () => ({ color: "#8a8886", emissive: "#6e6b68", emissiveIntensity: 0.7, roughness: 0.6, metalness: 0.2 }));
  return <mesh position={[x, 0, 0]} geometry={g} material={[face, side]} receiveShadow />;
};

const crown = (z: number) => -(z * z) / (2 * 2.54);
/** a rail along x: rusty sides, a head worn bright by wheels */
export const Rail: React.FC<{ z?: number; from?: number; to?: number }> = ({ z = 0, from = -260, to = 60 }) => {
  const [body, top] = useMemo(() => {
    const half: [number, number][] = [[0.27, crown(0.27)], [0.32, -0.027], [0.353, -0.055], [0.37, -0.1], [0.373, -0.16], [0.373, -0.36], [0.35, -0.4], [0.16, -0.5], [0.1, -0.62], [0.0875, -0.9], [0.1, -1.35], [0.2, -1.52], [0.73, -1.68], [0.76, -1.72], [0.76, -1.86]];
    const strip = (p: [number, number][], uvx: number) => {
      const L = to - from, N = Math.max(1, Math.round(L / uvx)), pos: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let i = 0; i <= N; i++) p.forEach(([a, b], j) => { pos.push(from + (L * i) / N, b, a); uv.push(i, p === topP ? j / (p.length - 1) : j * 0.09); });
      for (let i = 0; i < N; i++) for (let j = 0; j < p.length - 1; j++) { const a = i * p.length + j, b = a + p.length; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    const topP: [number, number][] = Array.from({ length: 13 }, (_, i) => { const a = -0.27 + (0.54 * i) / 12; return [a, crown(a)]; });
    return [mergeGeometries([strip(half, 6), strip(half.map(([a, b]) => [-a, b] as [number, number]).reverse(), 6)]), strip(topP, 6)];
  }, [from, to]);
  const a = M.rail(), b = M.shine(); a.side = b.side = THREE.DoubleSide;
  return <group position={[0, 0, z]}><mesh geometry={body} material={a} castShadow receiveShadow /><mesh geometry={top} material={b} receiveShadow /></group>;
};

/** wooden ties with steel plates and spikes, crushed granite between them */
export const Bed: React.FC<{ near?: number }> = ({ near = 24000 }) => {
  const stones = useMemo(() => {
    const cols = ["#6d6a67", "#85817c", "#54514f", "#948d85", "#665d56", "#75695f"].map((c) => new THREE.Color(c));
    return [0, 1, 2].map((k) => {
      const g = new THREE.IcosahedronGeometry(1, 1), p = g.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), s = 0.72 + random(`st${k}-${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`) * 0.5; p.setXYZ(i, v.x * s, v.y * s * 0.75, v.z * s); }
      g.computeVertexNormals();
      const n = Math.round(near / 3), m = new THREE.InstancedMesh(g, M.stone(), n), o = new THREE.Object3D();
      for (let i = 0; i < n; i++) {
        const q = `b${k}-${i}`, x = 13 - Math.pow(random(q + "x"), 2.2) * 90, z = -24 + Math.pow(random(q + "z"), 0.55) * 36, tie = Math.abs((((x - 2.4) % 5) + 7.5) % 5 - 2.5) > 1.25 && z < 5.6;
        const shoulder = z > 6 ? -(z - 6) * 0.45 : 0;
        o.position.set(x, (tie ? -2.12 : -2.75) + shoulder - random(q + "y") * 0.22, z); o.rotation.set(random(q + "a") * 6, random(q + "b") * 6, random(q + "c") * 6);
        const s = 0.17 + random(q + "s") * 0.17; o.scale.set(s, s, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, cols[Math.floor(random(q + "k") * cols.length)]!);
      }
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
    });
  }, [near]);
  return (
    <group>
      {stones.map((m, i) => <primitive key={i} object={m} />)}
      <mesh position={[-60, -2.45, -8]} rotation-x={-Math.PI / 2} material={M.soil()} receiveShadow><planeGeometry args={[240, 29]} /></mesh>
      <mesh position={[0, -8, 0]} rotation-x={-Math.PI / 2} material={M.grass()} receiveShadow><planeGeometry args={[1400, 1400]} /></mesh>
      {Array.from({ length: 34 }, (_, i) => 7.4 - i * 5).map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, -2.79, -7.55]} rotation-y={Math.PI / 2} material={M.tie()} castShadow receiveShadow><boxGeometry args={[25.9, 1.78, 2.29]} /></mesh>
          {[0, GAUGE].map((z) => <group key={z} position={[0, 0, z]}>
            <mesh position={[0, -1.88, 0]} material={M.rail()} castShadow receiveShadow><boxGeometry args={[1.95, 0.05, 3.5]} /></mesh>
            {[[-0.55, 0.87], [0.55, -0.87], [0.55, 0.87]].map(([a, b]) => <group key={`${a}${b}`} position={[a!, -1.74, b!]}>
              <mesh material={M.rail()} castShadow><boxGeometry args={[0.16, 0.26, 0.16]} /></mesh>
              <mesh position={[0, 0.11, b! > 0 ? -0.07 : 0.07]} material={M.rail()} castShadow><boxGeometry args={[0.26, 0.09, 0.36]} /></mesh>
            </group>)}
          </group>)}
        </group>
      ))}
    </group>
  );
};

const cyl = (r: number, z0: number, z1: number, x: number, m: THREE.Material, key: string, seg = 72, y = R) => <mesh key={key} position={[x, y, (z0 + z1) / 2]} rotation-x={Math.PI / 2} material={m} castShadow receiveShadow><cylinderGeometry args={[r, r, Math.abs(z1 - z0), seg]} /></mesh>;

const frameGeo = () => {
  const C = BACK / 2, half: [number, number][] = [[0, 8.2], [5.8, 7.95], [9.4, 7.55], [10.7, 7.0], [11.25, 6.2], [11.4, 5.2], [11.15, 3.9], [11.0, 3.7], [10.45, 3.7], [10.4, 5.85], [7.4, 5.85], [7.3, 3.7], [6.6, 3.0], [3.6, 1.7], [0, 1.5]];
  const pts = [...half, ...half.slice(1, -1).reverse().map(([u, y]) => [-u, y] as [number, number])];
  const s = new THREE.Shape(pts.map(([u, y]) => new THREE.Vector2(u + C, y)));
  const hole = (p: [number, number][]) => s.holes.push(new THREE.Path(p.map(([u, y]) => new THREE.Vector2(u + C, y))));
  hole([[-2.9, 2.75], [-2.9, 6.75], [2.9, 6.75], [2.9, 2.75]]);
  for (const k of [1, -1]) hole([[6.55 * k, 4.3], [6.2 * k, 6.5], [4.1 * k, 6.65], [3.9 * k, 3.0], [4.6 * k, 3.1]]);
  return new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.24, bevelSegments: 6 }).translate(0, 0, 1.95);
};
/** the truck: two wheelsets, bearings, the cast side frame, springs, bolster, brake shoes */
export const Truck: React.FC = () => {
  const frame = useMemo(frameGeo, []);
  return (
    <group>
      {[0, BACK].map((x) => <group key={x}>
        <Wheel x={x} /><Wheel x={x} z={GAUGE} mirror />
        {cyl(0.82, -15, 1.05, x, M.wheel(), "axle")}{cyl(0.95, 1.0, 1.5, x, M.seal(), "ring")}
        {cyl(1.02, 1.5, 3.35, x, M.cast(), "cup")}{cyl(1.06, 1.55, 1.72, x, M.seal(), "s1")}{cyl(1.06, 3.2, 3.38, x, M.seal(), "s2")}{cyl(0.9, 3.38, 3.62, x, M.cap(), "cap")}
        {[0, 1, 2].map((i) => { const a = 0.5 + (i * TAU) / 3; return cyl(0.17, 3.6, 3.82, x + Math.cos(a) * 0.52, M.cap(), `b${i}`, 6, R + Math.sin(a) * 0.52); })}
        <mesh position={[x, R + 1.12, 2.5]} material={M.cast()} castShadow receiveShadow><boxGeometry args={[2.1, 0.36, 1.7]} /></mesh>
        {[0, GAUGE].map((z) => <mesh key={z} position={[x + (x ? 4.95 : -4.95), R - 0.2, z]} rotation-z={0} material={M.cast()} castShadow><boxGeometry args={[0.6, 3, 0.85]} /></mesh>)}
      </group>)}
      <mesh geometry={frame} material={M.cast()} castShadow receiveShadow /><mesh geometry={frame} material={M.cast()} position={[0, 0, GAUGE - 5]} castShadow />
      <mesh position={[BACK / 2, 6, -7.5]} material={M.cast()} castShadow receiveShadow><boxGeometry args={[4.4, 1.5, 22.5]} /></mesh>
      {[-1.7, 0, 1.7].flatMap((u) => Array.from({ length: 6 }, (_, i) => <mesh key={`${u}${i}`} position={[BACK / 2 + u, 3.05 + i * 0.42, 2.5]} rotation-x={Math.PI / 2} material={M.under()} castShadow><torusGeometry args={[0.62, 0.13, 10, 32]} /></mesh>))}
    </group>
  );
};

/** the loaded hopper car above the truck */
export const Car: React.FC = () => (
  <group>
    <mesh position={[-62, 9.4, -7.55]} material={M.under()} castShadow receiveShadow><boxGeometry args={[142, 2.8, 3.4]} /></mesh>
    <mesh position={[-62, 25, -7.55]} material={M.car()} castShadow receiveShadow><boxGeometry args={[138, 27, 29.6]} /></mesh>
    <mesh position={[-62, 11.6, 7.6]} material={M.car()} castShadow receiveShadow><boxGeometry args={[141, 2.2, 1.2]} /></mesh>
    {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[4 - i * 11.5, 24, 7.9]} material={M.car()} castShadow receiveShadow><boxGeometry args={[1.3, 26, 1.5]} /></mesh>)}
    {[-46, -66, -86].map((x) => <mesh key={x} position={[x, 9, -7.55]} rotation-y={Math.PI / 4} material={M.car()} castShadow receiveShadow><cylinderGeometry args={[10, 4, 8, 4]} /></mesh>)}
  </group>
);

/** the far side: a hazy line of trees */
export const Trees: React.FC = () => {
  const m = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 2), o = new THREE.Object3D(), im = new THREE.InstancedMesh(g, M.tree(), 900);
    for (let i = 0; i < 900; i++) {
      const q = `tree${i}`, a = 0.05 + random(q + "a") * 3, d = 270 + random(q + "d") * 80, s = 8 + random(q + "s") * 11;
      o.position.set(-Math.cos(a - 0.6) * d, -6 + random(q + "y") * 24, -Math.abs(Math.sin(a - 0.6)) * d - 30); o.scale.set(s, s * (0.7 + random(q + "h") * 0.5), s); o.rotation.y = random(q + "r") * 6; o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, new THREE.Color().setHSL(0.13 + random(q + "c") * 0.1, 0.32, 0.36 + random(q + "l") * 0.2));
    }
    im.frustumCulled = false; return im;
  }, []);
  return <primitive object={m} />;
};

// ---- the dime, torch side: a height drawing turned into shading and a normal map -------------------
const S = 1024;
function dimeHeight(g: CanvasRenderingContext2D) {
  const c = S / 2;
  g.fillStyle = "#505050"; g.fillRect(0, 0, S, S);
  g.strokeStyle = "#e0e0e0"; g.lineWidth = 26; g.beginPath(); g.arc(c, c, c - 14, 0, TAU); g.stroke();
  g.fillStyle = g.strokeStyle = "#dcdcdc"; g.textAlign = "center"; g.textBaseline = "middle";
  const arc = (t: string, r: number, mid: number, step: number, size: number, up: boolean) => {
    g.font = `800 ${size}px Poppins, Arial, sans-serif`;
    [...t].forEach((ch, i) => { const a = mid + (i - (t.length - 1) / 2) * step * (up ? 1 : -1); g.save(); g.translate(c + Math.cos(a) * r, c + Math.sin(a) * r); g.rotate(a + (up ? Math.PI / 2 : -Math.PI / 2)); g.fillText(ch, 0, 0); g.restore(); });
  };
  arc("UNITED STATES OF AMERICA", 418, -Math.PI / 2, 0.164, 84, true);
  arc("ONE DIME", 418, Math.PI / 2, 0.19, 92, false);
  // the torch
  g.beginPath(); g.moveTo(c - 34, 400); g.lineTo(c + 34, 400); g.lineTo(c + 20, 790); g.lineTo(c - 20, 790); g.closePath(); g.fill();
  g.fillRect(c - 50, 376, 100, 34); g.fillRect(c - 40, 520, 80, 16); g.fillRect(c - 34, 700, 68, 16);
  g.beginPath(); g.moveTo(c - 44, 372); g.bezierCurveTo(c - 90, 300, c - 20, 270, c - 20, 200); g.bezierCurveTo(c + 30, 240, c + 10, 270, c + 40, 262); g.bezierCurveTo(c + 80, 310, c + 60, 350, c + 44, 372); g.closePath(); g.fill();
  // olive on the left, oak on the right
  for (const k of [-1, 1]) {
    g.lineWidth = 13; g.beginPath(); g.moveTo(c + k * 70, 780); g.quadraticCurveTo(c + k * 150, 560, c + k * 150, 300); g.stroke();
    for (let i = 0; i < 6; i++) for (const e of [-1, 1]) {
      const t = i / 6, x = c + k * (92 + 62 * Math.sin((t * Math.PI) / 1.8)) + e * 46, y = 730 - i * 78;
      g.save(); g.translate(x, y); g.rotate(e * 0.7); g.beginPath();
      if (k < 0) g.ellipse(0, 0, 19, 47, 0, 0, TAU); else for (let j = 0; j < 5; j++) { const q = -34 + j * 17; g.moveTo(24, q); g.arc(0, q, j === 0 || j === 4 ? 15 : 24, 0, TAU); }
      g.fill(); g.restore();
    }
  }
}
const dimeMaps = () => {
  const h = document.createElement("canvas"); h.width = h.height = S; const hg = h.getContext("2d")!;
  dimeHeight(hg);
  const soft = document.createElement("canvas"); soft.width = soft.height = S; const sg = soft.getContext("2d")!; sg.filter = "blur(5px)"; sg.drawImage(h, 0, 0);
  const d = sg.getImageData(0, 0, S, S).data, at = (x: number, y: number) => d[(Math.min(S - 1, Math.max(0, y)) * S + Math.min(S - 1, Math.max(0, x))) * 4]! / 255;
  const paint = (key: string, f: (x: number, y: number) => [number, number, number], srgb: boolean) => canvasTex(key, S, S, (g) => {
    const im = g.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = (y * S + x) * 4, [a, b, c] = f(x, y); im.data[p] = a; im.data[p + 1] = b; im.data[p + 2] = c; im.data[p + 3] = 255; }
    g.putImageData(im, 0, 0);
  }, undefined, srgb);
  return {
    // raised metal is bright, the field behind it toned darker, each edge lit from one side and shaded on the other
    map: paint("abs29-dime-c", (x, y) => { const v = at(x, y), e = (at(x - 4, y - 4) - at(x + 4, y + 4)) * -150, n = 138 + (v - 0.31) * 215 + e; return [n * 1.04, n * 1.02, n * 0.99]; }, true),
    normalMap: paint("abs29-dime-n", (x, y) => { const v = new THREE.Vector3((at(x - 2, y) - at(x + 2, y)) * 5, (at(x, y + 2) - at(x, y - 2)) * 5, 1).normalize(); return [v.x * 127 + 128, v.y * 127 + 128, v.z * 127 + 128]; }, false),
  };
};
/** a US dime lying on the rail, true size, its edge reeded */
export const Dime: React.FC<{ turn?: number }> = ({ turn = 0 }) => {
  const [edge, face, top] = useMemo(() => {
    const N = 118 * 6, s = new THREE.Shape();
    for (let i = 0; i <= N; i++) { const a = (i / N) * TAU, r = DIME.r - 0.0009 * (0.5 + 0.5 * Math.cos(a * 118)); if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(r, 0); }
    const g = new THREE.ExtrudeGeometry(s, { depth: DIME.t, bevelEnabled: false }).rotateX(-Math.PI / 2);
    return [g, new THREE.CircleGeometry(DIME.r * 0.992, 128).rotateX(-Math.PI / 2), std("dime-face", () => ({ ...dimeMaps(), color: "#f6f7f8", metalness: 0.15, roughness: 0.32, envMapIntensity: 0.55 }))];
  }, []);
  return (
    <group position={[DIME.x, 0.0005, 0]} rotation-y={turn}>
      <mesh geometry={edge} material={std("dime-edge", () => ({ color: "#c9ccce", metalness: 0.8, roughness: 0.3 }))} castShadow receiveShadow />
      <mesh geometry={face} position={[0, DIME.t + 0.0006, 0]} material={top} receiveShadow />
    </group>
  );
};

/** the spot where the steel touches, glowing: an oval as big as the dime */
export const Spot: React.FC<{ through?: boolean }> = ({ through = false }) => {
  const t = canvasTex("abs29-spot", 512, 512, (g) => {
    const q = g.createRadialGradient(256, 256, 0, 256, 256, 256);
    q.addColorStop(0, "rgba(255,250,205,1)"); q.addColorStop(0.3, "rgba(255,206,64,1)"); q.addColorStop(0.49, "rgba(255,128,20,1)"); q.addColorStop(0.515, "rgba(255,96,10,.42)"); q.addColorStop(0.75, "rgba(255,90,10,.12)"); q.addColorStop(1, "rgba(255,80,0,0)");
    g.fillStyle = q; g.fillRect(0, 0, 512, 512);
  });
  return (
    <mesh position={[0, 0.003, 0]} rotation-x={-Math.PI / 2} renderOrder={through ? 9 : 4}>
      <planeGeometry args={[DIME.r * 4.1, DIME.r * 3.7]} />
      <meshBasicMaterial map={t} transparent depthWrite={false} depthTest={!through} toneMapped={false} color={[1.7, 1.7, 1.7]} />
    </mesh>
  );
};
