// Hirakud Dam for one Story: the masonry spillway with its gates, the earth dam either side with the road on top, the low
// dykes running on along the lake's rim, a round watch tower on its hill, and a walker coming down onto the dam road.
// Metres near the walker; the dam behind is drawn small and shortened so that all of it fits one picture.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, mat, speckle, std } from "./art-20261222-kch";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const LAKE = -8.7, VALLEY = -18;

// ---- the line of the dam: [x, y, z, half width of the top] -----------------------------------------------
const KEYS: [number, number, number, number][] = [
  [1.2, 0.5, 9, 2.3], [1.2, 0.1, -2, 2.3], [1.7, -1.2, -10, 2.2], [3.4, -3.1, -19, 2.1], [5.7, -5.3, -29, 1.9], [6.2, -6.8, -39, 1.7],
  [2.6, -7, -47.5, 1.6], [-4.4, -7, -54.5, 1.6], [-11.4, -7, -61.5, 1.6], [-16.4, -7, -69, 1.6], [-15.4, -7, -81, 1.6],
  // the dykes: one long easy curve along the rim, never doubling back
  [-11.6, -7.1, -95, 1.5], [-6.2, -7.2, -111, 1.5], [0.5, -7.2, -129, 1.5], [9, -7.2, -148, 1.5], [21, -7.2, -167, 1.5], [39, -7.2, -184, 1.5], [67, -7.2, -199, 1.6], [106, -7.2, -210, 1.6],
];
const curve = new THREE.CatmullRomCurve3(KEYS.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, "catmullrom", 0.5);
const N = 700, K = KEYS.length - 1;
export type S = { p: THREE.Vector3; n: THREE.Vector3; t: THREE.Vector3; hw: number; k: number };
/** a point on the crest line by key number (n points off the lake: downstream) */
export function on(k: number): S {
  const u = clamp01(k / K), p = curve.getPoint(u), t = curve.getTangent(u); t.y = 0; t.normalize();
  const i = Math.min(K - 1, Math.floor(k)), f = clamp01(k - i);
  return { p, t, n: new THREE.Vector3(t.z, 0, -t.x), hw: KEYS[i]![3] * (1 - f) + KEYS[i + 1]![3] * f, k };
}
const LINE: S[] = Array.from({ length: N + 1 }, (_, i) => on((i / N) * K));
export const SP = [6.05, 8.6] as const; // the spillway, by key number
export const MAIN_END = 9.9;
const inSpill = (k: number) => k > SP[0] && k < SP[1];

function near(x: number, z: number) {
  let b = LINE[0]!, d = 1e9;
  for (let i = 0; i <= N; i += 2) { const s = LINE[i]!, q = (s.p.x - x) ** 2 + (s.p.z - z) ** 2; if (q < d) { d = q; b = s; } }
  return { s: b, side: (x - b.p.x) * b.n.x + (z - b.p.z) * b.n.z, d: Math.sqrt(d) };
}
export const HILL: V3 = [-19.5, -4.6, -90];
const noise = (x: number, z: number) => Math.sin(x * 0.11 + z * 0.07) + 0.6 * Math.sin(x * 0.23 - z * 0.19 + 1.7) + 0.35 * Math.sin(x * 0.51 + z * 0.43);
function ground(x: number, z: number): number {
  const { s, side, d } = near(x, z);
  if (side < 0) return LAKE - 3;
  const base = VALLEY + smooth(8.4, 11.5, s.k) * 8.2;
  let y = base + noise(x, z) * 0.35 + smooth(16, 70, d) * (3 + 3 * noise(x * 0.5, z * 0.5)) * smooth(8, 11, s.k);
  const h = Math.hypot(x - HILL[0], z - HILL[2]);
  if (inSpill(s.k) && d < 60) y -= 1.6 * (1 - smooth(40, 60, d));
  y = Math.max(y, HILL[1] - 0.2 - smooth(1.8, 13, h) * 13 + noise(x * 2, z * 2) * 0.12 * smooth(2, 5, h));
  return y;
}

// ---- surfaces ----------------------------------------------------------------------------------------------
const asphalt = () => canvasTex("hk-road", 512, 1024, (g) => {
  g.fillStyle = "#85837d"; g.fillRect(0, 0, 512, 1024);
  speckle(g, "hr1", 512, 1024, 60, ["#6c6a65", "#9b9890"], 30, 110, 0.2); speckle(g, "hr2", 512, 1024, 6000, ["#5c5b57", "#aba89f"], 0.8, 2.2, 0.5);
  g.fillStyle = "#c9bfa6"; g.fillRect(0, 0, 40, 1024); g.fillRect(472, 0, 40, 1024);
  g.fillStyle = "rgba(245,242,232,.85)"; g.fillRect(52, 0, 9, 1024); g.fillRect(451, 0, 9, 1024); g.fillRect(250, 200, 12, 520);
});
const grass = () => canvasTex("hk-grass", 1024, 1024, (g) => {
  g.fillStyle = "#8ea05c"; g.fillRect(0, 0, 1024, 1024);
  speckle(g, "hg1", 1024, 1024, 220, ["#758a45", "#a6b06c", "#b3a56b", "#6b8040"], 30, 120, 0.3);
  speckle(g, "hg2", 1024, 1024, 11000, ["#5d7535", "#a9b86c", "#c4bb7e", "#4f682e"], 1, 3, 0.55);
});
const rip = () => canvasTex("hk-rip", 1024, 1024, (g) => {
  g.fillStyle = "#6d675d"; g.fillRect(0, 0, 1024, 1024);
  speckle(g, "hs1", 1024, 1024, 3600, ["#a69d8e", "#8c8477", "#b9b0a0", "#7d766a"], 6, 17, 0.95);
});
const masonry = () => canvasTex("hk-mas", 512, 512, (g) => {
  g.fillStyle = "#c2beb4"; g.fillRect(0, 0, 512, 512);
  speckle(g, "hm1", 512, 512, 60, ["#a9a498", "#d2cec4"], 30, 90, 0.25);
  for (let i = 0; i < 70; i++) { const x = random(`hmx${i}`) * 512, l = 120 + random(`hml${i}`) * 380, gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, "rgba(70,68,62,.42)"); gr.addColorStop(1, "rgba(70,68,62,0)"); g.fillStyle = gr; g.fillRect(x, 0, 3 + random(`hmw${i}`) * 12, l); }
  g.fillStyle = "rgba(80,76,70,.35)"; for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 512, 2);
});
const foam = () => canvasTex("hk-foam", 256, 512, (g) => {
  g.fillStyle = "#eef5f6"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = random(`hfc${i}`) > 0.55 ? "rgba(140,180,195,.45)" : "rgba(255,255,255,.9)"; g.fillRect(random(`hfx${i}`) * 256, random(`hfy${i}`) * 512, 2 + random(`hfw${i}`) * 5, 40 + random(`hfh${i}`) * 180); }
});
const froth = () => canvasTex("hk-froth", 512, 512, (g) => {
  // white at the toe (left edge), breaking into streaks and flecks downstream
  g.clearRect(0, 0, 512, 512);
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(0.3, "rgba(255,255,255,.6)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) { const u = random(`hqx${i}`) ** 1.5; g.fillStyle = `rgba(255,255,255,${0.85 * (1 - u)})`; g.beginPath(); g.ellipse(u * 512, random(`hqy${i}`) * 512, 6 + random(`hqw${i}`) * 26, 2 + random(`hqh${i}`) * 5, 0, 0, TAU); g.fill(); }
});
const lakeTex = () => canvasTex("hk-lake", 1024, 1024, (g) => {
  g.fillStyle = "#3f86a8"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 6500; i++) { g.globalAlpha = 0.1 + random(`hla${i}`) * 0.3; g.fillStyle = random(`hlc${i}`) > 0.5 ? "#7fb9cf" : "#27678a"; g.beginPath(); g.ellipse(random(`hlx${i}`) * 1024, random(`hly${i}`) * 1024, 8 + random(`hlw${i}`) * 26, 1.2 + random(`hlh${i}`) * 1.8, (random(`hlr${i}`) - 0.5) * 0.5, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
});
const texd = (key: string, t: () => THREE.Texture, rough = 0.92, extra: THREE.MeshStandardMaterialParameters = {}) => mat(`hk${key}`, () => new THREE.MeshStandardMaterial({ map: t(), roughness: rough, side: THREE.DoubleSide, ...extra }));
const CONC = () => texd("mas", masonry);

// ---- swept strips --------------------------------------------------------------------------------------------
type Edge = (s: S) => [number, number]; // offset off the lake, height over the road
function strip(from: number, to: number, a: Edge, b: Edge, uv: [number, number]): THREE.BufferGeometry {
  const pos: number[] = [], uvs: number[] = [], idx: number[] = [], n = Math.max(6, Math.round((to - from) * 40));
  let len = 0, prev: THREE.Vector3 | null = null;
  for (let i = 0; i <= n; i++) {
    const s = on(from + ((to - from) * i) / n);
    if (prev) len += s.p.distanceTo(prev); prev = s.p;
    [a(s), b(s)].forEach(([o, y], j) => { pos.push(s.p.x + s.n.x * o, s.p.y + y, s.p.z + s.n.z * o); uvs.push(uv[0] < 0 ? j : j * uv[0], len / uv[1]); });
    if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q, q - 1, q + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const Strip: React.FC<{ from: number; to: number; a: Edge; b: Edge; uv: [number, number]; m: THREE.Material; cast?: boolean }> = ({ from, to, a, b, uv, m, cast = false }) => {
  const g = useMemo(() => strip(from, to, a, b, uv), []); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={g} material={m} castShadow={cast} receiveShadow />;
};
const Wall: React.FC<{ from: number; to: number; at: (s: S) => number; h: number; w: number; m: THREE.Material }> = ({ from, to, at, h, w, m }) => (
  <>
    <Strip from={from} to={to} a={(s) => [at(s), 0]} b={(s) => [at(s), h]} uv={[1, 3]} m={m} cast />
    <Strip from={from} to={to} a={(s) => [at(s) + w, 0]} b={(s) => [at(s) + w, h]} uv={[1, 3]} m={m} cast />
    <Strip from={from} to={to} a={(s) => [at(s), h]} b={(s) => [at(s) + w, h]} uv={[0.1, 3]} m={m} />
  </>
);

const Earth: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const g = texd("grass", grass), r = texd("rip", rip), berm = std("#b7a782", 0.95);
  const foot = (s: S) => VALLEY - 1 + smooth(8.4, 11.5, s.k) * 8.2 - s.p.y;
  // the slope steepens into the wing wall where it meets the spillway (or it would fold over the first bays)
  const f = (s: S) => 1.35 - 1.2 * smooth(3.6, 5.7, s.k) * (1 - smooth(8.5, 9.6, s.k));
  return (
    <>
      <Strip from={from} to={to} a={(s) => [s.hw, 0]} b={(s) => [s.hw + -foot(s) * 0.5 * f(s), foot(s) * 0.5]} uv={[2, 9]} m={g} />
      <Strip from={from} to={to} a={(s) => [s.hw + -foot(s) * 0.5 * f(s), foot(s) * 0.5]} b={(s) => [s.hw + -foot(s) * 0.5 * f(s) + 0.8, foot(s) * 0.5 - 0.02]} uv={[1, 5]} m={from > 1 ? g : berm} />
      <Strip from={from} to={to} a={(s) => [s.hw + -foot(s) * 0.5 * f(s) + 0.8, foot(s) * 0.5]} b={(s) => [s.hw + -foot(s) * f(s) + 0.8, foot(s)]} uv={[2, 9]} m={g} />
      <Strip from={from} to={to} a={(s) => [-s.hw, 0]} b={(s) => [-s.hw - (s.p.y - LAKE + 2) * 1.5, LAKE - 2 - s.p.y]} uv={[1.2, 6]} m={r} />
    </>
  );
};

// ---- the spillway -------------------------------------------------------------------------------------------
const BAYS = 15;
const Spillway: React.FC = () => {
  const { bays, chute, pier, nappe } = useMemo(() => {
    const list = Array.from({ length: BAYS }, (_, i) => { const s = on(SP[0] + ((SP[1] - SP[0]) * (i + 0.5)) / BAYS); return { p: s.p, yaw: Math.atan2(s.n.x, s.n.z) }; });
    const prof = (lift: number) => { const pts: [number, number][] = []; for (let i = 0; i <= 18; i++) { const t = i / 18, z = 0.4 + 7.4 * t; pts.push([z, t < 0.72 ? -2.7 - 7.6 * Math.pow(t / 0.72, 1.5) + lift : -10.3 - 0.7 * Math.sin(((t - 0.72) / 0.28) * Math.PI * 0.5) + lift]); } return pts; };
    const ext = (pts: [number, number][], w: number, close: boolean) => {
      const sh = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
      if (close) { sh.lineTo(pts[pts.length - 1]![0], -13); sh.lineTo(-1.4, -13); sh.lineTo(-1.4, -2.7); }
      const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(-Math.PI / 2); return g;
    };
    const pierPts: [number, number][] = [[-1.5, -0.3], [1.5, -0.3], [1.9, -2.2], [2.9, -3.7], [4.3, -6.2], [5.3, -9.2]];
    const water = prof(0.34), top = water.concat(prof(-0.1).reverse());
    return { bays: list, chute: ext(prof(0), 2.15, true), pier: ext(pierPts, 0.3, true), nappe: ext(top, 1.6, false) };
  }, []);
  const conc = CONC(), pierM = std("#cfcbc0", 0.85), gate = std("#54666f", 0.5, 0.5), rib = std("#3a474e", 0.5, 0.5), hole = std("#1d2326", 0.9);
  const white = texd("foam", foam, 0.5, { emissive: new THREE.Color("#cfdde0"), emissiveIntensity: 0.25 });
  const open = (i: number) => i >= 3 && i <= 11 && i !== 7;
  return (
    <group>
      {bays.map(({ p, yaw }, i) => (
        <group key={i} position={p} rotation-y={yaw}>
          <mesh geometry={chute} material={conc} castShadow receiveShadow />
          <mesh geometry={pier} material={pierM} position={[-0.98, 0, 0]} castShadow receiveShadow />
          {/* the crest gate: lifted where the bay spills */}
          <group position={[0, open(i) ? 1.0 : 0, 1.35]}>
            <mesh position={[0, -1.85, 0]} material={gate} castShadow><boxGeometry args={[1.66, 1.7, 0.1]} /></mesh>
            {[-2.4, -1.85, -1.3].map((y) => <mesh key={y} position={[0, y, 0.09]} material={rib}><boxGeometry args={[1.66, 0.09, 0.09]} /></mesh>)}
          </group>
          {open(i) ? <mesh geometry={nappe} material={white} /> : <mesh position={[0, -8.2, 4.55]} rotation-x={-0.5} material={hole}><boxGeometry args={[0.7, 0.8, 0.3]} /></mesh>}
          {open(i) ? Array.from({ length: 22 }, (_, j) => j).map((j) => (
            <mesh key={j} position={[(random(`hbx${i}${j}`) - 0.5) * 2, -10.45 + random(`hby${i}${j}`) * 0.25, 6.8 + random(`hbz${i}${j}`) ** 2 * 2.6]} scale={[1, 0.4, 1]} material={white}><icosahedronGeometry args={[0.14 + random(`hbs${i}${j}`) * 0.24, 3]} /></mesh>
          )) : null}
          {/* the hoist housing between road and gate */}
          <mesh position={[0, 0.35, 1.75]} material={std("#e4e0d5", 0.8)} castShadow><boxGeometry args={[0.55, 0.7, 0.5]} /></mesh>
        </group>
      ))}
    </group>
  );
};
/** the blocks that close the spillway against the earth dam on each side */
const EndBlock: React.FC<{ k: number }> = ({ k }) => {
  const s = on(k);
  const g = useMemo(() => {
    const sh = new THREE.Shape(); ([[-2, 0.5], [2.4, 0.5], [3.4, -2.4], [9.6, -9.4], [9.6, -13], [-2, -13]] as const).forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
    const e = new THREE.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: false }); e.translate(0, 0, -0.75); e.rotateY(-Math.PI / 2); return e;
  }, []);
  return <mesh geometry={g} position={s.p} rotation-y={Math.atan2(s.n.x, s.n.z)} material={CONC()} castShadow receiveShadow />;
};

// ---- land and water -------------------------------------------------------------------------------------------
const Land: React.FC = () => {
  const g = useMemo(() => {
    const geo = new THREE.PlaneGeometry(330, 300, 220, 200); geo.rotateX(-Math.PI / 2); geo.translate(-60, 0, -140);
    const p = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute, col: number[] = [], c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i); p.setY(i, ground(x, z)); uv.setXY(i, x / 14, z / 14);
      // the valley's fields: patches of green and straw
      const f = random(`hfd${Math.floor((x + z * 0.3) / 7)}:${Math.floor((z - x * 0.3) / 5)}`);
      c.set(f < 0.3 ? "#9fc46a" : f < 0.55 ? "#7fa653" : f < 0.75 ? "#c9c07c" : "#8db05e"); col.push(c.r * 1.25, c.g * 1.25, c.b * 1.25);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo;
  }, []);
  return <mesh geometry={g} material={texd("land", grass, 0.95, { vertexColors: true })} receiveShadow />;
};
const Lake: React.FC = () => {
  const g = useMemo(() => {
    const sh = new THREE.Shape(); LINE.forEach((s, i) => (i ? sh.lineTo(s.p.x, -s.p.z) : sh.moveTo(s.p.x, -s.p.z)));
    sh.lineTo(200, 225); sh.lineTo(230, 0); sh.lineTo(60, -9);
    const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 26, p.getZ(i) / 26);
    return geo;
  }, []);
  return <mesh geometry={g} position={[0, LAKE, 0]} material={texd("lake", lakeTex, 0.28, { metalness: 0.1 })} receiveShadow />;
};
const River: React.FC = () => {
  const g = useMemo(() => {
    const a = on(SP[0]), b = on(SP[1]), sh = new THREE.Shape();
    const q = (s: S, o: number, w = 0): [number, number] => [s.p.x + s.n.x * o + s.t.x * w, -(s.p.z + s.n.z * o + s.t.z * w)];
    sh.moveTo(...q(a, 5)); sh.lineTo(...q(a, 14, -0.5)); sh.bezierCurveTo(...q(a, 24, 3), -26, 24, -60, 20); sh.lineTo(-100, 46); sh.bezierCurveTo(-60, 52, ...q(b, 24, 3), ...q(b, 14, 0.5)); sh.lineTo(...q(b, 5));
    const geo = new THREE.ShapeGeometry(sh, 24); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 12, p.getZ(i) / 12);
    return geo;
  }, []);
  return <mesh geometry={g} position={[0, VALLEY + 0.95, 0]} material={texd("river", lakeTex, 0.25, { color: "#c9e6e0" })} receiveShadow />;
};

const Inst: React.FC<{ ms: THREE.Matrix4[]; m: THREE.Material; children: React.ReactNode; cols?: string[] }> = ({ ms, m, children, cols }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { const o = ref.current; if (!o) return; ms.forEach((x, i) => { o.setMatrixAt(i, x); if (cols) o.setColorAt(i, new THREE.Color(cols[i % cols.length]!)); }); o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[undefined, undefined, ms.length]} material={m} castShadow receiveShadow frustumCulled={false}>{children}</instancedMesh>;
};
const M4 = (p: V3, s: V3, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(...s));

const Trees: React.FC = () => {
  const ms = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < 15000 && out.length < 9500; i++) {
      const z = -18 - random(`htz${i}`) * 235, x = -110 + random(`htx${i}`) * 200, { s, side, d } = near(x, z);
      if (side < 0 || (inSpill(s.k) && d < 40) || (s.k < 6.1 && d < 26)) continue;
      const clear = s.k < 9 ? 17 : 6.5; if (d < clear) continue;
      const h = Math.hypot(x - HILL[0], z - HILL[2]);
      if (h < 3.4) continue;
      if (h > 14 && noise(x * 1.3 + 9, z * 1.3) < -0.35) continue; // clearings and fields
      const r = 0.6 + random(`htr${i}`) * 0.85, y = ground(x, z);
      out.push(M4([x, y + r * 0.7, z], [r, r * (0.85 + random(`hth${i}`) * 0.35), r], random(`hta${i}`) * 3));
      out.push(M4([x + r * 0.5, y + r * 0.5, z + r * 0.4], [r * 0.7, r * 0.65, r * 0.7], random(`htb${i}`) * 3));
    }
    return out;
  }, []);
  return <Inst ms={ms} m={mat("hk-leaf", () => new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }))} cols={["#55783a", "#6a8d43", "#476a33", "#7c9a4c", "#5f8240"]}><icosahedronGeometry args={[1, 2]} /></Inst>;
};

/** the hill ranges beyond the lake, in three fading rows */
const Ranges: React.FC = () => {
  const rows = useMemo(() => ([[236, 8, "#6d8f63", 0], [256, 15, "#6f9484", 3], [276, 24, "#86a6b0", 7]] as const).map(([r, h, c, seed]) => {
    const pos: number[] = [], idx: number[] = [], n = 260;
    for (let i = 0; i <= n; i++) {
      const a = -Math.PI * 0.95 + (Math.PI * 0.9 * i) / n, w = i * 0.09 + seed;
      const y = LAKE + h * (0.35 + 0.33 * Math.sin(w * 1.1) + 0.22 * Math.sin(w * 2.7 + 1) + 0.08 * Math.sin(w * 7) + 0.03 * Math.sin(w * 19));
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      pos.push(x, LAKE - 2, z, x * 1.03, Math.max(LAKE + 0.8, y), z * 1.03);
      if (i) { const q = i * 2; idx.push(q - 2, q, q - 1, q, q + 1, q - 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return { g, c };
  }), []);
  return <>{rows.map(({ g, c }) => <mesh key={c} geometry={g} material={mat(`hkr${c}`, () => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, fog: false }))} />)}</>;
};

/** wooded islands and one far headland in the lake */
const Isles: React.FC = () => (
  <>
    {([[42, -128, 7, 1.7], [30, -100, 4, 1.1], [58, -176, 13, 2.6]] as const).map(([x, z, r, h], i) => (
      <group key={i} position={[x, LAKE, z]}>
        <mesh scale={[r, h * 0.45, r * 0.6]} material={std("#a08c62", 0.95)}><sphereGeometry args={[1, 24, 12]} /></mesh>
        {Array.from({ length: 34 }, (_, j) => { const a = random(`hia${i}${j}`) * TAU, q = Math.sqrt(random(`hiq${i}${j}`)) * 0.8; return <mesh key={j} position={[Math.cos(a) * q * r, h * 0.45 * Math.sqrt(1 - q * q) + 0.4, Math.sin(a) * q * r * 0.6]} scale={0.7 + random(`his${i}${j}`) * 0.7} material={std(j % 2 ? "#55783a" : "#6a8d43", 0.95)}><icosahedronGeometry args={[1, 1]} /></mesh>; })}
      </group>
    ))}
  </>
);

/** the round watch tower: a slim fluted shaft, the wide glazed gallery, a cap and a mast */
const Minar: React.FC = () => {
  const w = std("#f1ece0", 0.75), band = std("#c4573a", 0.75), glass = std("#3f6474", 0.2, 0.4), k = 7.2;
  return (
    <group position={HILL} scale={k / 10}>
      <mesh position={[0, 0.25, 0]} material={w} castShadow><cylinderGeometry args={[2.1, 2.3, 0.6, 32]} /></mesh>
      <mesh position={[0, 3.9, 0]} material={w} castShadow receiveShadow><cylinderGeometry args={[0.72, 1.0, 7, 28]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos((i / 10) * TAU) * 0.88, 3.9, Math.sin((i / 10) * TAU) * 0.88]} material={w} castShadow><boxGeometry args={[0.16, 7, 0.16]} /></mesh>)}
      <mesh position={[0, 7.3, 0]} material={w} castShadow><cylinderGeometry args={[2.0, 0.8, 0.9, 32]} /></mesh>
      <mesh position={[0, 8.2, 0]} material={glass} castShadow><cylinderGeometry args={[1.8, 1.8, 1.0, 32]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[Math.cos((i / 16) * TAU) * 1.84, 8.2, Math.sin((i / 16) * TAU) * 1.84]} material={w}><boxGeometry args={[0.12, 1, 0.12]} /></mesh>)}
      <mesh position={[0, 7.82, 0]} material={band}><cylinderGeometry args={[2.06, 2.06, 0.22, 32]} /></mesh>
      <mesh position={[0, 8.85, 0]} material={w} castShadow><cylinderGeometry args={[2.25, 2.25, 0.32, 32]} /></mesh>
      <mesh position={[0, 9.2, 0]} material={band} castShadow><coneGeometry args={[1.5, 0.6, 32]} /></mesh>
      <mesh position={[0, 10, 0]} material={w}><cylinderGeometry args={[0.05, 0.05, 1.3, 8]} /></mesh>
    </group>
  );
};

// ---- the walker ---------------------------------------------------------------------------------------------
const Limb: React.FC<{ a: V3; b: V3; r0: number; r1: number; m: THREE.Material }> = ({ a, b, r0, r1, m }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
  return (
    <group position={A} quaternion={q}>
      <mesh position={[0, -l / 2, 0]} material={m} castShadow><cylinderGeometry args={[r0, r1, l, 20]} /></mesh>
      <mesh material={m} castShadow><sphereGeometry args={[r0, 20, 14]} /></mesh>
      <mesh position={[0, -l, 0]} material={m} castShadow><sphereGeometry args={[r1, 20, 14]} /></mesh>
    </group>
  );
};
/** walks toward -z, seen from behind; 1.72 m tall */
export const Trekker: React.FC<{ at: V3; yaw?: number; s?: number }> = ({ at, yaw = 0, s = 1 }) => {
  const shirt = std("#d9482f", 0.85), pants = std("#3b4a5e", 0.9), skin = std("#9a6540", 0.6), pack = std("#f0b429", 0.75), packD = std("#b57a17", 0.8), shoe = std("#2b2a2a", 0.8), sole = std("#6b625a", 0.9), cap = std("#24506b", 0.8), hair = std("#17120f", 0.9), strap = std("#4a3820", 0.8), bottle = std("#5fb4d6", 0.25, 0.1);
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      {/* legs: left forward and planted, right pushing off */}
      <Limb a={[-0.1, 0.92, 0]} b={[-0.11, 0.5, -0.2]} r0={0.098} r1={0.072} m={pants} />
      <Limb a={[-0.11, 0.5, -0.2]} b={[-0.11, 0.13, -0.33]} r0={0.074} r1={0.058} m={pants} />
      <Limb a={[0.1, 0.92, 0]} b={[0.11, 0.5, 0.05]} r0={0.098} r1={0.072} m={pants} />
      <Limb a={[0.11, 0.5, 0.05]} b={[0.11, 0.17, 0.35]} r0={0.074} r1={0.058} m={pants} />
      {([[-0.11, 0.06, -0.39, 0], [0.11, 0.1, 0.33, -0.7]] as const).map(([x, y, z, r], i) => (
        <group key={i} position={[x, y, z]} rotation-x={r}>
          <mesh scale={[0.075, 0.075, 0.16]} material={shoe} castShadow><sphereGeometry args={[1, 20, 14]} /></mesh>
          <mesh position={[0, -0.045, 0]} material={sole} castShadow><boxGeometry args={[0.105, 0.03, 0.27]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.97, 0]} scale={[1.18, 0.85, 0.9]} material={pants} castShadow><sphereGeometry args={[0.165, 24, 16]} /></mesh>
      {/* torso */}
      <mesh position={[0, 1.2, -0.02]} scale={[1.2, 1, 0.78]} rotation-x={-0.06} material={shirt} castShadow><cylinderGeometry args={[0.175, 0.165, 0.46, 28]} /></mesh>
      <mesh position={[0, 1.42, -0.035]} scale={[1.24, 0.5, 0.8]} material={shirt} castShadow><sphereGeometry args={[0.175, 28, 18]} /></mesh>
      {/* arms */}
      <Limb a={[-0.225, 1.41, -0.03]} b={[-0.3, 1.14, 0.07]} r0={0.062} r1={0.053} m={shirt} />
      <Limb a={[-0.3, 1.14, 0.07]} b={[-0.29, 0.9, -0.04]} r0={0.043} r1={0.034} m={skin} />
      <Limb a={[0.225, 1.41, -0.03]} b={[0.31, 1.15, -0.1]} r0={0.062} r1={0.053} m={shirt} />
      <Limb a={[0.31, 1.15, -0.1]} b={[0.35, 1.08, -0.34]} r0={0.043} r1={0.034} m={skin} />
      <mesh position={[-0.29, 0.86, -0.05]} material={skin}><sphereGeometry args={[0.046, 14, 12]} /></mesh>
      <mesh position={[0.355, 1.08, -0.38]} material={skin}><sphereGeometry args={[0.046, 14, 12]} /></mesh>
      {/* the walking stick */}
      <Limb a={[0.355, 1.25, -0.37]} b={[0.4, 0.01, -0.46]} r0={0.014} r1={0.012} m={std("#8a5a30", 0.8)} />
      {/* backpack */}
      <mesh position={[0, 1.22, 0.2]} scale={[0.15, 0.225, 0.105]} material={pack} castShadow><sphereGeometry args={[1, 30, 20]} /></mesh>
      <mesh position={[0, 1.22, 0.17]} material={pack} castShadow><boxGeometry args={[0.25, 0.34, 0.14]} /></mesh>
      <mesh position={[0, 1.13, 0.275]} scale={[0.1, 0.09, 0.05]} material={packD} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
      <mesh position={[0, 1.44, 0.17]} rotation-z={Math.PI / 2} material={packD} castShadow><capsuleGeometry args={[0.052, 0.24, 6, 16]} /></mesh>
      {[-1, 1].map((x) => <mesh key={x} position={[x * 0.115, 1.45, -0.01]} rotation-x={0.35} material={strap}><torusGeometry args={[0.1, 0.018, 8, 20, Math.PI]} /></mesh>)}
      <mesh position={[0.165, 1.12, 0.16]} material={bottle} castShadow><capsuleGeometry args={[0.036, 0.14, 6, 14]} /></mesh>
      {/* neck, head, cap */}
      <mesh position={[0, 1.52, -0.04]} material={skin}><cylinderGeometry args={[0.05, 0.058, 0.1, 16]} /></mesh>
      <mesh position={[0, 1.63, -0.05]} scale={[0.92, 1.12, 1]} material={skin} castShadow><sphereGeometry args={[0.102, 26, 20]} /></mesh>
      <mesh position={[0, 1.645, -0.035]} scale={[0.96, 1.02, 1]} material={hair}><sphereGeometry args={[0.104, 26, 20]} /></mesh>
      {[-1, 1].map((x) => <mesh key={x} position={[x * 0.1, 1.62, -0.05]} material={skin}><sphereGeometry args={[0.022, 10, 8]} /></mesh>)}
      <mesh position={[0, 1.67, -0.045]} material={cap} castShadow><sphereGeometry args={[0.113, 28, 14, 0, TAU, 0, Math.PI / 2]} /></mesh>
      <mesh position={[0, 1.675, -0.16]} scale={[1, 0.12, 1]} material={cap} castShadow><sphereGeometry args={[0.095, 20, 10]} /></mesh>
    </group>
  );
};

/** kilometre stones and kerb posts on the near road */
const Posts: React.FC = () => {
  const ms = useMemo(() => { const out: THREE.Matrix4[] = []; for (let k = 0.6; k < 5.9; k += 0.16) { const s = on(k); [-1, 1].forEach((e) => { if (e > 0 && k < 1.72) return; const o = e * (s.hw - 0.12); out.push(M4([s.p.x + s.n.x * o, s.p.y + 0.3, s.p.z + s.n.z * o], [0.16, 0.6, 0.16], Math.atan2(s.n.x, s.n.z))); }); } return out; }, []);
  return <Inst ms={ms} m={std("#f3efe4", 0.8)}><boxGeometry args={[1, 1, 1]} /></Inst>;
};

export const Hirakud: React.FC = () => {
  const road = texd("road", asphalt, 0.9), dykeRoad = std("#d8c79d", 0.95), conc = CONC();
  return (
    <group>
      <Land /><Lake /><River /><Trees /><Ranges /><Isles />
      <Strip from={0} to={MAIN_END} a={(s) => [-s.hw, 0.01]} b={(s) => [s.hw, 0.01]} uv={[-1, 4]} m={road} />
      <Strip from={MAIN_END} to={K} a={(s) => [-s.hw, 0.01]} b={(s) => [s.hw, 0.01]} uv={[1, 6]} m={dykeRoad} />
      <Earth from={0} to={SP[0]} /><Earth from={SP[1]} to={K} />
      <Spillway /><EndBlock k={SP[0]} /><EndBlock k={SP[1]} />
      <Strip from={SP[0]} to={SP[1]} a={(s) => [-s.hw, 0]} b={(s) => [-s.hw, LAKE - 2 - s.p.y]} uv={[1, 5]} m={conc} />
      <Strip from={SP[0]} to={SP[1]} a={(s) => [s.hw + 0.12, 0.02]} b={(s) => [s.hw + 0.12, -0.35]} uv={[1, 5]} m={conc} />
      <Wall from={5.7} to={MAIN_END} at={(s) => s.hw - 0.12} h={0.42} w={0.14} m={std("#ebe7db", 0.8)} />
      <Wall from={5.7} to={MAIN_END} at={(s) => -s.hw} h={0.42} w={0.14} m={std("#ebe7db", 0.8)} />
      <Strip from={SP[0]} to={SP[1]} a={(s) => [5.4, VALLEY + 1.05 - s.p.y]} b={(s) => [13.5, VALLEY + 1.0 - s.p.y]} uv={[1, 9]} m={texd("froth", froth, 0.6, { transparent: true, depthWrite: false })} />
      <Posts /><Minar />
    </group>
  );
};
