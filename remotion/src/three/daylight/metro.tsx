// A metro tunnel under a river (first made for v-20261221-71, the Kolkata Metro under the Hooghly): the river cut
// open like a diorama (brown water, the bed, silt and clay layers, the banks with the city), a tunnel of concrete
// rings cut in half along its length deep under the bed, a lit metro train, weight beads sinking from the river onto
// the tunnel, a crack that lets water jet in and flood the tunnel (the what-if); the earth pressure balance boring
// machine cut open (spinning cutting wheel, the mud chamber pushing back on the face, clods, a screw conveyor);
// the inside of the machine's tail with full rings, the erector placing six curved segments (five and a small key);
// a segment joint as an exploded drawing: two segment edges, a black ribbed compression gasket that squashes when
// they clamp, bolts, and a pale water-swelling strip that grows when water beads reach it.
// Units: metres. River surface y = 0, the tunnel runs along x, the section plane is z = 0 (cut pieces keep z <= 0,
// facing the camera at +z). Pure functions of their props; figures come in as props.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { concreteMap, dirtMap, paintedIron } from "./materials";
import { Tree } from "./models";
import type { V3 } from "./stage";
import { BevelGeometry } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
const FONT = "Poppins, 'Noto Sans Devanagari', Arial, sans-serif";

/** proportions: the tunnel's crown 13 m under the bed (real), the river not to scale */
export const MT = {
  bed: -9, // the riverbed's top
  silt: -16, // silt above, clay below
  clay: -40, // the sandy layer below the clay
  low: -70,
  axis: -25.05, // the tunnel's axis (crown at axis + Ro = bed - 13)
  Ri: 2.78, // inner radius (5.55 m inside)
  Ro: 3.05, // outer radius
  ringW: 1.5, // one ring's width along x
  floor: -25.05 - 1.95, // the track bed's top
  bank: 130, // the river's edges at x = ±bank
  ground: 3, // the banks' height
  span: 420, // the tunnel's drawn half-length
};
/** a hazy Kolkata morning, the sun low from the front-left */
export const MT_SUN: V3 = [-30, 22, 40];

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  texCache.set(key, t);
  return t;
}
const matCache = new Map<string, THREE.MeshStandardMaterial>();
function flat(col: string, rough = 0.8, metal = 0): THREE.MeshStandardMaterial {
  const k = `${col}|${rough}|${metal}`;
  let m = matCache.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal }); matCache.set(k, m); }
  return m;
}
const glowCache = new Map<string, THREE.MeshBasicMaterial>();
function glow(col: string): THREE.MeshBasicMaterial {
  let m = glowCache.get(col);
  if (!m) { m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }); glowCache.set(col, m); }
  return m;
}

/** a soil texture: base colour with pebbles, darker lenses and bedding lines (one tile is about 4 m) */
function soilTex(key: string, base: string, dots: string[], lines: string, rep: [number, number]) {
  return canvasTex(key, 512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) {
      g.globalAlpha = 0.18 + random(`${key}e${i}`) * 0.2;
      g.fillStyle = dots[i % dots.length]!;
      g.beginPath(); g.ellipse(random(`${key}ex${i}`) * 512, random(`${key}ey${i}`) * 512, 30 + random(`${key}ew${i}`) * 70, 8 + random(`${key}eh${i}`) * 16, 0, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 520; i++) {
      g.globalAlpha = 0.5 + random(`${key}a${i}`) * 0.45;
      g.fillStyle = dots[Math.floor(random(`${key}c${i}`) * dots.length)]!;
      const s = 4 + random(`${key}s${i}`) * 18;
      g.beginPath(); g.ellipse(random(`${key}x${i}`) * 512, random(`${key}y${i}`) * 512, s, s * 0.65, random(`${key}r${i}`) * 3, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 0.45; g.strokeStyle = lines; g.lineWidth = 4;
    for (let j = 0; j < 7; j++) {
      g.beginPath();
      const y0 = j * 73 + random(`${key}l${j}`) * 20;
      for (let x = 0; x <= 512; x += 16) g.lineTo(x, y0 + Math.sin(x * 0.02 + j) * 6);
      g.stroke();
    }
    g.globalAlpha = 1;
  }, rep);
}

// ---- the river diorama ------------------------------------------------------------------------------------------

/** a front face (z = 0) between y0 and y1 over |x| < W, with the tunnel band cut out from x = -span to `to` */
function bandFace(y0: number, y1: number, W: number, hole: { y0: number; y1: number; to: number } | null): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-W, y0); s.lineTo(W, y0); s.lineTo(W, y1); s.lineTo(-W, y1); s.closePath();
  if (hole) {
    const h = new THREE.Path();
    h.moveTo(-MT.span, hole.y0); h.lineTo(hole.to, hole.y0); h.lineTo(hole.to, hole.y1); h.lineTo(-MT.span, hole.y1); h.closePath();
    s.holes.push(h);
  }
  return new THREE.ShapeGeometry(s);
}

/** the Hooghly cut open at z = 0: water, bed, silt, clay with the tunnel's band cut out up to `tunnelTo`, the banks
 * and the city; `flow` moves the water, `dark` darkens the water (weight), `cityOn` draws the far banks */
export const RiverCut: React.FC<{ f: number; tunnelTo?: number; flow?: number; dark?: number; cityOn?: boolean }> = ({ f, tunnelTo = MT.span, flow = 0.05, dark = 0, cityOn = true }) => {
  const W = 900;
  const siltM = useMemo(() => { const t = soilTex("mt-silt", "#6f6452", ["#5e4d33", "#c2ab80", "#7c6a4c", "#4a3b27"], "#4a3b27", [1 / 4, 1 / 4]); return new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); }, []);
  const clayM = useMemo(() => { const t = soilTex("mt-clay", "#8a5a3f", ["#4e4034", "#a08c7a", "#6b5a49", "#3d3229"], "#3d3229", [1 / 4, 1 / 4]); return new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); }, []);
  const sandM = useMemo(() => { const t = soilTex("mt-sand", "#b49a6c", ["#7d6644", "#dcc69a", "#a38b5f", "#5f4c33"], "#5f4c33", [1 / 4, 1 / 4]); return new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); }, []);
  const bedTop = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([80, 30]), color: "#9c8a66", roughness: 1 }), []);
  const waterFront = useMemo(() => {
    const t = canvasTex("mt-murk", 512, 512, (g) => {
      g.fillStyle = "#566b60"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 260; i++) {
        g.globalAlpha = 0.25 + random(`wm${i}`) * 0.35;
        g.fillStyle = random(`wc${i}`) > 0.5 ? "#7f9483" : "#3c4c44";
        g.fillRect(random(`wx${i}`) * 512, random(`wy${i}`) * 512, 30 + random(`wl${i}`) * 90, 3 + random(`wh${i}`) * 5);
      }
      for (let i = 0; i < 90; i++) { g.globalAlpha = 0.7; g.fillStyle = "#b8c2a6"; g.beginPath(); g.arc(random(`wp${i}`) * 512, random(`wq${i}`) * 512, 2 + random(`wr${i}`) * 4, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
    }, [1 / 6, 1 / 6]);
    return new THREE.MeshStandardMaterial({ map: t, color: "#ffffff", roughness: 0.3, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
  }, []);
  const surf = useMemo(() => {
    const t = canvasTex("mt-surf", 1024, 1024, (g) => {
      g.fillStyle = "#857b5a"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 3000; i++) {
        g.globalAlpha = 0.1 + random(`ms${i}`) * 0.25;
        g.fillStyle = random(`mc${i}`) > 0.6 ? "#cfc6a2" : random(`md${i}`) > 0.5 ? "#5f5a42" : "#9ea287";
        g.fillRect(random(`mx${i}`) * 1024, random(`my${i}`) * 1024, 8 + random(`ml${i}`) * 40, 2);
      }
      g.globalAlpha = 1;
    }, [12, 12]);
    return new THREE.MeshStandardMaterial({ map: t, color: "#a9bba6", roughness: 0.18, metalness: 0.25 });
  }, []);
  const land = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([20, 20]), color: "#9a9070", roughness: 1 }), []);
  const bank = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([10, 1], "#9b927d"), roughness: 1 }), []);
  waterFront.color.set(new THREE.Color("#ffffff").lerp(new THREE.Color("#8a7a62"), clamp01(dark)));
  waterFront.map!.offset.set((f * flow) / 60, 0);
  surf.map!.offset.set((f * flow) / 140, Math.sin(f * 0.01) * 0.004);
  const hole = { y0: MT.axis - MT.Ro, y1: MT.axis + MT.Ro, to: tunnelTo };
  const silt = useMemo(() => bandFace(MT.silt, MT.bed, W, null), []);
  const clay = useMemo(() => bandFace(MT.clay, MT.silt, W, hole), [tunnelTo]);
  const sand = useMemo(() => bandFace(MT.low, MT.clay, W, null), []);
  const water = useMemo(() => bandFace(MT.bed, 0, MT.bank, null), []);
  return (
    <group>
      <mesh geometry={silt} material={siltM} receiveShadow />
      <mesh geometry={clay} material={clayM} receiveShadow />
      <mesh geometry={sand} material={sandM} receiveShadow />
      {/* thin dark lines where the layers meet */}
      {[MT.silt, MT.clay].map((y) => <mesh key={y} position={[0, y, 0.01]}><planeGeometry args={[2 * W, 0.25]} /><meshBasicMaterial color="#2e261c" transparent opacity={0.4} /></mesh>)}
      {/* the bed's top running back, and the soil behind it so a low camera never sees sky */}
      <mesh rotation-x={-Math.PI / 2} position={[0, MT.bed, -300]} material={bedTop} receiveShadow><planeGeometry args={[2 * MT.bank, 600]} /></mesh>
      <mesh position={[0, (MT.bed + MT.low) / 2, -600]} material={clayM}><planeGeometry args={[2 * W, MT.bed - MT.low]} /></mesh>
      <mesh geometry={water} position={[0, 0, 0.02]} material={waterFront} />
      {/* the surface seen edge-on at the cut: a bright rippling line with foam, so it reads as water */}
      <mesh position={[0, -0.25, 0.03]}><planeGeometry args={[2 * MT.bank, 0.5]} /><meshBasicMaterial color="#cfe0e4" transparent opacity={0.8} toneMapped={false} /></mesh>
      {Array.from({ length: 60 }, (_, i) => <mesh key={`fm${i}`} position={[-MT.bank + (i + 0.5) * (2 * MT.bank / 60) + Math.sin(f * 0.05 + i) * 0.8, -0.15 + 0.12 * Math.sin(f * 0.12 + i * 1.7), 0.05]} material={glow("#f4f8f6")}><circleGeometry args={[0.35 + 0.2 * Math.abs(Math.sin(i * 2.3)), 10]} /></mesh>)}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -300]} material={surf} receiveShadow><planeGeometry args={[2 * MT.bank, 600]} /></mesh>
      {/* the banks: land, a stepped embankment, the land's own cut face */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (MT.bank + 400), MT.ground / 2 + (MT.bed - 0.5) / 2, -300]} receiveShadow material={land}><BevelGeometry args={[800, MT.ground - MT.bed + 0.5, 600]} /></mesh>
          <mesh position={[s * (MT.bank + 400), (MT.ground + MT.bed) / 2, 0.015]} material={siltM}><planeGeometry args={[800, MT.ground - MT.bed]} /></mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[s * (MT.bank + 1.5 + i * 2), MT.bed + (i + 1) * ((MT.ground - MT.bed) / 4) - 1.2, -300]} receiveShadow material={bank}><BevelGeometry args={[2, 2.4, 600]} /></mesh>
          ))}
        </group>
      ))}
      {cityOn && <City />}
    </group>
  );
};

/** the two banks' buildings behind the cut (Howrah west at -x, Kolkata east at +x), seeded */
const City: React.FC = () => {
  const cols = ["#d8c9a8", "#c98f6a", "#e4dccb", "#b9a58a", "#d6b37c", "#a9b1a6", "#cf7d5e", "#efe6d2"];
  const mats = useMemo(() => cols.map((c) => new THREE.MeshStandardMaterial({ map: concreteMap([1, 2], c), roughness: 0.9 })), []);
  return (
    <group>
      {[-1, 1].map((s) => Array.from({ length: 40 }, (_, i) => {
        const w = 8 + random(`cw${s}${i}`) * 12, d = 8 + random(`cd${s}${i}`) * 12, h = 6 + random(`ch${s}${i}`) * 26;
        const x = s * (MT.bank + 20 + random(`cx${s}${i}`) * 200), z = -30 - random(`cz${s}${i}`) * 260;
        return <mesh key={`${s}${i}`} position={[x, MT.ground + h / 2, z]} castShadow receiveShadow material={mats[i % mats.length]!}><BevelGeometry args={[w, h, d]} /></mesh>;
      }))}
      {Array.from({ length: 18 }, (_, i) => {
        const s = i % 2 ? 1 : -1;
        return <Tree key={i} at={[s * (MT.bank + 8 + random(`tx${i}`) * 14), MT.ground, -14 - i * 14]} s={2.4} seed={`mt${i}`} />;
      })}
    </group>
  );
};

/** a river ferry crossing on the surface (along x), rocking */
export const RiverBoat: React.FC<{ x: number; z: number; f: number; dir?: number }> = ({ x, z, f, dir = 1 }) => {
  const ppl = ["#d94f3b", "#e8c43a", "#3a6fb0", "#f2f2ee", "#6aa84f"];
  return (
    <group position={[x, 0.15 + Math.sin(f * 0.12) * 0.12, z]} rotation={[Math.sin(f * 0.09) * 0.02, dir > 0 ? 0 : Math.PI, Math.sin(f * 0.11) * 0.025]}>
      <mesh position={[0, 0.2, 0]} castShadow material={flat("#2e5d73", 0.7)}><BevelGeometry args={[16, 2.2, 5]} /></mesh>
      <mesh position={[0, -0.75, 0]} material={flat("#7a2a20", 0.8)}><BevelGeometry args={[16.05, 0.35, 5.05]} /></mesh>
      <mesh position={[0, 1.0, 0]} material={flat("#f2efe4", 0.6)}><BevelGeometry args={[16.05, 0.18, 5.05]} /></mesh>
      <mesh position={[8.3, 0.2, 0]} rotation-y={Math.PI / 4} castShadow material={flat("#2e5d73", 0.7)}><BevelGeometry args={[3.4, 2.2, 3.4]} /></mesh>
      <mesh position={[0, 1.2, 0]} material={flat("#e9e2cf")}><BevelGeometry args={[15.6, 0.12, 4.8]} /></mesh>
      <mesh position={[-1, 3.3, 0]} castShadow material={flat("#c7432f")}><BevelGeometry args={[11, 0.25, 5.2]} /></mesh>
      {[-5.5, -1, 3.5].map((px) => [-2.1, 2.1].map((pz) => <mesh key={`${px}${pz}`} position={[px, 2.25, pz]} material={flat("#e9e2cf")}><BevelGeometry args={[0.15, 2, 0.15]} /></mesh>))}
      {Array.from({ length: 18 }, (_, i) => (
        <group key={i} position={[-5.5 + Math.floor(i / 3) * 2 + random(`bp${i}`) * 0.6, 1.25, -1.6 + (i % 3) * 1.6]}>
          <mesh position={[0, 0.5, 0]} material={flat(ppl[i % ppl.length]!)}><capsuleGeometry args={[0.22, 0.6, 4, 8]} /></mesh>
          <mesh position={[0, 1.15, 0]} material={flat("#5a3a28")}><sphereGeometry args={[0.18, 10, 8]} /></mesh>
        </group>
      ))}
      {/* a wake of foam behind it */}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={`w${i}`} position={[-9 - i * 2.2, -0.05, Math.sin(i * 1.3 + f * 0.1) * 0.6]} rotation-x={-Math.PI / 2} material={glow("#efe9d6")} scale={[1.2 + i * 0.25, 0.5 + i * 0.12, 1]}><circleGeometry args={[0.6, 12]} /></mesh>
      ))}
    </group>
  );
};

/** brown weight beads sinking in columns from the river through the bed onto the tunnel's crown (`k` how many show) */
export const WeightBeads: React.FC<{ f: number; k: number; xs?: number[] }> = ({ f, k, xs = [-24, -12, 0, 12, 24] }) => {
  if (k < 0.01) return null;
  const top = -0.6, bot = MT.axis + MT.Ro + 0.3;
  const n = 7;
  return (
    <group>
      {xs.map((x, j) => Array.from({ length: n }, (_, i) => {
        const u = ((f * 0.012 + i / n + random(`wb${j}`) * 0.3) % 1);
        const y = top + (bot - top) * u;
        const a = sm(k) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 8 + 0.4);
        const s = 0.45 + 0.35 * u;
        return a > 0.02 ? <mesh key={`${j}-${i}`} position={[x, y, 0.5]} scale={s * a} material={glow(u > 0.6 ? "#8c3b22" : "#5b4528")}><sphereGeometry args={[1, 14, 10]} /></mesh> : null;
      }))}
    </group>
  );
};

// ---- the tunnel ---------------------------------------------------------------------------------------------------

/** the lining's inner face: concrete with ring joints across and staggered segment joints along */
function liningTex() {
  return canvasTex("mt-lining", 512, 512, (g) => {
    g.fillStyle = "#c4c0b6"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1800; i++) {
      g.globalAlpha = 0.25 + random(`li${i}`) * 0.35;
      g.fillStyle = random(`lc${i}`) > 0.5 ? "#a39e93" : "#dad6cc";
      g.fillRect(random(`lx${i}`) * 512, random(`ly${i}`) * 512, 3, 3);
    }
    g.globalAlpha = 1; g.fillStyle = "#4b4842";
    // two rings per tile along v (the cylinder's length): joints at v = 0 and 256
    g.fillRect(0, 0, 512, 5); g.fillRect(0, 256, 512, 5);
    // segment joints along u, staggered between the two rings
    for (const u of [0.17, 0.5, 0.83]) g.fillRect(u * 512, 0, 4, 256);
    for (const u of [0.33, 0.67]) g.fillRect(u * 512, 256, 4, 256);
  });
}

/** the tunnel cut in half (z <= 0) from x = from to x = to: the lining, the cut faces, the track bed, rails, lights;
 * `crackX`/`crack` opens a red crack in the crown; `flood` fills it with water from the crack outward */
export const TunnelHalf: React.FC<{ from?: number; to?: number; crackX?: number; crack?: number; flood?: number; spread?: number; lights?: number; crackScale?: number; f?: number; floodFront?: number }> = ({
  from = -MT.span, to = MT.span, crackX = 0, crack = 0, flood = 0, spread = 40, lights = 1, crackScale = 1, f, floodFront = 0,
}) => {
  const len = to - from;
  const cx = (from + to) / 2;
  const lining = useMemo(() => {
    const t = liningTex().clone(); t.needsUpdate = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, len / (2 * MT.ringW));
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide });
  }, [len]);
  const cutFace = flat("#d8d2c4", 0.9);
  const rail = flat("#8d9196", 0.35, 0.7);
  const slab = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([40, 1], "#8f8a80"), roughness: 1 }), []);
  const waterIn = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6b5f40", roughness: 0.2, transparent: true, opacity: 0.85 }), []);
  const fy = MT.floor;
  const lvl = fy + (MT.Ri * 2 - (fy - (MT.axis - MT.Ri)) - 0.2) * clamp01(flood);
  const lampX: number[] = [];
  for (let x = Math.ceil(from / 8) * 8; x < to; x += 8) lampX.push(x);
  const la = (Math.PI * 3) / 4;
  return (
    <group>
      <mesh position={[cx, MT.axis, 0]} rotation-z={Math.PI / 2} material={lining} receiveShadow>
        <cylinderGeometry args={[MT.Ri, MT.Ri, len, 72, 1, true, Math.PI / 2, Math.PI]} />
      </mesh>
      {/* the cut faces of the lining at z = 0, top and bottom */}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[cx, MT.axis + s * (MT.Ri + MT.Ro) / 2, 0.01]} material={cutFace}><planeGeometry args={[len, MT.Ro - MT.Ri]} /></mesh>
          <mesh position={[cx, MT.axis + s * MT.Ro, 0.02]}><planeGeometry args={[len, 0.08]} /><meshBasicMaterial color="#b8402c" /></mesh>
        </group>
      ))}
      {/* the track bed, the walkway and two rails */}
      <mesh position={[cx, fy - 0.3, -0.6]} material={slab} receiveShadow><BevelGeometry args={[len, 0.6, 3.2]} /></mesh>
      {[-0.75, 0.75].map((z) => <mesh key={z} position={[cx, fy + 0.08, z]} material={rail}><BevelGeometry args={[len, 0.16, 0.08]} /></mesh>)}
      {lights > 0 && lampX.map((x) => (
        <mesh key={x} position={[x, MT.axis + Math.sin(la) * (MT.Ri - 0.06), Math.cos(la) * (MT.Ri - 0.06)]} material={glow("#fff1cf")}><BevelGeometry args={[1.2, 0.12, 0.12]} /></mesh>
      ))}
      {crack > 0.01 && (
        <group position={[crackX, MT.axis + MT.Ri - 0.04, -0.6]} scale={crackScale}>
          {crackScale > 1 && <mesh position={[0, -0.02, 0]} rotation-x={Math.PI / 2} material={glow("#7a1408")} scale={[1.3 * crack, 0.45, 1]}><circleGeometry args={[1, 20]} /></mesh>}
          {Array.from({ length: 7 }, (_, i) => {
            const u = i / 6;
            if (u > crack) return null;
            return <mesh key={i} position={[(u - 0.5) * 2.2, 0, Math.sin(i * 2.3) * 0.25]} rotation-y={Math.sin(i * 1.7) * 0.8} material={glow("#ff3b1f")}><BevelGeometry args={[0.42, 0.05, 0.07]} /></mesh>;
          })}
        </group>
      )}
      {flood > 0.005 && (() => {
        // the water inside: a stack of slices whose width follows the lining's circle
        const slices = 8;
        const h = lvl - fy;
        const sx = spread * (0.25 + 0.75 * sm(flood));
        return Array.from({ length: slices }, (_, i) => {
          const y0 = fy + (h * i) / slices, y1 = fy + (h * (i + 1)) / slices;
          const ym = (y0 + y1) / 2 - MT.axis;
          const hw = Math.sqrt(Math.max(0.1, MT.Ri * MT.Ri - ym * ym)) - 0.05;
          return <mesh key={i} position={[crackX, (y0 + y1) / 2, -hw / 2]} material={waterIn}><boxGeometry args={[sx * 2, y1 - y0, hw]} /></mesh>;
        });
      })()}
      {/* floodFront: the water also stands in front of the cut (z 0..floodFront) so it reads round a train */}
      {flood > 0.005 && floodFront > 0 && (() => {
        const sx = spread * (0.25 + 0.75 * sm(flood));
        return <mesh position={[crackX, (fy + lvl) / 2, floodFront / 2]} material={waterIn}><boxGeometry args={[sx * 2, lvl - fy, floodFront]} /></mesh>;
      })()}
      {/* with f: the flood's top churns, foam rings riding it */}
      {flood > 0.005 && f !== undefined && (() => {
        const ym = lvl - MT.axis;
        const hw = Math.sqrt(Math.max(0.1, MT.Ri * MT.Ri - ym * ym)) - 0.05;
        const sx = spread * (0.25 + 0.75 * sm(flood));
        return Array.from({ length: 18 }, (_, i) => {
          const u = (i + 0.5) / 18;
          const x = crackX + (u - 0.5) * 2 * sx * 0.95;
          const bob = Math.sin(f * 0.22 + i * 1.9) * 0.08;
          return <mesh key={`r${i}`} position={[x, lvl + 0.02 + bob, -hw * (0.25 + 0.5 * random(`fr${i}`))]} rotation-x={-Math.PI / 2} scale={[0.8 + 0.6 * random(`fs${i}`), 0.35, 1]} material={glow("#cdbf92")}><ringGeometry args={[0.5, 0.75, 16]} /></mesh>;
        });
      })()}
    </group>
  );
};

/** water jetting down from a crack in the crown at x (`k` its strength) */
export const Jet: React.FC<{ x: number; f: number; k: number; floorY?: number }> = ({ x, f, k, floorY = MT.floor }) => {
  if (k < 0.01) return null;
  const top = MT.axis + MT.Ri - 0.1;
  return (
    <group>
      <mesh position={[x, (top + floorY) / 2, -0.6]} material={new THREE.MeshStandardMaterial({ color: "#8a7a52", transparent: true, opacity: 0.75 * k, roughness: 0.2 })}>
        <cylinderGeometry args={[0.12 + 0.25 * k, 0.35 + 0.5 * k, top - floorY, 14, 1, true]} />
      </mesh>
      {Array.from({ length: 22 }, (_, i) => {
        const u = ((f * 0.06 + i / 22) % 1);
        return <mesh key={i} position={[x + (random(`jx${i}`) - 0.5) * 0.9 * k, top - (top - floorY) * u, -0.6 + (random(`jz${i}`) - 0.5) * 0.8]} scale={0.1 + 0.12 * k} material={glow("#d9cfa8")}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
      {/* the splash on the floor */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2, u = ((f * 0.08 + i * 0.13) % 1);
        return <mesh key={`s${i}`} position={[x + Math.cos(a) * u * 1.6 * k, floorY + 0.2 + Math.sin(u * Math.PI) * 0.6, -0.6 + Math.sin(a) * u * 0.8]} scale={0.09 + 0.08 * k} material={glow("#e8e0bf")}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

// ---- the metro train ---------------------------------------------------------------------------------------------

/** a front-display or wall-board face: a small label over a big figure, both from props */
function boardTex(label: string, text: string, dark: boolean) {
  return canvasTex(`mt-board-${label}-${text}-${dark}`, 1024, 512, (g) => {
    g.fillStyle = dark ? "#121417" : "#f4f1e6"; g.fillRect(0, 0, 1024, 512);
    if (!dark) { g.fillStyle = "#1f4e8c"; g.fillRect(0, 0, 1024, 150); g.strokeStyle = "#1f4e8c"; g.lineWidth = 16; g.strokeRect(8, 8, 1008, 496); }
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = dark ? "#ffb21e" : "#ffffff";
    g.font = `bold 92px ${FONT}`; g.fillText(label, 512, dark ? 110 : 78);
    g.font = `bold 260px ${FONT}`;
    const tw = g.measureText(text).width;
    const fs = Math.min(260, Math.floor((260 * 920) / Math.max(1, tw)));
    g.fillStyle = dark ? "#ffb21e" : "#1b1b1b"; g.font = `bold ${fs}px ${FONT}`; g.fillText(text, 512, dark ? 330 : 340);
  });
}

export const COACH = { len: 20, w: 2.8, h: 3.3, gap: 0.6 };
/** a metro train whose nose is at x (running toward +x when dir 1): stainless coaches with a blue band, lit windows
 * and doors, a rounded cab with headlights; `display` puts a label and figure on the cab's front screen */
export const MetroTrain: React.FC<{ x: number; dir?: number; cars?: number; display?: { label: string; text: string; k: number }; people?: boolean }> = ({ x, dir = 1, cars = 4, display, people = false }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#c9ced3", "mt-steel"), roughness: 0.35, metalness: 0.55 }), []);
  const band = flat("#1f5fae", 0.5);
  const pink = flat("#d94c7a", 0.5);
  const win = glow("#ffe9b8");
  const dark = flat("#23292f", 0.3, 0.3);
  const y0 = MT.floor + 0.25;
  const tex = display ? boardTex(display.label, display.text, true) : null;
  return (
    <group position={[x, y0, 0]} rotation-y={dir > 0 ? 0 : Math.PI}>
      {Array.from({ length: cars }, (_, i) => {
        const cxp = -COACH.len / 2 - i * (COACH.len + COACH.gap);
        return (
          <group key={i} position={[cxp, 0, 0]}>
            <mesh position={[0, COACH.h / 2 + 0.35, 0]} castShadow material={steel}><BevelGeometry args={[COACH.len, COACH.h, COACH.w]} /></mesh>
            <mesh position={[0, 1.25, 0]} material={band}><BevelGeometry args={[COACH.len + 0.02, 0.28, COACH.w + 0.04]} /></mesh>
            <mesh position={[0, 0.95, 0]} material={pink}><BevelGeometry args={[COACH.len + 0.02, 0.1, COACH.w + 0.04]} /></mesh>
            {/* windows and doors on both sides */}
            {[-1, 1].map((s) => Array.from({ length: 6 }, (_, j) => (
              <group key={`${s}${j}`}>
                <mesh position={[-8 + j * 3.2, 2.45, s * (COACH.w / 2 + 0.01)]} material={win}><planeGeometry args={[1.9, 0.9]} /></mesh>
                {people && s === 1 && [-0.5, 0.45].map((px, q) => random(`pp${i}${j}${q}`) > 0.25 && (
                  <group key={q} position={[-8 + j * 3.2 + px, 2.2, COACH.w / 2 + 0.015]}>
                    <mesh position={[0, 0.42, 0]} material={flat("#3a2a22", 0.8)}><circleGeometry args={[0.15, 14]} /></mesh>
                    <mesh position={[0, 0.08, 0]} material={flat(["#8a3b2e", "#2f4f7a", "#5c6b3a", "#7a5a8a"][(i + j + q) % 4]!, 0.8)}><planeGeometry args={[0.46, 0.42]} /></mesh>
                  </group>
                ))}
                {j % 2 === 0 && <mesh position={[-6.4 + j * 3.2, 1.9, s * (COACH.w / 2 + 0.012)]} material={dark}><planeGeometry args={[1.3, 2.6]} /></mesh>}
              </group>
            )))}
            {[-6, 6].map((bx) => <mesh key={bx} position={[bx, 0.2, 0]} material={dark}><BevelGeometry args={[2.6, 0.5, 2.2]} /></mesh>)}
            {/* roof air-conditioning units, a gangway to the next coach, window frames */}
            {[-5, 5].map((rx) => <mesh key={`ac${rx}`} position={[rx, COACH.h + 0.55, 0]} castShadow material={flat("#9aa1a8", 0.5, 0.4)}><BevelGeometry args={[3.2, 0.4, 1.8]} /></mesh>)}
            <mesh position={[-COACH.len / 2 - COACH.gap / 2, COACH.h / 2 + 0.35, 0]} material={flat("#2a2d31", 0.9)}><BevelGeometry args={[COACH.gap + 0.1, COACH.h - 0.6, COACH.w - 0.5]} /></mesh>
            {[-1, 1].map((s2) => <mesh key={`wf${s2}`} position={[0, 2.92, s2 * (COACH.w / 2 + 0.015)]} material={flat("#3c4249", 0.4, 0.5)}><planeGeometry args={[COACH.len - 1, 0.06]} /></mesh>)}
          </group>
        );
      })}
      {/* the cab's rounded nose with headlights and the front screen */}
      <mesh position={[0.35, COACH.h / 2 + 0.35, 0]} castShadow material={steel}><BevelGeometry args={[0.8, COACH.h - 0.2, COACH.w - 0.1]} /></mesh>
      <mesh position={[0.78, 2.4, 0]} rotation-y={Math.PI / 2} material={dark}><planeGeometry args={[2.2, 1.1]} /></mesh>
      {[-0.9, 0.9].map((z) => <mesh key={z} position={[0.78, 1.05, z]} material={glow("#fffbe8")}><sphereGeometry args={[0.16, 12, 8]} /></mesh>)}
      {tex && display && display.k > 0.01 && (
        <mesh position={[0.8, 3.25, 0]} rotation-y={Math.PI / 2} scale={[1, sm(display.k), 1]}><planeGeometry args={[2.4, 1.2]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      )}
      {/* a glow it throws ahead on the lining */}
      <pointLight position={[3, 2, 0]} intensity={30} distance={30} color="#fff3d6" />
    </group>
  );
};

/** a board fixed to a wall: label and figure from props, `k` unrolls it, `face` the direction it faces (+z default) */
export const WallBoard: React.FC<{ at: V3; label: string; text: string; k: number; w?: number; yaw?: number }> = ({ at, label, text, k, w = 6, yaw = 0 }) => {
  const tex = boardTex(label, text, false);
  if (k <= 0.01) return null;
  const h = w / 2;
  return (
    <group position={at} rotation-y={yaw}>
      <group scale={[1, sm(k), 1]}>
        <mesh position={[0, 0, -0.06]} material={flat("#7c8085", 0.5, 0.6)}><BevelGeometry args={[w + 0.2, h + 0.2, 0.1]} /></mesh>
        <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.6} emissive="#ffffff" emissiveIntensity={0.15} emissiveMap={tex} /></mesh>
      </group>
    </group>
  );
};

// ---- the boring machine -------------------------------------------------------------------------------------------

/** the earth pressure balance boring machine cut open (z <= 0), its cutting wheel at x = head: `spin` turns the wheel
 * (radians), `mud` fills the chamber behind it, `push` shows the chamber pushing back on the face, `clods` frames of
 * cut soil falling, `screw` turns the conveyor */
export const BoringMachine: React.FC<{ head: number; f: number; spin: number; mud: number; push: number; clods: number; screw: number }> = ({ head, f, spin, mud, push, clods, screw }) => {
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#e0b31f", "mt-tbm"), roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }), []);
  const steel = flat("#6f767d", 0.45, 0.7);
  const cutter = flat("#3b3f44", 0.4, 0.8);
  const mudM = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([3, 3]), color: "#6a5134", roughness: 1 }), []);
  const L = 10;
  const R = MT.Ro + 0.08;
  return (
    <group>
      {/* the shield (back half only) */}
      <mesh position={[head - L / 2, MT.axis, 0]} rotation-z={Math.PI / 2} material={shell} castShadow receiveShadow>
        <cylinderGeometry args={[R, R, L, 64, 1, true, Math.PI / 2, Math.PI]} />
      </mesh>
      {[1, -1].map((s) => <mesh key={s} position={[head - L / 2, MT.axis + s * (R - 0.08), 0.02]} material={flat("#b8402c")}><planeGeometry args={[L, 0.16]} /></mesh>)}
      {/* the cutting wheel: rim, six spokes with cutter discs, the centre cone */}
      <group position={[head, MT.axis, 0]} rotation-x={spin}>
        <mesh rotation-z={Math.PI / 2} material={steel}><torusGeometry args={[R - 0.15, 0.16, 10, 48]} /></mesh>
        {Array.from({ length: 6 }, (_, i) => (
          <group key={i} rotation-x={(i / 6) * Math.PI * 2}>
            <mesh position={[0, R / 2, 0]} material={steel}><BevelGeometry args={[0.35, R - 0.2, 0.5]} /></mesh>
            {[0.9, 1.7, 2.5].map((r) => <mesh key={r} position={[0.22, r, 0]} rotation-z={Math.PI / 2} material={cutter}><cylinderGeometry args={[0.2, 0.2, 0.1, 16]} /></mesh>)}
          </group>
        ))}
        <mesh position={[0.25, 0, 0]} rotation-z={-Math.PI / 2} material={cutter}><coneGeometry args={[0.45, 0.6, 16]} /></mesh>
      </group>
      {/* the mud chamber between the wheel and the bulkhead, packed with soil */}
      {mud > 0.01 && (
        <mesh position={[head - 0.9, MT.axis - R + R * mud, -0.01]} material={mudM}>
          <boxGeometry args={[1.3, 2 * R * mud, 0.02]} />
        </mesh>
      )}
      {mud > 0.01 && Array.from({ length: 16 }, (_, i) => {
        const a = f * 0.05 + (i / 16) * Math.PI * 2;
        const r = (R - 0.5) * (0.3 + 0.7 * random(`mr${i}`));
        return <mesh key={i} position={[head - 0.9 + Math.sin(a * 1.3) * 0.4, MT.axis + Math.sin(a) * r * mud, 0.25]} scale={0.16} material={flat("#4e3a22")}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
      {/* the bulkhead */}
      <mesh position={[head - 1.65, MT.axis, -R / 2]} material={steel}><BevelGeometry args={[0.2, 2 * R - 0.2, R]} /></mesh>
      {/* arrows: the chamber's pressure pushing back on the soil face */}
      {push > 0.01 && [-2.2, -1.1, 0, 1.1, 2.2].map((y, i) => {
        const pulse = 0.5 + 0.5 * Math.sin(f * 0.25 + i);
        return (
          <group key={y} position={[head + 0.6 + 0.35 * pulse * push, MT.axis + y, 0.4]} scale={sm(push)}>
            <mesh position={[-0.35, 0, 0]} rotation-z={Math.PI / 2} material={glow("#ff8a1f")}><cylinderGeometry args={[0.09, 0.09, 0.7, 8]} /></mesh>
            <mesh position={[0.15, 0, 0]} rotation-z={-Math.PI / 2} material={glow("#ff8a1f")}><coneGeometry args={[0.24, 0.4, 12]} /></mesh>
          </group>
        );
      })}
      {/* clods falling from the face into the chamber */}
      {clods > 0 && Array.from({ length: 12 }, (_, i) => {
        const u = (((clods + i * 7) * 0.025) % 1);
        return <mesh key={i} position={[head + 0.2 - u * 1.0, MT.axis + 2.4 - u * 4.6 + random(`cl${i}`) * 0.8, 0.3]} rotation={[u * 4, i, u * 3]} scale={0.18 + random(`cs${i}`) * 0.15} material={flat("#5e4a30")}><boxGeometry args={[1, 0.8, 1]} /></mesh>;
      })}
      {/* the screw conveyor from the chamber's floor up and back, its blades turning, soil riding it */}
      <group position={[head - 1.9, MT.axis - 2.1, -0.9]} rotation-z={0.22}>
        <mesh position={[-3.8, 0, 0]} rotation-z={Math.PI / 2} material={new THREE.MeshStandardMaterial({ color: "#9aa3aa", transparent: true, opacity: 0.35, roughness: 0.3, depthWrite: false })}>
          <cylinderGeometry args={[0.5, 0.5, 7.6, 20, 1, true]} />
        </mesh>
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} position={[-0.3 - i * 0.47, 0, 0]} rotation-x={screw + i * 0.7} material={steel}><BevelGeometry args={[0.06, 0.85, 0.22]} /></mesh>
        ))}
        {Array.from({ length: 8 }, (_, i) => {
          const u = ((screw * 0.08 + i / 8) % 1);
          return <mesh key={`s${i}`} position={[-0.3 - u * 7.2, -0.15, 0]} scale={0.2} material={flat("#5e4a30")}><boxGeometry args={[1, 0.8, 1]} /></mesh>;
        })}
      </group>
    </group>
  );
};

// ---- inside the tail: the full rings and the erector ------------------------------------------------------------------

/** the six segments of a ring as [start, length] angles (radians): five big ones and the small key at the crown */
export const SEGMENTS: [number, number][] = (() => {
  const key = (22.5 * Math.PI) / 180, big = (67.5 * Math.PI) / 180;
  const a0 = Math.PI / 2 + key / 2; // the key sits at the top (angle pi/2)
  const out: [number, number][] = [];
  // fill from the bottom up, alternating sides, as an erector does: bottom, two lower sides, two upper sides
  const order = [2, 1, 3, 0, 4];
  const starts = Array.from({ length: 5 }, (_, i) => a0 + i * big);
  for (const o of order) out.push([starts[o]!, big]);
  out.push([Math.PI / 2 - key / 2, key]);
  return out;
})();

/** one curved concrete segment: an annulus sector (angles about the x axis, 0 = +z, pi/2 = up) extruded along x */
function segmentGeom(a0: number, da: number, w: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const n = 24;
  for (let i = 0; i <= n; i++) { const a = a0 + (da * i) / n; const p = [Math.cos(a) * MT.Ro, Math.sin(a) * MT.Ro]; if (i === 0) s.moveTo(p[0]!, p[1]!); else s.lineTo(p[0]!, p[1]!); }
  for (let i = n; i >= 0; i--) { const a = a0 + (da * i) / n; s.lineTo(Math.cos(a) * MT.Ri, Math.sin(a) * MT.Ri); }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w - 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 4 });
  // the shape's (x, y) are (z, y) about the tunnel's axis; extrusion runs along +x
  g.rotateY(Math.PI / 2);
  return g;
}

const segGeomCache = new Map<string, THREE.ExtrudeGeometry>();
function segGeom(a0: number, da: number): THREE.ExtrudeGeometry {
  const k = `${a0.toFixed(4)}|${da.toFixed(4)}`;
  let g = segGeomCache.get(k);
  if (!g) { g = segmentGeom(a0, da, MT.ringW); segGeomCache.set(k, g); }
  return g;
}

/** a ring of six segments at x (its near face), `n` of them placed (0..6, fractional moves the next one in from
 * the erector's grip), `hi` lights the newest; `rot` turns the whole ring's pattern (stagger) */
export const SegmentRing: React.FC<{ x: number; n?: number; hi?: number; rot?: number; fresh?: number }> = ({ x, n = 6, hi = 0, rot = 0, fresh = 0 }) => {
  const conc0 = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteClose(), roughness: 0.85, side: THREE.DoubleSide }), []);
  // fresh (0..1): this ring's segments are new, warm in the erector's work light, so they read against the old rings
  const freshM = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteClose(), color: "#fff1dc", roughness: 0.8, emissive: "#ff9a3c", emissiveIntensity: 0, side: THREE.DoubleSide }), []);
  freshM.emissiveIntensity = 0.6 * clamp01(fresh);
  const conc = fresh > 0.01 ? freshM : conc0;
  const lit = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([1, 1], "#e2dccf"), roughness: 0.8, emissive: "#ffb35c", emissiveIntensity: 0.25, side: THREE.DoubleSide }), []);
  const full = Math.floor(n);
  const part = n - full;
  return (
    <group position={[x, MT.axis, 0]} rotation-x={rot}>
      {SEGMENTS.map(([a0, da], i) => {
        if (i > full) return null;
        const placing = i === full;
        if (placing && part <= 0.001) return null;
        // the segment being placed comes in from the bottom (angle -pi/2) and from nearer the axis
        const t = placing ? sm(part) : 1;
        const mid = a0 + da / 2;
        const from = -Math.PI / 2;
        const ang = from + (mid - from) * t - mid;
        const inward = (1 - t) * 0.9;
        return (
          <group key={i} rotation-x={ang}>
            <group position={[0, -Math.sin(mid) * inward, -Math.cos(mid) * inward]}>
              <mesh geometry={segGeom(a0, da)} material={(placing || (i === full - 1 && hi > 0)) ? lit : conc} castShadow receiveShadow />
            </group>
          </group>
        );
      })}
    </group>
  );
};

/** the erector: a turning ring beam at x with an arm that reaches to angle `ang` (radians about x), extended `reach` */
export const Erector: React.FC<{ x: number; ang: number; reach: number }> = ({ x, ang, reach }) => {
  const red = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#c2402b", "mt-erector"), roughness: 0.5, metalness: 0.3 }), []);
  const steel = flat("#6f767d", 0.45, 0.7);
  return (
    <group position={[x, MT.axis, 0]}>
      <mesh rotation-y={Math.PI / 2} material={steel}><torusGeometry args={[1.0, 0.14, 10, 40]} /></mesh>
      <group rotation-x={ang}>
        {/* arm points along +y before the turn, the angle measured like the segments' */}
        <group rotation-x={-Math.PI / 2}>
          <mesh position={[0, 0.9 + reach * 0.6, 0]} material={red} castShadow><BevelGeometry args={[0.4, 1.4 + reach * 1.2, 0.5]} /></mesh>
          <mesh position={[0, 1.6 + reach * 1.2, 0]} material={steel}><BevelGeometry args={[1.0, 0.18, 1.2]} /></mesh>
        </group>
      </group>
      <mesh rotation-z={Math.PI / 2} material={steel}><cylinderGeometry args={[0.35, 0.35, 0.8, 16]} /></mesh>
    </group>
  );
};

/** inside the machine's tail looking along the tunnel: built rings up to x = builtTo (full rings), the shield
 * beyond, the bulkhead with lights, the track and a walkway */
export const TailInside: React.FC<{ builtTo: number; f: number }> = ({ builtTo, f }) => {
  const shield = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([4, 2], "#9b9686"), color: "#c9b46a", roughness: 0.5, metalness: 0.4, side: THREE.BackSide }), []);
  const steel = flat("#6f767d", 0.45, 0.7);
  const rings: number[] = [];
  for (let x = builtTo - MT.ringW; x > builtTo - 40; x -= MT.ringW) rings.push(x);
  return (
    <group>
      {rings.map((x, i) => <SegmentRing key={x} x={x} rot={(i % 2) * 0.3} />)}
      <mesh position={[builtTo + 4, MT.axis, 0]} rotation-z={Math.PI / 2} material={shield}><cylinderGeometry args={[MT.Ro + 0.08, MT.Ro + 0.08, 8, 64, 1, true]} /></mesh>
      <mesh position={[builtTo + 8, MT.axis, 0]} rotation-y={Math.PI / 2} material={steel}><circleGeometry args={[MT.Ro + 0.1, 48]} /></mesh>
      {[-1.6, 1.6].map((z) => <mesh key={z} position={[builtTo + 7.9, MT.axis + 1.6, z]} material={glow("#fff0c8")}><sphereGeometry args={[0.18, 12, 8]} /></mesh>)}
      <mesh position={[builtTo - 16, MT.floor - 0.1, 0]} material={flat("#77736a", 1)}><BevelGeometry args={[48, 0.25, 3.6]} /></mesh>
      {[-0.75, 0.75].map((z) => <mesh key={z} position={[builtTo - 16, MT.floor + 0.1, z]} material={flat("#8d9196", 0.35, 0.7)}><BevelGeometry args={[48, 0.14, 0.08]} /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[builtTo - 4 - i * 6, MT.axis + 2.2, -1.6]} material={glow("#fff1cf")}><BevelGeometry args={[1.1, 0.1, 0.1]} /></mesh>)}
      {/* a work light on the bulkhead sweeping slowly */}
      <pointLight position={[builtTo + 5, MT.axis + 1, 0]} intensity={40 + 6 * Math.sin(f * 0.1)} distance={30} color="#ffe2b0" />
      <pointLight position={[builtTo - 8, MT.axis + 1.5, 0]} intensity={25} distance={30} color="#fff3d6" />
    </group>
  );
};

/** precast concrete close up: aggregate specks, pores and soft stains */
function concreteClose() {
  return canvasTex("mt-conc-close", 512, 512, (g) => {
    g.fillStyle = "#c9c4b9"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 30; i++) { g.globalAlpha = 0.12 + random(`cs${i}`) * 0.12; g.fillStyle = random(`ct${i}`) > 0.5 ? "#9e988b" : "#e3ded3"; g.beginPath(); g.ellipse(random(`cx${i}`) * 512, random(`cy${i}`) * 512, 40 + random(`cw${i}`) * 90, 30 + random(`ch${i}`) * 60, 0, 0, Math.PI * 2); g.fill(); }
    for (let i = 0; i < 1400; i++) { g.globalAlpha = 0.45 + random(`ca${i}`) * 0.5; g.fillStyle = random(`cc${i}`) > 0.6 ? "#7f796e" : random(`cd${i}`) > 0.5 ? "#f2eee6" : "#a7a196"; const r = 1.5 + random(`cr${i}`) * 5; g.beginPath(); g.arc(random(`ce${i}`) * 512, random(`cf${i}`) * 512, r, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
  }, [1, 1]);
}

// ---- the joint, close up --------------------------------------------------------------------------------------------

/** two segment edges facing each other across a joint along y (the edges at x = ±gap/2), the lining's thickness
 * along z (outer face, the clay side, at z = -T; inner face at z = 0); a black ribbed gasket in each edge that
 * squashes as `gap` closes, a pale water-swelling strip inboard of it that grows on `swell`, bolts that drive in on
 * `bolt`; `cut` slices the top so the joint's section shows; water beads come in from the clay on `wet` and stop at
 * whatever is closed; `beadsBack` pushes them back out */
export const JOINT = { T: 0.3, H: 2.2, W: 1.6 };
export const JointBlocks: React.FC<{ f: number; gap: number; swell: number; bolt: number; wet: number; through?: number; beadsBack?: number; litGasket?: number; litStrip?: number;
  /** bead size multiplier, colour, the clay's opacity (under 1 shows the water creeping through it), the strip's
   * colour, and how far the strip swells (default: to the gap's middle; 1 fills the gap) */
  beadScale?: number; beadColor?: string; clayAlpha?: number; stripColor?: string; swellFill?: number; beadsTop?: boolean }> = ({
  f, gap, swell, bolt, wet, through = 0, beadsBack = 0, litGasket = 0, litStrip = 0, beadScale = 1, beadColor = "#7fd0ff", clayAlpha = 1, stripColor = "#d9cf9a", swellFill = 0.5, beadsTop = false,
}) => {
  const { T, H, W } = JOINT;
  const conc = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteClose(), roughness: 0.85 }), []);
  const rubber = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1b1b1d", roughness: 0.55, emissive: "#ff7a2a", emissiveIntensity: 0 }), []);
  const strip = useMemo(() => new THREE.MeshStandardMaterial({ color: stripColor, roughness: 0.7, emissive: stripColor === "#d9cf9a" ? "#ffe27a" : stripColor, emissiveIntensity: 0 }), [stripColor]);
  rubber.emissiveIntensity = 0.5 * clamp01(litGasket);
  strip.emissiveIntensity = 0.45 * clamp01(litStrip) + 0.2 * clamp01(swell);
  const clayM = useMemo(() => { const t = soilTex("mt-clay-close", "#7d6b58", ["#4e4034", "#a08c7a", "#6b5a49", "#3d3229"], "#3d3229", [1, 1]); return new THREE.MeshStandardMaterial({ map: t, roughness: 1, transparent: clayAlpha < 1, opacity: clayAlpha, depthWrite: clayAlpha >= 1 }); }, [clayAlpha]);
  const beadM = useMemo(() => new THREE.MeshBasicMaterial({ color: beadColor, toneMapped: false, depthTest: !beadsTop }), [beadColor, beadsTop]);
  const g = Math.max(0.02, gap);
  const gz = -T * 0.72; // the gasket's groove (outboard)
  const sz = -T * 0.3; // the strip's groove (inboard)
  // each side's gasket sticks out of its edge by up to 0.06 m; when the gap is under 0.12 m they squash together
  const gw = Math.min(0.06, g / 2);
  const squash = clamp01((0.12 - g) / 0.1);
  const sw = 0.02 + (g * swellFill - (swellFill >= 1 ? 0.004 : 0) - 0.02) * sm(swell);
  const bolts = [-0.6, 0.6];
  // water beads: from the clay toward the gap, then into it as far as `through` allows
  const beads = Array.from({ length: 26 }, (_, i) => {
    const lane = (random(`jb${i}`) - 0.5) * (H - 0.3);
    const u = ((f * 0.02 + random(`jo${i}`)) % 1);
    let z = -T - 1.2 + u * (1.2 + T * through + 0.02);
    const stop = through > 0.5 ? sz - 0.04 : gz - 0.04;
    if (z > stop) z = stop - random(`js${i}`) * 0.05;
    const back = beadsBack * (0.4 + random(`jk${i}`) * 0.8);
    const xAt = z < -T ? (random(`jx${i}`) - 0.5) * 1.6 * (1 - (z + T + 1.2) / 1.2) : 0;
    return { x: xAt, y: lane, z: z - back, a: sm(wet) * Math.min(1, u * 5) };
  });
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (g / 2 + W / 2), 0, -T / 2]}>
          <mesh material={conc} castShadow receiveShadow><BevelGeometry args={[W, H, T]} /></mesh>
          {/* the gasket strip in this edge */}
          <mesh position={[-s * (W / 2 + gw / 2 - 0.005), 0, gz + T / 2]} material={rubber} scale={[1 - 0.45 * squash, 1, 1 + 0.5 * squash]}>
            <BevelGeometry args={[gw + 0.01, H - 0.1, 0.07]} />
          </mesh>
          {/* ribs on it */}
          {[-0.022, 0, 0.022].map((dz) => (
            <mesh key={dz} position={[-s * (W / 2 + gw * 0.9), 0, gz + T / 2 + dz]} material={rubber} scale={[1 - 0.6 * squash, 1, 1]}><BevelGeometry args={[0.012, H - 0.12, 0.01]} /></mesh>
          ))}
          {/* the swelling strip (on one side only) */}
          {s === 1 && <mesh position={[-(W / 2 + sw / 2 - 0.005), 0, sz + T / 2]} material={strip}><BevelGeometry args={[sw + 0.01, H - 0.1, 0.05 + 0.03 * sm(swell)]} /></mesh>}
          {/* bolts: angled through the edge, driven in on `bolt` */}
          {bolts.map((y) => (
            <group key={y} position={[-s * (W / 2 - 0.15), y, T / 2 - 0.02]} rotation-y={s * 0.7}>
              <mesh position={[0, 0, 0.12 + 0.35 * (1 - sm(bolt))]} rotation-x={Math.PI / 2} material={flat("#7d8288", 0.35, 0.8)}><cylinderGeometry args={[0.025, 0.025, 0.34, 10]} /></mesh>
              <mesh position={[0, 0, 0.29 + 0.35 * (1 - sm(bolt))]} rotation-x={Math.PI / 2} material={flat("#5b6066", 0.35, 0.8)}><cylinderGeometry args={[0.05, 0.05, 0.04, 6]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* the wet clay behind */}
      <mesh position={[0, 0, -T - 0.65]} material={clayM}><BevelGeometry args={[2 * W + 1, H + 0.6, 1.3]} /></mesh>
      {beads.map((b, i) => b.a > 0.02 ? (
        <mesh key={i} position={[b.x, b.y, b.z]} scale={(0.035 * b.a + 0.005) * beadScale} material={beadM} renderOrder={beadsTop ? 20 : 0}><sphereGeometry args={[1, 10, 8]} /></mesh>
      ) : null)}
    </group>
  );
};

/** an orange line along the tunnel's crown from bank to bank (`k` grows it from the west bank), the stretch under
 * the river, with a glowing head and end ticks */
export const RiverSpan: React.FC<{ k: number; y?: number }> = ({ k, y = MT.axis + MT.Ro + 0.6 }) => {
  if (k < 0.01) return null;
  const x0 = -MT.bank, len = 2 * MT.bank * sm(k);
  return (
    <group>
      <mesh position={[x0 + len / 2, y, 0.5]} material={glow("#ff8a1f")}><BevelGeometry args={[len, 0.35, 0.1]} /></mesh>
      <mesh position={[x0 + len, y, 0.55]} material={glow("#ffd27a")}><sphereGeometry args={[0.55, 14, 10]} /></mesh>
      {[x0, x0 + 2 * MT.bank].map((x, i) => (i === 0 || k > 0.98) && <mesh key={x} position={[x, y, 0.5]} material={glow("#ff8a1f")}><BevelGeometry args={[0.35, 2.2, 0.1]} /></mesh>)}
    </group>
  );
};

/** the finished tunnel from inside: full rings from x0 to x1 (staggered), the track, lamps; `seams` (0..1) lights
 * every joint in `seamColor` (the ring joints round the circle and the segment joints along each ring) with a glow
 * that runs along the tunnel, so "every ring has joints" reads at a glance; `wet` darkens a patch round each seam */
export const RingsInside: React.FC<{ x0: number; x1: number; f: number; seams?: number; seamColor?: string; lamps?: boolean }> = ({ x0, x1, f, seams = 0, seamColor = "#ff9a2e", lamps = true }) => {
  const xs: number[] = [];
  for (let x = x0; x < x1; x += MT.ringW) xs.push(x);
  const seamM = useMemo(() => new THREE.MeshBasicMaterial({ color: seamColor, toneMapped: false }), [seamColor]);
  const r = MT.Ri - 0.012;
  const k = sm(seams);
  return (
    <group>
      {xs.map((x, i) => <SegmentRing key={x} x={x} rot={(i % 2) * 0.3} />)}
      <mesh position={[(x0 + x1) / 2, MT.floor - 0.1, 0]} material={flat("#77736a", 1)} receiveShadow><BevelGeometry args={[x1 - x0, 0.25, 3.6]} /></mesh>
      {[-0.75, 0.75].map((z) => <mesh key={z} position={[(x0 + x1) / 2, MT.floor + 0.1, z]} material={flat("#8d9196", 0.35, 0.7)}><BevelGeometry args={[x1 - x0, 0.14, 0.08]} /></mesh>)}
      {lamps && xs.filter((_, i) => i % 4 === 0).map((x) => <mesh key={`l${x}`} position={[x + 0.75, MT.axis + 2.0, -1.85]} material={glow("#fff1cf")}><BevelGeometry args={[1.1, 0.1, 0.1]} /></mesh>)}
      {k > 0.01 && xs.map((x, i) => {
        // the light reaches each ring in turn from x0, then breathes
        const reach = clamp01(k * 1.6 - (i / Math.max(1, xs.length)) * 0.6);
        if (reach <= 0.01) return null;
        const w = 0.03 * reach * (0.85 + 0.25 * Math.sin(f * 0.2 - i * 0.7));
        const rot = (i % 2) * 0.3;
        return (
          <group key={`s${x}`}>
            <mesh position={[x, MT.axis, 0]} rotation-y={Math.PI / 2} material={seamM}><torusGeometry args={[r, w, 6, 64]} /></mesh>
            {SEGMENTS.map(([a0], j) => {
              const a = a0 - rot;
              return <mesh key={j} position={[x + MT.ringW / 2, MT.axis + Math.sin(a) * r, Math.cos(a) * r]} rotation-x={-a} material={seamM}><boxGeometry args={[MT.ringW, w * 2, w * 2]} /></mesh>;
            })}
          </group>
        );
      })}
      <pointLight position={[(x0 + x1) / 2, MT.axis + 1.5, 0]} intensity={30} distance={40} color="#fff3d6" />
    </group>
  );
};

export default {};
