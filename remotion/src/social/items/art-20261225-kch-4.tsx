// Rani ki Vav, the stepwell at Patan (Gujarat), in metres: a pit about 64 m long, 20 m wide and 24 m deep cut into
// a lawn. From the entrance (east, +z) flights of steps go down past four pillared pavilions that span the pit,
// each one deeper and with more storeys (1, 3, 5, 7), to the tank, and behind it the round well shaft. The side
// walls step in at each of the seven levels and carry rows of carved niches. u runs along the pit from the
// entrance; z = Z0 - u; ground level is y = 0. The earth is cut open along the pit's middle (the plane x = 0) and
// only the far half (x < 0) is built, so the picture is a long section: lawn on top, the building under it.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, Human, mat, speckle } from "./art-20261222-kch";

export const RV = { Z0: 30, W: 10, H: 3.4, levels: 7, inset: 0.7, len: 52, wellU: 57.7, wellR: 5.2, rise: 0.34, tread: 0.5 };
const TAU = Math.PI * 2;
const zOf = (u: number) => RV.Z0 - u;

/** the flights: [u at the top, level at the top, steps]; a landing follows each */
const FLIGHTS: [number, number, number][] = [[0, 0, 10], [9, 1, 20], [23, 3, 20], [37, 5, 20]];
/** the pavilions: [u of the middle, storeys] */
const PAVS: [number, number][] = [[7, 1], [21, 3], [35, 5], [49.6, 7]];

/** the floor's height at u */
export function floorY(u: number): number {
  let y = 0;
  for (const [u0, lv, n] of FLIGHTS) {
    if (u < u0) break;
    const i = Math.min(n, Math.floor((u - u0) / RV.tread) + 1);
    y = -lv * RV.H - i * RV.rise;
  }
  return y;
}
export const rv = (x: number, u: number, dy = 0): V3 => [x, floorY(u) + dy, zOf(u)];

// ---- stone -----------------------------------------------------------------------------------------------

const STONE = ["#c8a06c", "#b98f5c", "#d6b382", "#a98052", "#8f6b45"];

function stoneTex(repeat: [number, number]) {
  return canvasTex("rv-stone", 512, 512, (g) => {
    g.fillStyle = "#c39a66"; g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
      g.globalAlpha = 0.35; g.fillStyle = STONE[Math.floor(random(`rvb${r}-${c}`) * STONE.length)]!;
      g.fillRect(c * 128 + (r % 2) * 64 - 64, r * 64, 128, 64); g.fillRect(c * 128 + (r % 2) * 64 + 448, r * 64, 128, 64);
    }
    speckle(g, "rvs", 512, 512, 900, ["#8a6a45", "#e0c08e", "#6f5539"], 1, 5, 0.35);
    g.globalAlpha = 0.5; g.strokeStyle = "#6b4f33"; g.lineWidth = 2;
    for (let r = 0; r < 8; r++) {
      g.beginPath(); g.moveTo(0, r * 64); g.lineTo(512, r * 64); g.stroke();
      for (let c = 0; c < 5; c++) { g.beginPath(); g.moveTo(c * 128 + (r % 2) * 64, r * 64); g.lineTo(c * 128 + (r % 2) * 64, r * 64 + 64); g.stroke(); }
    }
    g.globalAlpha = 1;
  }, repeat);
}

/** one tier of carved wall, 3.4 m square: a cornice, two niches with a figure each, a narrow panel between, a frieze */
function carvedTex(key: string, repeat: [number, number]) {
  return canvasTex(`rv-carved-${key}`, 512, 512, (g) => {
    g.fillStyle = "#bf9662"; g.fillRect(0, 0, 512, 512);
    speckle(g, "rvc", 512, 512, 700, ["#8a6a45", "#dcbb88", "#705638"], 1, 5, 0.35);
    // cornice
    g.fillStyle = "#dcba86"; g.fillRect(0, 0, 512, 22);
    g.fillStyle = "#6a4d31"; g.fillRect(0, 22, 512, 12);
    g.fillStyle = "#cfa873"; g.fillRect(0, 34, 512, 16);
    g.fillStyle = "#7a5a3a"; g.fillRect(0, 50, 512, 6);
    for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? "#e3c592" : "#8d6a44"; g.fillRect(i * 16 + 3, 38, 9, 8); }
    // niches
    const niche = (x: number, w: number, tall: boolean) => {
      const y0 = tall ? 78 : 120, y1 = 420;
      g.fillStyle = "#e0c08c"; g.fillRect(x - 10, y0 - 12, w + 20, y1 - y0 + 24);
      g.fillStyle = "#93704a"; g.fillRect(x - 4, y0 - 6, w + 8, y1 - y0 + 12);
      g.fillStyle = "#4b3521"; g.fillRect(x, y0, w, y1 - y0);
      // a small roof over the niche
      g.fillStyle = "#d9b780"; g.beginPath(); g.moveTo(x - 16, y0 - 12); g.lineTo(x + w / 2, y0 - 44); g.lineTo(x + w + 16, y0 - 12); g.closePath(); g.fill();
      // the figure: head, body with a bent hip, legs
      const cx = x + w / 2, top = y0 + (y1 - y0) * 0.1, hgt = (y1 - y0) * 0.86, s = Math.min(w, 120) / 120;
      g.fillStyle = "#d4ae78";
      g.beginPath(); g.ellipse(cx + 4 * s, top + hgt * 0.09, 20 * s, 24 * s, 0, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(cx, top + hgt * 0.33, 30 * s, hgt * 0.17, 0.12, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(cx - 8 * s, top + hgt * 0.55, 34 * s, hgt * 0.1, -0.15, 0, TAU); g.fill();
      g.fillRect(cx - 30 * s, top + hgt * 0.58, 22 * s, hgt * 0.4); g.fillRect(cx + 2 * s, top + hgt * 0.58, 22 * s, hgt * 0.4);
      g.lineWidth = 12 * s; g.strokeStyle = "#d4ae78"; g.lineCap = "round";
      g.beginPath(); g.moveTo(cx - 28 * s, top + hgt * 0.24); g.lineTo(cx - 44 * s, top + hgt * 0.42); g.lineTo(cx - 26 * s, top + hgt * 0.52); g.stroke();
      g.beginPath(); g.moveTo(cx + 28 * s, top + hgt * 0.24); g.lineTo(cx + 46 * s, top + hgt * 0.12); g.stroke();
      g.fillStyle = "#e8cc9a"; g.globalAlpha = 0.5; g.fillRect(x, y1 - 14, w, 14); g.globalAlpha = 1;
    };
    niche(40, 130, true); niche(296, 130, true); niche(196, 64, false); niche(452, 50, false);
    // pilaster lines
    g.fillStyle = "#7c5c3b"; for (const x of [18, 184, 272, 440]) g.fillRect(x, 60, 5, 380);
    // frieze
    g.fillStyle = "#6a4d31"; g.fillRect(0, 440, 512, 8);
    g.fillStyle = "#d3ad77"; g.fillRect(0, 448, 512, 44);
    for (let i = 0; i < 16; i++) { g.fillStyle = "#7f5f3d"; g.beginPath(); g.moveTo(i * 32 + 16, 452); g.lineTo(i * 32 + 30, 470); g.lineTo(i * 32 + 16, 488); g.lineTo(i * 32 + 2, 470); g.closePath(); g.fill(); }
    g.fillStyle = "#5e442b"; g.fillRect(0, 492, 512, 20);
    // weather stains
    for (let i = 0; i < 14; i++) {
      const x = random(`rvw${key}${i}`) * 512, w = 8 + random(`rvww${i}`) * 26, h = 80 + random(`rvwh${i}`) * 260;
      const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, "rgba(60,44,30,.34)"); grd.addColorStop(1, "rgba(60,44,30,0)");
      g.fillStyle = grd; g.fillRect(x, 0, w, h);
    }
  }, repeat);
}

function grassTex() {
  return canvasTex("rv-grass", 512, 512, (g) => {
    g.fillStyle = "#5f9440"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "rgba(140,190,90,.16)" : "rgba(40,90,40,.12)"; g.fillRect(i * 128, 0, 128, 512); }
    speckle(g, "rvg", 512, 512, 2600, ["#4c8136", "#77ab4c", "#3f7030", "#8fba5e", "#6c8f3c"], 1, 4, 0.55);
    speckle(g, "rvg2", 512, 512, 40, ["#9b9a55", "#4a7a34"], 14, 40, 0.16);
  }, [1 / 7, 1 / 7]);
}
const grassMat = (w: number, h: number) => mat(`rvgrass${w}x${h}`, () => { const t = grassTex().clone(); t.repeat.set(w / 7, h / 7); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0 }); });
const Lawn: React.FC<{ x0: number; x1: number; u0: number; u1: number }> = ({ x0, x1, u0, u1 }) => (
  <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, 0.03, zOf((u0 + u1) / 2)]} material={grassMat(Math.round(x1 - x0), Math.round(u1 - u0))} receiveShadow>
    <planeGeometry args={[x1 - x0, u1 - u0]} />
  </mesh>
);

const stone = (rx: number, ry: number) => mat(`rvstone${rx}x${ry}`, () => new THREE.MeshStandardMaterial({ map: stoneTex([rx, ry]), roughness: 0.92, metalness: 0 }));
const carved = (key: string, rx: number, ry: number) => mat(`rvcarved${key}${rx}x${ry}`, () => new THREE.MeshStandardMaterial({ map: carvedTex(key, [rx, ry]), roughness: 0.9, metalness: 0, side: THREE.DoubleSide }));
const flat = (color: string, rough = 0.9) => mat(`rvflat${color}${rough}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }));

// ---- instancing ------------------------------------------------------------------------------------------

type Item = { p: V3; s: V3; ry?: number };
const Inst: React.FC<{ geo: THREE.BufferGeometry; material: THREE.Material; items: Item[]; cast?: boolean; receive?: boolean }> = ({ geo, material, items, cast = true, receive = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const o = new THREE.Object3D();
    items.forEach((it, i) => { o.position.set(...it.p); o.scale.set(...it.s); o.rotation.set(0, it.ry ?? 0, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true;
  }, [items]);
  return <instancedMesh ref={ref} args={[geo, material, items.length]} castShadow={cast} receiveShadow={receive} frustumCulled={false} />;
};
const geoCache = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, make: () => THREE.BufferGeometry) => { let g = geoCache.get(k); if (!g) { g = make(); geoCache.set(k, g); } return g; };
const BOX = () => geo("box", () => new THREE.BoxGeometry(1, 1, 1));

// ---- the pit ---------------------------------------------------------------------------------------------

const half = (k: number) => RV.W - RV.inset * k;

const Walls: React.FC = () => {
  const L = RV.len + 0.6, zc = zOf(L / 2), n = Math.round(L / RV.H);
  const plain = stone(L / 3, 0.4), face = carved("w", n, 1);
  const mats = [face, face, plain, plain, plain, plain];
  const lips: Item[] = [], pil: Item[] = [];
  for (let k = 0; k < RV.levels; k++) for (const s of [-1]) {
    lips.push({ p: [s * (half(k) - 0.12), -k * RV.H - 0.14, zc], s: [0.5, 0.28, L] });
    for (let i = 0; i <= n; i++) pil.push({ p: [s * (half(k) - 0.1), -(k + 0.5) * RV.H, zOf(i * (L / n))], s: [0.3, RV.H - 0.5, 0.34] });
  }
  return (
    <>
      {Array.from({ length: RV.levels + 1 }, (_, k) => [-1].map((s) => {
        const w = 6 + RV.inset * k, deep = k === RV.levels;
        return (
          <mesh key={`${k}${s}`} position={[s * (half(k) + w / 2), -(k + 0.5) * RV.H - (deep ? 2 : 0), zc]} material={mats} castShadow receiveShadow>
            <boxGeometry args={[w, RV.H + (deep ? 4 : 0), L]} />
          </mesh>
        );
      }))}
      <Inst geo={BOX()} material={flat("#d2ad78")} items={lips} />
      <Inst geo={BOX()} material={flat("#c79f6a")} items={pil} />
      {/* the end wall between the tank and the well */}
      <mesh position={[-RV.W / 2, -14, zOf(RV.len + 0.25)]} material={[plain, plain, plain, plain, carved("e", 3, 8), plain]} castShadow receiveShadow>
        <boxGeometry args={[RV.W, 28, 0.5]} />
      </mesh>
    </>
  );
};

const Steps: React.FC = () => {
  const items = useMemo(() => {
    const out: Item[] = [], bottom = -30;
    for (const [u0, lv, n] of FLIGHTS) {
      for (let i = 0; i < n; i++) {
        const top = -lv * RV.H - (i + 1) * RV.rise;
        out.push({ p: [-RV.W / 2 - 0.03, (top + bottom) / 2, zOf(u0 + (i + 0.5) * RV.tread)], s: [RV.W - 0.06, top - bottom, RV.tread] });
      }
      const end = u0 + n * RV.tread, next = FLIGHTS.find((f) => f[0] > u0)?.[0] ?? RV.len, top = -lv * RV.H - n * RV.rise;
      out.push({ p: [-RV.W / 2 - 0.03, (top + bottom) / 2, zOf((end + next) / 2)], s: [RV.W - 0.06, top - bottom, next - end] });
    }
    return out;
  }, []);
  // a lighter worn strip on each tread's nose makes the steps read from far
  const noses = useMemo(() => {
    const out: Item[] = [];
    for (const [u0, lv, n] of FLIGHTS) for (let i = 0; i < n; i++) out.push({ p: [-RV.W / 2, -lv * RV.H - (i + 1) * RV.rise + 0.012, zOf(u0 + (i + 0.5) * RV.tread) + RV.tread * 0.3], s: [RV.W, 0.03, RV.tread * 0.34] });
    return out;
  }, []);
  return (
    <>
      <Inst geo={BOX()} material={flat("#bd9460")} items={items} />
      <Inst geo={BOX()} material={flat("#e2c594")} items={noses} cast={false} />
    </>
  );
};

/** a pavilion: `n` storeys of pillars across the pit, the top one carrying only beams */
const Pavilions: React.FC = () => {
  const { bases, shafts, caps, beams, slabs } = useMemo(() => {
    const bases: Item[] = [], shafts: Item[] = [], caps: Item[] = [], beams: Item[] = [], slabs: Item[] = [];
    for (const [uc, n] of PAVS) for (let j = 0; j < n; j++) {
      const w = half(j) - 0.1, y0 = -(j + 1) * RV.H, cols = 9, deep = uc > 45 ? 1.25 : 1.15;
      const xs = Array.from({ length: cols }, (_, i) => -w + 0.7 + (i * (2 * w - 1.4)) / (cols - 1)).filter((x) => x < -0.5);
      for (const du of [-deep, deep]) {
        for (const x of xs) {
          const z = zOf(uc + du);
          bases.push({ p: [x, y0 + 0.3, z], s: [0.62, 0.6, 0.62] });
          shafts.push({ p: [x, y0 + 1.55, z], s: [1, 1.9, 1], ry: Math.PI / 8 });
          caps.push({ p: [x, y0 + 2.62, z], s: [0.5, 0.24, 0.5] }, { p: [x, y0 + 2.84, z], s: [0.86, 0.22, 0.86] });
        }
        beams.push({ p: [-w / 2, y0 + RV.H - 0.225, zOf(uc + du)], s: [w + 0.1, 0.45, 0.7] });
      }
      if (j === 0) { if (n === 7) slabs.push({ p: [-w / 2, -0.2, zOf(uc)], s: [w + 0.1, 0.4, 2 * deep + 1.1] }); }
      else slabs.push({ p: [-w / 2, -j * RV.H - 0.2, zOf(uc)], s: [w + 0.1, 0.4, 2 * deep + 1.1] });
      // a carved band along the front edge of each floor
      slabs.push({ p: [-w / 2, y0 + RV.H - 0.5, zOf(uc - deep - 0.38)], s: [w + 0.1, 0.16, 0.12] });
    }
    return { bases, shafts, caps, beams, slabs };
  }, []);
  const shaft = geo("shaft", () => new THREE.CylinderGeometry(0.2, 0.24, 1, 8));
  return (
    <>
      <Inst geo={BOX()} material={flat("#c49b66")} items={bases} />
      <Inst geo={shaft} material={flat("#cfa772")} items={shafts} />
      <Inst geo={BOX()} material={flat("#d6b07c")} items={caps} />
      <Inst geo={BOX()} material={flat("#c9a06b")} items={beams} />
      <Inst geo={BOX()} material={flat("#c29963")} items={slabs} />
    </>
  );
};

const WellShaft: React.FC = () => {
  const z = zOf(RV.wellU), depth = 28;
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, -depth / 2, 0]} material={carved("s", 10, 8)} receiveShadow>
        <cylinderGeometry args={[RV.wellR, RV.wellR, depth, 48, 1, true, Math.PI, Math.PI]} />
      </mesh>
      {Array.from({ length: 7 }, (_, k) => (
        <mesh key={k} position={[0, -(k + 1) * RV.H, 0]} rotation-x={-Math.PI / 2} material={flat("#d6b07c")} receiveShadow castShadow>
          <ringGeometry args={[RV.wellR - 0.45, RV.wellR + 0.05, 48, 1, Math.PI / 2, Math.PI]} />
        </mesh>
      ))}
      <mesh position={[0, -23.5, 0]} rotation-x={-Math.PI / 2} material={mat("rvwater", () => new THREE.MeshStandardMaterial({ color: "#3f6a4f", roughness: 0.12, metalness: 0.2 }))}>
        <circleGeometry args={[RV.wellR, 48, Math.PI / 2, Math.PI]} />
      </mesh>
      {/* the kerb round the mouth */}
      <mesh position={[0, 0.25, 0]} rotation-x={-Math.PI / 2} material={flat("#d2ad78")} castShadow receiveShadow>
        <ringGeometry args={[RV.wellR, RV.wellR + 0.9, 48, 1, Math.PI / 2, Math.PI]} />
      </mesh>
      <mesh position={[0, 0.12, 0]} material={flat("#c49b66")} castShadow>
        <cylinderGeometry args={[RV.wellR + 0.9, RV.wellR + 0.9, 0.26, 48, 1, true, Math.PI, Math.PI]} />
      </mesh>
    </group>
  );
};

// ---- the ground ------------------------------------------------------------------------------------------

export const CUT = { u0: -16, u1: 700, deep: -130, west: -700 };

/** the paved walk of the far half (x <= 0) round the half pit and the half well (shape y = -z = u - Z0) */
function walkGeo(x0: number, y0: number, y1: number) {
  return geo("walk", () => {
    const s = new THREE.Shape(), a = -RV.Z0, b = RV.len + 0.5 - RV.Z0, c = RV.wellU - RV.Z0, r = RV.wellR;
    s.moveTo(0, y0); s.lineTo(0, a); s.lineTo(-RV.W, a); s.lineTo(-RV.W, b); s.lineTo(0, b); s.lineTo(0, c - r);
    for (let i = 1; i < 24; i++) { const t = -Math.PI / 2 - (i / 24) * Math.PI; s.lineTo(Math.cos(t) * r, c + Math.sin(t) * r); }
    s.lineTo(0, c + r); s.lineTo(0, y1); s.lineTo(x0, y1); s.lineTo(x0, y0); s.closePath();
    return new THREE.ShapeGeometry(s);
  });
}

/** the cut earth: grass roots and dark topsoil, then drier bands with stones, darker with depth; one tile 52 m wide, 130 m deep */
function soilTex(repeat: [number, number]) {
  return canvasTex("rv-soil", 1024, 2048, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 2048);
    grd.addColorStop(0, "#5a3d26"); grd.addColorStop(0.012, "#6b4a2d"); grd.addColorStop(0.03, "#96693f"); grd.addColorStop(0.1, "#a87848"); grd.addColorStop(0.2, "#8f6238");
    grd.addColorStop(0.32, "#7c5430"); grd.addColorStop(0.5, "#5f4026"); grd.addColorStop(1, "#33231a");
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 2048);
    for (let i = 0; i < 26; i++) {
      const y = 50 + random(`rvsl${i}`) * 900;
      g.globalAlpha = 0.2 + random(`rvsa${i}`) * 0.2; g.strokeStyle = i % 3 ? "#5a3c22" : "#c79a66"; g.lineWidth = 3 + random(`rvsw${i}`) * 9;
      g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin((x / 1024) * TAU * (1 + (i % 3))) * 7); g.stroke();
    }
    g.globalAlpha = 1;
    speckle(g, "rvso", 1024, 2048, 2600, ["#6a4a2c", "#b98a58", "#4d3520", "#c9a273", "#7d5a38"], 2, 7, 0.5, 20, 1100);
    speckle(g, "rvsp", 1024, 2048, 110, ["#b7a48a", "#8f8170", "#d0bfa2"], 3, 8, 0.8, 60, 1000);
    speckle(g, "rvsq", 1024, 2048, 700, ["#241810", "#6a4a2c"], 3, 10, 0.4, 1000, 2048);
    g.fillStyle = "#3f6a2c"; g.fillRect(0, 0, 1024, 7);
  }, repeat);
}

/** the stair profile as (u, y) points from the entrance down to the tank's floor */
function profile(): [number, number][] {
  const pts: [number, number][] = [[0, 0]];
  for (const [u0, lv, n] of FLIGHTS) {
    pts.push([u0, -lv * RV.H]);
    for (let i = 0; i < n; i++) pts.push([u0 + i * RV.tread, -lv * RV.H - (i + 1) * RV.rise], [u0 + (i + 1) * RV.tread, -lv * RV.H - (i + 1) * RV.rise]);
  }
  pts.push([RV.len, -RV.levels * RV.H]);
  return pts;
}

/** the cut faces: the long one through the pit's middle (facing +x) and the one in front of the entrance (facing +z) */
const Section: React.FC = () => {
  const wb = -28, w0 = RV.wellU - RV.wellR, w1 = RV.wellU + RV.wellR, lin = 0.9;
  const soil = geo("soil", () => {
    const s = new THREE.Shape();
    s.moveTo(CUT.u0, 0);
    for (const [u, y] of profile()) s.lineTo(u, y - lin);
    s.lineTo(w0 - lin, -RV.levels * RV.H - lin); s.lineTo(w0 - lin, wb - lin); s.lineTo(w1 + lin, wb - lin); s.lineTo(w1 + lin, 0);
    s.lineTo(CUT.u1, 0); s.lineTo(CUT.u1, CUT.deep); s.lineTo(CUT.u0, CUT.deep); s.closePath();
    return new THREE.ShapeGeometry(s);
  });
  // the masonry in section: the steps' stone, the wall between tank and well, the well's lining
  const stoneCut = geo("stonecut", () => {
    const s = new THREE.Shape(), pr = profile();
    s.moveTo(0, 0);
    for (const [u, y] of pr) s.lineTo(u, y);
    s.lineTo(RV.len, 0); s.lineTo(w0, 0); s.lineTo(w0, wb); s.lineTo(w1, wb); s.lineTo(w1, 0); s.lineTo(w1 + lin, 0);
    s.lineTo(w1 + lin, wb - lin); s.lineTo(w0 - lin, wb - lin); s.lineTo(w0 - lin, -RV.levels * RV.H - lin);
    for (const [u, y] of [...pr].reverse()) s.lineTo(u, y - lin);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  });
  const earth = mat("rvsoil", () => new THREE.MeshStandardMaterial({ map: soilTex([1 / 52, 1 / 130]), roughness: 1, metalness: 0 }));
  const earth2 = mat("rvsoil2", () => { const t = soilTex([1 / 52, 1 / 130]).clone(); t.repeat.set(-CUT.west / 52, 1); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0 }); });
  return (
    <>
      <mesh rotation-y={Math.PI / 2} position={[0, 0, RV.Z0]} geometry={soil} material={earth} receiveShadow />
      <mesh rotation-y={Math.PI / 2} position={[0.01, 0, RV.Z0]} geometry={stoneCut} material={flat("#e3c9a0", 0.95)} receiveShadow />
      <mesh rotation-y={Math.PI / 2} position={[0.02, (wb - 23.5) / 2, zOf(RV.wellU)]} material={flat("#2f5f4c", 0.3)}><planeGeometry args={[2 * RV.wellR, 28 - 23.5]} /></mesh>
      <mesh rotation-y={Math.PI / 2} position={[0, CUT.deep - 150, zOf((CUT.u0 + CUT.u1) / 2)]} material={flat("#33231a", 1)}><planeGeometry args={[CUT.u1 - CUT.u0, 300]} /></mesh>
      <mesh position={[CUT.west / 2, CUT.deep - 150, zOf(CUT.u0)]} material={flat("#33231a", 1)}><planeGeometry args={[-CUT.west, 300]} /></mesh>
      <mesh position={[CUT.west / 2, CUT.deep / 2, zOf(CUT.u0)]} material={earth2} receiveShadow><planeGeometry args={[-CUT.west, -CUT.deep]} /></mesh>
    </>
  );
};

const Trees: React.FC = () => {
  const { trunks, crowns, dark } = useMemo(() => {
    const trunks: Item[] = [], crowns: Item[] = [], dark: Item[] = [];
    for (let i = 0; i < 520; i++) {
      const far = i > 50;
      const x = -4 - random(`rvtx${i}`) * (far ? 560 : 120), z = far ? zOf(82 + random(`rvtz${i}`) ** 1.5 * 520) : zOf(-10 + random(`rvtz${i}`) * 90);
      if (!far && x > -24) continue;
      const s = 0.8 + random(`rvts${i}`) * 0.7, hgt = 3.2 * s;
      trunks.push({ p: [x, hgt / 2, z], s: [0.5 * s, hgt, 0.5 * s] });
      for (let k = 0; k < 4; k++) {
        const r = (2.4 + random(`rvtr${i}-${k}`) * 1.6) * s;
        (k % 2 ? crowns : dark).push({ p: [x + (random(`rvta${i}-${k}`) - 0.5) * 3.4 * s, hgt + r * 0.55 + random(`rvtb${i}-${k}`) * 1.6, z + (random(`rvtc${i}-${k}`) - 0.5) * 3.4 * s], s: [r, r * 0.8, r] });
      }
    }
    return { trunks, crowns, dark };
  }, []);
  const ball = geo("ball", () => new THREE.IcosahedronGeometry(1, 2));
  const cyl = geo("trunk", () => new THREE.CylinderGeometry(0.4, 0.55, 1, 8));
  return (
    <>
      <Inst geo={cyl} material={flat("#5b4532")} items={trunks} />
      <Inst geo={ball} material={flat("#4f8a3a")} items={crowns} />
      <Inst geo={ball} material={flat("#3c6f30")} items={dark} />
    </>
  );
};

const Ground: React.FC = () => {
  const paving = mat("rvpave", () => { const t = stoneTex([1, 1]).clone(); t.repeat.set(1 / 3, 1 / 3); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, color: "#f3ead8" }); });
  const posts = useMemo(() => {
    const out: Item[] = [];
    for (let u = 1; u <= RV.len; u += 2.5) out.push({ p: [-(RV.W + 1.2), 0.6, zOf(u)], s: [0.1, 1.05, 0.1] });
    return out;
  }, []);
  const L = RV.len;
  return (
    <>
      <Lawn x0={CUT.west} x1={-RV.W - 1.6} u0={CUT.u0} u1={CUT.u1} />
      <Lawn x0={-RV.W - 1.6} x1={0} u0={CUT.u0} u1={-5} />
      <Lawn x0={-RV.W - 1.6} x1={0} u0={RV.wellU + RV.wellR + 2.2} u1={CUT.u1} />
      {/* the paved walk round the pit, a little over the lawn */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.07, 0]} geometry={walkGeo(-RV.W - 1.6, -RV.Z0 - 5, RV.wellU + RV.wellR + 2.2 - RV.Z0)} material={paving} receiveShadow />
      {/* the path to the entrance and a cross path behind the well */}
      <mesh rotation-x={-Math.PI / 2} position={[-1.4, 0.05, zOf(-10.5)]} material={paving} receiveShadow><planeGeometry args={[2.8, 11]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-60, 0.05, zOf(RV.wellU + RV.wellR + 12)]} material={paving} receiveShadow><planeGeometry args={[120, 3]} /></mesh>
      {/* a railing along the long side */}
      <Inst geo={BOX()} material={flat("#3d3a36", 0.6)} items={posts} />
      {[0.55, 1.1].map((y) => (
        <mesh key={y} position={[-(RV.W + 1.2), y, zOf(L / 2)]} material={flat("#3d3a36", 0.6)} castShadow><boxGeometry args={[0.07, 0.07, L]} /></mesh>
      ))}
      <Section />
      <Trees />
    </>
  );
};

// ---- people ----------------------------------------------------------------------------------------------

const SHIRTS = ["#d8452e", "#f0b429", "#2f6fb0", "#e8e4da", "#c23a7a", "#2f8f6b", "#ef7f2a", "#7a4fb3"];
const People: React.FC = () => {
  const spots: [number, number, number, boolean][] = [
    // x, u, yaw, saree (on the steps and landings)
    [-3.2, 1.6, 1.6, false], [-2.2, 2.2, 1.5, true], [-1.4, 3.4, 1.7, false], [-5.2, 7.6, -1.2, true], [-6.6, 6.2, 1.4, false],
    [-1.2, 11.5, 1.6, false], [-2.1, 12.2, 1.5, true], [-4.4, 14.5, -1.5, false], [-1.4, 16.8, 1.6, true], [-3.2, 18.2, 1.6, false],
    [-1.6, 20.4, 0.4, true], [-1.2, 26.4, 1.6, false], [-3.4, 29.2, -1.6, true], [-1.3, 31.8, 1.5, false],
    [-1.8, 38.6, 1.6, true], [-1.2, 41.2, 1.6, false], [-2.6, 44.5, 1.4, false], [-1.5, 47.6, 0.2, false],
  ];
  const lawn: [number, number, number, boolean][] = [
    [-12.6, 6, 0, false], [-12.4, 7.2, 0.2, true], [-13, 20, 0.1, false], [-12.7, 33, 0.1, false], [-12.5, 44, 0.2, true],
    [-1.2, -6, 1.6, false], [-2.3, -7.5, 1.5, true], [-1.6, -12, -1.5, false], [-18, 14, 0.3, true], [-7, 65.5, -1.2, true], [-3, 66.5, -1.6, false],
  ];
  return (
    <>
      {spots.map(([x, u, yaw, saree], i) => (
        <Human key={i} at={rv(x, u)} yaw={yaw} saree={saree} shirt={SHIRTS[i % SHIRTS.length]!} pants={saree ? SHIRTS[(i + 3) % SHIRTS.length]! : "#2e3440"} stride={i % 3 ? 0.5 : 0} />
      ))}
      {lawn.map(([x, u, yaw, saree], i) => (
        <Human key={`l${i}`} at={[x, 0.06, zOf(u)]} yaw={yaw} saree={saree} shirt={SHIRTS[(i + 4) % SHIRTS.length]!} pants={saree ? SHIRTS[(i + 1) % SHIRTS.length]! : "#39424e"} stride={i % 2 ? 0.4 : 0} />
      ))}
    </>
  );
};

export const RaniKiVav: React.FC = () => (
  <>
    <Ground />
    <Walls />
    <Steps />
    <Pavilions />
    <WellShaft />
    <People />
  </>
);
