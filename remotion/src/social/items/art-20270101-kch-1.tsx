// Bhakra Dam cut open, 1 unit = 10 m. The dam's axis runs along z (into the gorge), the river flows toward +x, y = 0 is
// the river bed. The cut is the plane z = 0: a straight concrete gravity dam 225.5 m from its deepest foundation, about
// 190 m wide at the base and 9 m at the crest, 518 m long, with a four-gate spillway and a powerhouse either side of it.
// Gallery sizes on the section are drawn large; the close-up is in metres.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { rockMaterial, RiverSurface } from "../../three/daylight/nature";
import { canvasTex, Human, mat, speckle, std } from "./art-20261222-kch";

export const CREST = 17, FOOT = -5.5, WATER = 13.6;
export const upX = (y: number) => (y >= 8 ? -0.45 : -0.45 - (8 - y) * 0.226);
export const dnX = (y: number) => (y >= 15 ? 0.45 : 0.45 + (15 - y) * 0.8);
/** gallery floors, their axis and size */
export const LEVELS = [-3.7, 1.0, 5.7, 10.4];
export const GX = 1.05, GW = 1.6, GH = 2.0;
/** where the dam's concrete meets the far abutment */
export const zEnd = (y: number) => -(31 + 0.66 * (y - FOOT));
/** the far wall of the gorge: z at (x, y) */
export const wallZ = (x: number, y: number) => {
  const bend = Math.max(0, -x - 5) * 1.7 + Math.max(0, x - 20) * 1.3;
  const rib = Math.abs(Math.sin(x * 0.21 + y * 0.05)) * 4.2 - 2 + Math.abs(Math.sin(x * 0.63 - y * 0.12)) * 1.8 + Math.sin(x * 0.57 - y * 0.31) * 1.0 + Math.sin(x * 1.3 + y * 0.8) * 0.35 + Math.sin(y * 0.45 + x * 0.05) * 1.1;
  return Math.min(-3, -(31 + 0.66 * (y - FOOT)) + bend + rib);
};

const concreteTex = (key: string, base: string, lift: string, streak: number, repeat: [number, number]) =>
  canvasTex(key, 512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    speckle(g, key, 512, 512, 2600, ["#7d786e", "#d6d0c2", "#968f82"], 1, 5, 0.45);
    for (let i = 0; i < streak; i++) {
      const x = random(`${key}s${i}`) * 512, y = random(`${key}t${i}`) * 400, len = 60 + random(`${key}u${i}`) * 220;
      const grd = g.createLinearGradient(0, y, 0, y + len);
      grd.addColorStop(0, "rgba(60,52,40,.34)"); grd.addColorStop(1, "rgba(60,52,40,0)");
      g.fillStyle = grd; g.fillRect(x, y, 3 + random(`${key}w${i}`) * 14, len);
    }
    g.fillStyle = lift; for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 512, 3);
  }, repeat);

const poly = (pts: [number, number][], holes: [number, number, number, number][] = []) => {
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
  for (const [a, b, c, d] of holes) {
    const h = new THREE.Path();
    h.moveTo(a, b); h.lineTo(a, d - 0.45); h.quadraticCurveTo(a, d, (a + c) / 2, d); h.quadraticCurveTo(c, d, c, d - 0.45); h.lineTo(c, b); h.closePath();
    s.holes.push(h);
  }
  return s;
};
const PROFILE: [number, number][] = [[upX(FOOT), FOOT], [dnX(FOOT), FOOT], [dnX(15), 15], [0.45, CREST], [-0.45, CREST], [-0.45, 8]];
const SHAFT: [number, number] = [2.9, 3.3];

/** a band across the dam from the cut face to the abutment */
const band = (pts: [number, number][], uvs = false) => {
  const g = new THREE.BufferGeometry(), P: number[] = [], U: number[] = [], I: number[] = [];
  pts.forEach(([x, y]) => { P.push(x, y, -0.01, x, y, zEnd(y)); U.push(0, y / 9, -zEnd(y) / 9, y / 9); });
  for (let k = 0; k < pts.length - 1; k++) { const b = k * 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); if (uvs) g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
};
const Bar: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; order?: number }> = ({ a, b, r, m, order }) => {
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={A.clone().addScaledVector(d, 0.5)} quaternion={q} material={m} renderOrder={order}><cylinderGeometry args={[r, r, d.length(), 8]} /></mesh>;
};
const flat = (color: string) => mat(`flat${color}`, () => new THREE.MeshBasicMaterial({ color, toneMapped: false, side: THREE.DoubleSide }));

const DamBody: React.FC = () => {
  const face = mat("bkFace3", () => new THREE.MeshStandardMaterial({ map: concreteTex("bkCut3", "#b4ad9f", "rgba(70,62,50,.35)", 0, [0.16, 0.16]), roughness: 0.92, transparent: true, opacity: 0.78 }));
  const section = useMemo(() => new THREE.ShapeGeometry(poly(PROFILE)), []);
  const inner = useMemo(() => band([[upX(CREST), CREST], [upX(8), 8], [upX(FOOT), FOOT], [dnX(FOOT), FOOT]]), []);
  const skin = useMemo(() => band([[dnX(FOOT) + 0.04, FOOT], [dnX(15) + 0.04, 15], [0.47, CREST]], true), []);
  // the far end of the dam, closed, so no rock shows through the concrete
  const cap = useMemo(() => {
    const g = new THREE.ShapeGeometry(poly(PROFILE)), p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) p.setZ(i, zEnd(p.getY(i)) + 0.05);
    return g;
  }, []);
  const skinTex = concreteTex("bkDn3", "#ddd7c9", "rgba(90,82,68,.45)", 50, [1, 1]);
  return (
    <group>
      <mesh geometry={section} material={face} receiveShadow />
      <mesh geometry={inner} material={flat("#8d8a82")} />
      <mesh geometry={cap} material={flat("#8d8a82")} />
      <mesh geometry={skin} renderOrder={2} material={mat("bkGlass3", () => new THREE.MeshBasicMaterial({ map: skinTex, color: "#e6e1d6", transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))} />
      {/* crisp edges: the cut face, and where the concrete meets the abutment */}
      {PROFILE.map((p, i) => { const q = PROFILE[(i + 1) % PROFILE.length]!; return <Bar key={i} a={[p[0], p[1], 0.02]} b={[q[0], q[1], 0.02]} r={0.11} m={flat("#f4eee0")} />; })}
      {([[[dnX(FOOT), FOOT], [dnX(15), 15]], [[dnX(15), 15], [0.45, CREST]]] as [number, number][][]).map(([p, q], i) => (
        <group key={i}>
          <Bar a={[p![0] + 0.1, p![1], zEnd(p![1])]} b={[q![0] + 0.1, q![1], zEnd(q![1])]} r={0.28} m={flat("#f4eee0")} order={4} />
          <Bar a={[p![0] + 0.1, p![1], zEnd(p![1]) - 0.5]} b={[q![0] + 0.1, q![1], zEnd(q![1]) - 0.5]} r={0.22} m={flat("#3c342a")} order={4} />
        </group>
      ))}
    </group>
  );
};

/** an arch of the gallery's cross-section: floor at y = 0 */
const arch = (w: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
  return new THREE.ShapeGeometry(s, 24);
};

/** one gallery opened along its near side: lit back wall, floor, roof edge, ribs and lamps */
const Gallery: React.FC<{ y: number }> = ({ y }) => {
  const end = zEnd(y) + 1.4, len = -end;
  const glowTex = canvasTex("galGlow", 16, 128, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "#c9731c"); gr.addColorStop(0.28, "#ffd27a"); gr.addColorStop(0.7, "#eea43f"); gr.addColorStop(1, "#8a5218");
    g.fillStyle = gr; g.fillRect(0, 0, 16, 128);
  });
  return (
    <group position={[GX, y, 0]}>
      <mesh position={[-GW / 2, GH / 2, -len / 2]} rotation-y={Math.PI / 2} material={mat("galWall", () => new THREE.MeshBasicMaterial({ map: glowTex, toneMapped: false }))}><planeGeometry args={[len, GH]} /></mesh>
      <mesh position={[0, 0, -len / 2]} rotation-x={-Math.PI / 2} material={flat("#6b4a26")}><planeGeometry args={[GW, len]} /></mesh>
      <Bar a={[GW / 2, 0, -1]} b={[GW / 2, 0, end]} r={0.12} m={flat("#3a2a16")} />
      <Bar a={[-GW / 2, GH, -1]} b={[-GW / 2, GH, end]} r={0.14} m={flat("#3a2a16")} />
      {Array.from({ length: Math.floor(len / 3.6) }, (_, i) => -2.4 - i * 3.6).map((z) => (
        <group key={z}>
          <Bar a={[-GW / 2 + 0.05, 0, z]} b={[-GW / 2 + 0.05, GH, z]} r={0.07} m={flat("#8a5a22")} />
          <mesh position={[-GW / 2 + 0.2, GH - 0.35, z - 1.8]} material={flat("#fffbe4")}><sphereGeometry args={[0.17, 10, 8]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0, end]} material={flat("#3a2a16")} geometry={arch(GW, GH)} />
      {/* the opening on the cut face */}
      <mesh position={[0, -0.16, 0.06]} geometry={arch(GW + 0.34, GH + 0.34)} material={flat("#2c2418")} />
      <mesh position={[0, 0, 0.09]} geometry={arch(GW, GH)} material={flat("#ffc85c")} />
      <mesh position={[0, 0, 0.1]} geometry={arch(GW * 0.52, GH * 0.62)} material={flat("#a8651d")} />
      <mesh position={[0, GH - 0.36, 0.11]} material={flat("#fffbe4")}><circleGeometry args={[0.13, 12]} /></mesh>
    </group>
  );
};

/** a few stairs from one gallery up to the next, on the gallery's near edge */
const STAIRS: [number, number][] = [[0, -6], [1, -24], [2, -5]];
const Stairs: React.FC = () => (
  <group>
    {STAIRS.map(([i, z]) => {
      const y0 = LEVELS[i]!, y1 = LEVELS[i + 1]!, n = 14;
      return (
        <group key={i}>
          {Array.from({ length: n }, (_, k) => (
            <mesh key={k} position={[GX + 0.55, y0 + ((k + 0.5) / n) * (y1 - y0), z - k * 0.34]} material={flat(k % 2 ? "#ffc85c" : "#e8992f")}><boxGeometry args={[0.6, (y1 - y0) / n, 0.34]} /></mesh>
          ))}
          <Bar a={[GX + 0.55, y0 + 0.9, z]} b={[GX + 0.55, y1 + 0.9, z - n * 0.34]} r={0.07} m={flat("#3a2a16")} />
        </group>
      );
    })}
  </group>
);

/** spillway: piers, radial gates, bridge, the chute down the face with water on it, the flip bucket */
export const SPILL: [number, number] = [-13, -22];
const Spillway: React.FC = () => {
  const [z0, z1] = SPILL, mid = (z0 + z1) / 2, w = z0 - z1;
  const a = Math.atan(0.8), len = Math.hypot(14.2 - 1.6, dnX(1.6) - dnX(14.2));
  const gates = [0, 1, 2, 3].map((i) => z0 - 0.35 - (i + 0.5) * ((w - 0.7) / 4));
  return (
    <group>
      {/* the solid concrete chute, gates to toe */}
      <mesh position={[(dnX(14.6) + dnX(1.4)) / 2 + 0.25, (14.6 + 1.4) / 2, mid]} rotation-z={a} material={flat("#cfc8b8")} renderOrder={3}><boxGeometry args={[0.4, len + 0.8, w]} /></mesh>
      {gates.map((z) => (
        <group key={z}>
          <mesh position={[(dnX(14.6) + dnX(1.4)) / 2 + 0.55, (14.6 + 1.4) / 2 + 0.2, z]} rotation-z={a} material={flat("#e9f4f6")} renderOrder={3}><boxGeometry args={[0.05, len, 0.8]} /></mesh>
          {/* radial gate */}
          <mesh position={[0.45, 15.25, z]} rotation-x={Math.PI / 2} material={std("#b8442a", 0.55, 0.3)} castShadow><cylinderGeometry args={[0.8, 0.8, 1.7, 20, 1, false, 0.15, 2.2]} /></mesh>
          {[0, 1, 2].map((k) => <mesh key={k} position={[1.2 - Math.abs(k - 1) * 0.15, 14.75 + k * 0.5, z]} material={std("#6d2618", 0.6, 0.3)}><boxGeometry args={[0.1, 0.09, 1.72]} /></mesh>)}
        </group>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} position={[0, 0, z0 - 0.35 - i * ((w - 0.7) / 4)]}>
          <mesh position={[0.75, 15.6, 0]} material={std("#d8d2c4", 0.85)} castShadow receiveShadow><boxGeometry args={[2.4, 3.2, 0.55]} /></mesh>
          <mesh position={[0.3, 17.95, 0]} material={std("#d8d2c4", 0.85)} castShadow><boxGeometry args={[0.8, 1.2, 0.5]} /></mesh>
        </group>
      ))}
      <mesh position={[0.2, 18.65, mid]} material={std("#c9c2b2", 0.8)} castShadow><boxGeometry args={[1.0, 0.25, w]} /></mesh>
      {/* training walls */}
      {[z0, z1].map((z) => (
        <mesh key={z} position={[(dnX(14.2) + dnX(1.6)) / 2 + 0.55, (14.2 + 1.6) / 2 + 0.3, z]} rotation-z={a} material={std("#a49c8c", 0.85)} castShadow receiveShadow><boxGeometry args={[1.0, len + 0.8, 0.4]} /></mesh>
      ))}
      {/* flip bucket and the boil below it */}
      <mesh position={[dnX(1.6) + 0.4, 1.2, mid]} material={std("#bdb6a7", 0.85)} castShadow receiveShadow><boxGeometry args={[1.8, 2.2, w + 0.4]} /></mesh>
      {Array.from({ length: 160 }, (_, i) => (
        <mesh key={i} position={[dnX(1.6) + 0.9 + random(`bx${i}`) ** 1.6 * 3.5, 0.2 + random(`by${i}`) ** 2 * 2.4, z1 + random(`bz${i}`) * w]} material={mat("foam", () => new THREE.MeshStandardMaterial({ color: "#f4fbfc", transparent: true, opacity: 0.55, roughness: 1, depthWrite: false }))}>
          <sphereGeometry args={[0.1 + random(`br${i}`) * 0.28, 8, 6]} />
        </mesh>
      ))}
    </group>
  );
};

/** road on the crest with parapets, lamp posts and people */
const Crest: React.FC = () => (
  <group>
    <mesh position={[0, CREST + 0.06, -23]} material={std("#55524d", 0.9)} receiveShadow><boxGeometry args={[0.9, 0.12, 46]} /></mesh>
    {[-0.45, 0.45].map((x) => <mesh key={x} position={[x, CREST + 0.33, -23]} material={std("#e8e2d2", 0.8)} castShadow><boxGeometry args={[0.1, 0.42, 46]} /></mesh>)}
    {Array.from({ length: 14 }, (_, i) => -1 - i * 3.3).map((z) => (
      <group key={z} position={[0.5, CREST, z]}>
        <mesh position={[0, 0.9, 0]} material={std("#2d333a", 0.5, 0.5)}><cylinderGeometry args={[0.04, 0.05, 1.6, 6]} /></mesh>
        <mesh position={[0, 1.72, 0]} material={std("#ffffff", 0.5)}><sphereGeometry args={[0.11, 8, 6]} /></mesh>
      </group>
    ))}
  </group>
);

const Powerhouse: React.FC<{ z0: number; z1: number }> = ({ z0, z1 }) => {
  const d = z0 - z1, mid = (z0 + z1) / 2, x = dnX(1.4) + 1.4;
  return (
    <group position={[x, 0, mid]}>
      <mesh position={[0, 1.5, 0]} material={std("#e6d3ae", 0.8)} castShadow receiveShadow><boxGeometry args={[3, 3, d]} /></mesh>
      <mesh position={[0, 3.12, 0]} material={std("#a5492f", 0.7)} castShadow><boxGeometry args={[3.25, 0.25, d + 0.25]} /></mesh>
      {Array.from({ length: Math.floor(d / 1.2) }, (_, i) => d / 2 - 0.8 - i * 1.2).map((z) => <mesh key={z} position={[1.52, 1.7, z]} material={std("#27404f", 0.25, 0.4)}><boxGeometry args={[0.04, 1.3, 0.55]} /></mesh>)}
      {[-0.7, 0.7].map((dx) => <mesh key={dx} position={[dx, 1.7, d / 2 + 0.02]} material={std("#27404f", 0.25, 0.4)}><boxGeometry args={[0.55, 1.3, 0.04]} /></mesh>)}
    </group>
  );
};

/** the gorge's walls: steep banded rock with ledges and a little scrub */
const Gorge: React.FC = () => {
  const { geo, trees } = useMemo(() => {
    const nx = 240, ny = 120, P: number[] = [], C: number[] = [], I: number[] = [];
    const cols = ["#8d6c4d", "#7a5c43", "#967857", "#71573f"].map((c) => new THREE.Color(c)), scrub = new THREE.Color("#5d6b34");
    const ridge = (x: number) => 40 + Math.sin(x * 0.11 + 1) * 6 + Math.sin(x * 0.29) * 3;
    const veg = (x: number, y: number) => Math.sin(x * 0.33 + y * 0.21) + Math.sin(x * 0.13 - y * 0.47 + 2) + Math.sin(x * 0.9 + y * 0.6) * 0.5;
    const trees: { p: V3; s: number }[] = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = -55 + (100 * i) / nx, y = FOOT - 1 + (ridge(x) - FOOT) * (j / ny);
      const ledge = ((y * 0.34 + Math.sin(x * 0.2)) % 1 + 1) % 1;
      const rz = (wz: number) => (x > -5 && x < 19 ? Math.min(wz, zEnd(y) - 0.6) : wz);
      P.push(x, y, rz(Math.min(-2, wallZ(x, y) + ledge * 1.1 + Math.abs(Math.sin(x * 0.55 + Math.sin(y * 0.13))) * 4.2 + Math.abs(Math.sin(x * 1.45 + y * 0.17)) * 1.5 - 2.6 + (random(`t${i}-${j}`) - 0.5) * 1.1)));
      const c = cols[Math.floor(Math.abs(y * 0.5 + Math.sin(x * 0.17) * 1.5 + Math.sin(x * 0.7) * 0.4)) % 4]!.clone().lerp(scrub, Math.min(0.8, Math.max(0, veg(x, y) - 1)));
      if (y < WATER + 1.4 && x < 0) c.multiplyScalar(1.25);
      C.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i; I.push(p, p + 1, p + nx + 1, p + 1, p + nx + 2, p + nx + 1); }
    for (let k = 0; k < 2400; k++) {
      const x = -50 + random(`tx${k}`) * 90, y = 2 + random(`ty${k}`) * 36;
      if (veg(x, y) > 1.3 && !(y < WATER + 2 && x < 0)) trees.push({ p: [x, y, x > -5 && x < 19 ? zEnd(y) - 1 : Math.min(-2, wallZ(x, y) + 0.9)], s: 0.2 + random(`ts${k}`) * 0.3 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals();
    return { geo, trees };
  }, []);
  const leaf = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  return (
    <group>
      <mesh geometry={geo} receiveShadow castShadow material={mat("gorge2", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: THREE.DoubleSide }))} />
      {trees.map((t, i) => <mesh key={i} geometry={leaf} position={t.p} scale={[t.s * 1.3, t.s, t.s]} material={std("#47562a", 1)} />)}
    </group>
  );
};

/** the cut through the world at z = 0: rock under and beside the dam, the water seen from its side */
const CutGround: React.FC = () => {
  const rock = useMemo(() => new THREE.ShapeGeometry(poly([
    [-80, -2], [upX(-2), -2], [upX(FOOT), FOOT], [dnX(FOOT), FOOT], [dnX(-1.4), -1.4], [80, -1.4], [80, -22], [-80, -22],
  ])), []);
  const water = (key: string, top: string, bottom: string) => mat(key, () => new THREE.MeshBasicMaterial({
    map: canvasTex(key, 16, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(0, 0, 16, 3); }),
    toneMapped: false,
  }));
  const quad = (pts: [number, number][], y0: number, y1: number) => {
    const g = new THREE.ShapeGeometry(poly(pts)), p = g.attributes.position!, uv = g.attributes.uv!;
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5, (p.getY(i) - y0) / (y1 - y0));
    return g;
  };
  const res = useMemo(() => quad([[-80, -2], [upX(-2), -2], [upX(8), 8], [-0.45, WATER], [-80, WATER]], -2, WATER), []);
  const riv = useMemo(() => quad([[dnX(-1.4), -1.4], [80, -1.4], [80, 0.3], [dnX(0.3), 0.3]], -1.4, 0.3), []);
  return (
    <group>
      <mesh geometry={rock} material={rockMaterial({ tint: "#8d7a64", scale: 4.5, cracks: 0.9, dust: 0, seed: 3 })} receiveShadow />
      <mesh geometry={res} position-z={-0.03} material={water("bkRes", "#3fa3b8", "#0e3d58")} />
      <mesh geometry={riv} position-z={-0.03} material={water("bkRiv", "#6cc0c4", "#2b7b8c")} />
    </group>
  );
};

export const Bhakra: React.FC = () => (
  <group>
    <Gorge />
    <CutGround />
    <RiverSurface size={[80, 60]} at={[-40.4, WATER, -30]} t={3} flow={[0.6, 0.1]} wave={0.12} scale={5} deep="#14566a" shallow="#3d98a6" foam={0.03} />
    <RiverSurface size={[68, 56]} at={[dnX(0.3) + 34, 0.3, -28]} t={5} flow={[2.4, 0]} wave={0.18} scale={3} deep="#1d6a70" shallow="#63b0a8" foam={0.3} />
    <DamBody />
    {LEVELS.map((y) => <Gallery key={y} y={y} />)}
    <Stairs />
    <Crest />
    <Spillway />
    <Powerhouse z0={-2.2} z1={-9.4} />
    <Powerhouse z0={-21.6} z1={-30} />
  </group>
);

/** inside one gallery, in metres: an arched concrete tunnel, its drain, pipes, lamps and two inspectors */
export const Tunnel: React.FC = () => {
  const shell = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.2, 0); s.lineTo(1.2, 0); s.lineTo(1.2, 1.7); s.absarc(0, 1.7, 1.2, 0, Math.PI, false); s.lineTo(-1.2, 0);
    return new THREE.ExtrudeGeometry(s, { depth: 40, bevelEnabled: false, curveSegments: 24 });
  }, []);
  const wall = mat("tunWall", () => new THREE.MeshStandardMaterial({ map: concreteTex("bkTun", "#c4bba8", "rgba(60,52,40,.5)", 60, [0.45, 0.45]), roughness: 0.9, side: THREE.BackSide }));
  return (
    <group>
      <mesh geometry={shell} position-z={-36} material={[mat("tunCap", () => new THREE.MeshBasicMaterial({ visible: false })), wall]} />
      {Array.from({ length: 11 }, (_, i) => 1 - i * 3.2).map((z, i) => (
        <group key={i}>
          <mesh position={[0, 1.7, z]} material={std("#8b8272", 0.9)}><torusGeometry args={[1.17, 0.05, 8, 40, Math.PI]} /></mesh>
          {[-1.17, 1.17].map((x) => <mesh key={x} position={[x, 0.85, z]} material={std("#8b8272", 0.9)}><boxGeometry args={[0.08, 1.7, 0.1]} /></mesh>)}
          <mesh position={[0, 2.8, z - 1.4]} material={mat("tunLamp", () => new THREE.MeshBasicMaterial({ color: "#fff3c4", toneMapped: false }))}><boxGeometry args={[0.24, 0.09, 0.5]} /></mesh>
          {i < 5 ? <pointLight position={[0, 2.5, z - 1.4]} intensity={4.5} distance={9} color="#ffd693" /> : null}
        </group>
      ))}
      <mesh position={[0.78, 0.012, -17]} rotation-x={-Math.PI / 2} material={mat("drain", () => new THREE.MeshStandardMaterial({ color: "#1f5f66", roughness: 0.08, metalness: 0.5 }))}><planeGeometry args={[0.42, 40]} /></mesh>
      {[0.53, 1.03].map((x) => <mesh key={x} position={[x, 0.05, -17]} material={std("#6f675a", 0.9)}><boxGeometry args={[0.08, 0.1, 40]} /></mesh>)}
      {[[0.95, "#3d7f9e", 0.085], [1.25, "#c9572f", 0.06]].map(([y, c, r]) => (
        <mesh key={String(c)} position={[-1.05, y as number, -17]} rotation-x={Math.PI / 2} material={std(c as string, 0.4, 0.4)}><cylinderGeometry args={[r as number, r as number, 40, 12]} /></mesh>
      ))}
      <Human at={[-0.25, 0, -0.5]} yaw={Math.PI * 0.62} shirt="#2c4a63" cap="#f4c430" vest stride={0.55} arm={1.1} />
      <Human at={[0.2, 0, -3.3]} yaw={Math.PI / 2} shirt="#3b3f45" cap="#f2f2ee" vest stride={0.6} />
    </group>
  );
};
