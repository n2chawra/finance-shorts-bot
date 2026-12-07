// The West, Texas world (1 unit ≈ 10 ft; north is -z, east is +x). The West Fertilizer Company sits at the origin on
// the town's north edge: the long wood-framed fertilizer building (north-south, its seed room and elevator cupola at
// the north end), grain silos to the west, the two anhydrous ammonia tanks and the liquid fertilizer tanks to the south,
// the office, the railway along its east side with a hopper car on the siding. The town spreads south and west: the
// apartment complex (about 45 units west), the nursing home, the intermediate school (about 55 units south-west), the
// park to the north-east, the high school far to the south-east. `era` (a year) shows what had been built by then.
// Pure functions of the frame; no figures here (the beats bring them from params.fig).
import React, { useMemo } from "react";
import { glow, rnd, Smoke, type V3 } from "../../three/index";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const sh = { castShadow: true, receiveShadow: true } as const;
export const RED = "#ff3b30", AMBER = "#ffc94a", HOT = "#ff7a1a";
export function mixHex(a: string, b: string, k: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((x, i) => Math.round(x + (pb[i]! - x) * clamp01(k)).toString(16).padStart(2, "0")).join("")}`;
}

// minimal shapes of three's objects (the video's code may not import three itself)
type Vec = { set: (x: number, y: number, z: number) => Vec; setScalar: (v: number) => Vec };
type Mat = { compose: (p: Vec, q: unknown, s: Vec) => Mat };
type Inst = { matrix: Mat & { clone: () => Mat }; position: Vec & { clone: () => Vec }; scale: Vec & { clone: () => Vec }; quaternion: { clone: () => { setFromEuler: (e: unknown) => unknown } }; rotation: { clone: () => { set: (x: number, y: number, z: number) => unknown } };
  setMatrixAt: (i: number, m: Mat) => void; instanceMatrix: { needsUpdate: boolean } };
type Geo = { attributes: { position?: { count: number; getX: (i: number) => number; getY: (i: number) => number; setZ: (i: number, v: number) => void; needsUpdate: boolean; constructor: new (a: Float32Array, n: number) => unknown } }; setAttribute: (n: string, a: unknown) => void; computeVertexNormals: () => void };
/** place instance i (position, euler rotation, scale x/y/z) using clones of the mesh's own math objects */
function placer(m: Inst) {
  const M = m.matrix.clone(), P = m.position.clone(), S = m.scale.clone(), Q = m.quaternion.clone(), E = m.rotation.clone();
  return (i: number, x: number, y: number, z: number, ry: number, sx: number, sy: number, sz: number, rx = 0, rz = 0) => {
    P.set(x, y, z); S.set(sx, sy, sz); E.set(rx, ry, rz); Q.setFromEuler(E); M.compose(P, Q, S); m.setMatrixAt(i, M);
  };
}

// ---------------------------------------------------------------- the map of the place
/** where things are (world units): what the beats point the camera and the labels at */
export const AT: Record<string, V3> = {
  shed: [0, 3, -1], pile: [0, 1.6, -3.2], bin: [0, 1.6, -3.2], cupola: [0, 7, -6], door: [2.4, 1, -7.6], roof: [0, 4, -6.5],
  silos: [-9, 6, -7], tanks: [2.5, 1.4, 11], liquid: [-3, 1.5, 12], office: [-8, 1.5, 6], railcar: [12.5, 1.2, -4],
  apts: [-46, 2.2, -3], nursing: [-56, 1.3, 15], school: [-40, 1.8, 44], hs: [56, 2, 110], park: [26, 0.5, -16],
  ems: [-26, 1.2, 24], sidedoor: [3.0, 0.3, 1.5], station: [-22, 1.4, 74], hydrant: [62, 0.4, 126], highway: [-122, 0.3, 40], north: [0, 1, -120],
  seed: [0, 1.0, -7.2], twine: [-1.8, 1.0, -6.6], conveyor: [1.6, 3.0, 1], pipes: [0.6, 3.6, -3.4], walls: [3.0, 2, 2], water: [-70, 9, 70],
};
export const PLANT: V3 = [0, 0, 0];
export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);

// reserved lots: [cx, cz, half-width, half-depth] (no houses there)
const LOTS: [number, number, number, number][] = [
  [0, 2, 17, 19], [13, 0, 3, 200], [-46, -3, 10, 6], [-56, 15, 10, 7], [-40, 46, 13, 11], [56, 112, 16, 12], [80, 124, 10, 16], [26, -16, 9, 8],
  [-26, 24, 5, 4], [-22, 74, 6, 5], [-70, 70, 4, 4], [-122, 40, 6, 300],
];
const inLot = (x: number, z: number, pad = 1.5) => LOTS.some(([cx, cz, hw, hd]) => Math.abs(x - cx) < hw + pad && Math.abs(z - cz) < hd + pad);

type House = { x: number; z: number; yaw: number; w: number; d: number; h: number; year: number; c: number };
/** every house in town: blocks between the streets, older to the south, the 1972 homes by the nursing home */
export function useHouses(): House[] {
  return useMemo(() => {
    const out: House[] = [];
    for (let bx = -110; bx < 70; bx += 20) for (let bz = -30; bz < 170; bz += 20) {
      for (let k = 0; k < 6; k++) {
        const x = bx + 4 + (k % 3) * 6 + (rnd("hx", bx * 31 + bz + k) - 0.5) * 1.2;
        const z = bz + (k < 3 ? 4 : 15) + (rnd("hz", bx + bz * 7 + k) - 0.5) * 1.0;
        if (inLot(x, z)) continue;
        if (z < 22 && x > -30) continue;                       // the fields round the plant stay open
        if (z < -22) continue;
        if (Math.abs(x) < 26 && z < 30) continue;
        const old = z >= 70, near72 = x > -78 && x < -32 && z > -18 && z < 36;
        const year = old ? 1900 : near72 ? 1972 : 1990;
        if (rnd("skip", bx * 13 + bz * 3 + k) < (old ? 0.08 : 0.2)) continue;
        out.push({ x, z, yaw: (k < 3 ? 0 : Math.PI) + (rnd("hy", k + bx) - 0.5) * 0.08, w: 3.0 + rnd("hw", bx + k) * 1.2, d: 2.4 + rnd("hd", bz + k) * 0.8, h: 1.1 + rnd("hh", bx * bz + k) * 0.4, year, c: Math.floor(rnd("hc", bx * 3 + bz + k * 5) * 5) });
      }
    }
    return out;
  }, []);
}

const WALLS = ["#d8cdb8", "#bfb39d", "#e4ddd0", "#a89c88", "#c9b79a"], ROOFS = ["#4a4642", "#5e5045", "#3c3e42"];

/** Houses: instanced bodies (five wall colours) and pyramid roofs. `era` hides those not built yet; `grow` (0..1)
 * raises the houses built after `from` one by one; `hit` (blast centre already passed by the wave out to radius
 * `wave`) darkens walls and strips roofs within `dmg` units. */
export const Houses: React.FC<{ era?: number; from?: number; grow?: number; wave?: number; dmg?: number }> = ({ era = 2013, from = 2013, grow = 1, wave = 0, dmg = 0 }) => {
  const hs = useHouses();
  const bodies = [React.useRef<Inst>(null), React.useRef<Inst>(null), React.useRef<Inst>(null), React.useRef<Inst>(null), React.useRef<Inst>(null)];
  const roofs = [React.useRef<Inst>(null), React.useRef<Inst>(null), React.useRef<Inst>(null)];
  const counts = WALLS.map((_, c) => hs.filter((h) => h.c === c).length);
  const rc = ROOFS.map((_, c) => hs.filter((h) => h.c % 3 === c).length);
  React.useLayoutEffect(() => {
    const puts = bodies.map((r) => (r.current ? placer(r.current) : null));
    const rputs = roofs.map((r) => (r.current ? placer(r.current) : null));
    const idx = [0, 0, 0, 0, 0], ridx = [0, 0, 0];
    const maxD = 160;
    for (const h of hs) {
      let s = h.year <= era ? 1 : 0;
      if (h.year > from && h.year <= era) {
        const order = clamp01(1 - (Math.hypot(h.x, h.z) - 25) / maxD);      // nearer the plant last: the town comes to it
        s = clamp01(grow * 1.8 - (1 - order) * 0.8);
      }
      const d = Math.hypot(h.x, h.z);
      const hit = wave > d && d < dmg ? 1 : 0;
      const sy = Math.max(0.0001, s);
      puts[h.c]?.(idx[h.c]!++, h.x, (h.h * sy) / 2, h.z, h.yaw, h.w, h.h * sy, h.d, hit ? (rnd("tl", h.x) - 0.5) * 0.08 : 0, 0);
      const roofGone = hit && rnd("rg", h.x + h.z) < 0.6 ? 0.0001 : 1;
      rputs[h.c % 3]?.(ridx[h.c % 3]!++, h.x, h.h * sy + 0.55 * sy * roofGone, h.z, h.yaw + Math.PI / 4, (h.w * 0.78) * roofGone, 1.1 * sy * roofGone, (h.d * 0.78) * roofGone);
    }
    bodies.forEach((r) => { if (r.current) r.current.instanceMatrix.needsUpdate = true; });
    roofs.forEach((r) => { if (r.current) r.current.instanceMatrix.needsUpdate = true; });
  });
  return (
    <group>
      {WALLS.map((c, i) => (
        <instancedMesh key={`b${i}`} ref={bodies[i] as never} args={[undefined, undefined, Math.max(1, counts[i]!)]} castShadow receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={dmg > 0 && wave > 0 ? mixHex(c, "#3a332c", 0.25) : c} roughness={0.85} />
        </instancedMesh>
      ))}
      {ROOFS.map((c, i) => (
        <instancedMesh key={`r${i}`} ref={roofs[i] as never} args={[undefined, undefined, Math.max(1, rc[i]!)]} castShadow receiveShadow>
          <coneGeometry args={[0.71, 1, 4]} />
          <meshStandardMaterial color={c} roughness={0.8} />
        </instancedMesh>
      ))}
    </group>
  );
};

/** trees along the streets and the field edges (instanced crowns on trunks) */
export const Trees: React.FC<{ era?: number }> = ({ era = 2013 }) => {
  const crowns = React.useRef<Inst>(null), trunks = React.useRef<Inst>(null);
  const pts = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let i = 0; i < 420; i++) {
      const x = -140 + rnd("tx", i) * 230, z = -60 + rnd("tz", i) * 230;
      if (inLot(x, z, 2) || (Math.abs(x) < 28 && z < 26 && z > -22)) continue;
      const inTown = z > -22 && x > -112 && x < 70;
      if (!inTown && rnd("tf", i) > 0.25) continue;
      out.push([x, z, 0.9 + rnd("ts", i) * 0.9]);
    }
    return out;
  }, []);
  React.useLayoutEffect(() => {
    const c = crowns.current, t = trunks.current; if (!c || !t) return;
    const pc = placer(c), pt = placer(t);
    pts.forEach(([x, z, s], i) => {
      const show = era >= 1990 || z > 60 || x < -110 ? 1 : 0.0001;
      pc(i, x, 1.5 * s, z, 0, 1.4 * s * show, 1.2 * s * show, 1.4 * s * show);
      pt(i, x, 0.6 * s, z, 0, 0.18 * show, 1.2 * s * show, 0.18 * show);
    });
    c.instanceMatrix.needsUpdate = true; t.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={crowns as never} args={[undefined, undefined, Math.max(1, pts.length)]} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#4f6a35" roughness={0.95} flatShading /></instancedMesh>
      <instancedMesh ref={trunks as never} args={[undefined, undefined, Math.max(1, pts.length)]} castShadow><cylinderGeometry args={[1, 1, 1, 6]} /><meshStandardMaterial color="#5a4632" roughness={1} /></instancedMesh>
    </group>
  );
};

// ---------------------------------------------------------------- the ground
function groundColor(x: number, z: number): [number, number, number] {
  const n = 0.5 + 0.5 * Math.sin(x * 0.11 + z * 0.07) * Math.cos(z * 0.13 - x * 0.05);
  const town = z > -22 && x > -112 && x < 70;
  const plant = Math.abs(x) < 17 && Math.abs(z - 2) < 19;
  if (plant) return [0.24 + 0.04 * n, 0.22 + 0.04 * n, 0.18];                                      // gravel yard
  if (town) return [0.20 + 0.05 * n, 0.30 + 0.05 * n, 0.13];                                      // lawns
  // fields: crop strips in blocks
  const fx = Math.floor((x + 400) / 48), fz = Math.floor((z + 400) / 40);
  const kind = Math.floor(rnd("fld", fx * 31 + fz) * 3);
  const rows = 0.82 + 0.18 * (Math.sin((kind === 1 ? x : z) * 2.2) > 0 ? 1 : 0);
  if (kind === 0) return [0.30 * rows, 0.40 * rows, 0.16 * rows];
  if (kind === 1) return [0.44 * rows, 0.38 * rows, 0.22 * rows];
  return [0.36 * rows, 0.46 * rows, 0.20 * rows];
}

/** the ground: fields, lawns and the gravel yard; `crater` (0..1) sinks the bowl where the bin stood */
export const Ground: React.FC<{ crater?: number }> = ({ crater = 0 }) => {
  const ref = React.useRef<Geo>(null);
  const mref = React.useRef<{ needsUpdate: boolean }>(null);
  React.useLayoutEffect(() => {
    const g = ref.current; if (!g) return;
    const pos = g.attributes.position!;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = -pos.getY(i) + 40;
      const r = Math.hypot(x - AT.pile![0], z - AT.pile![2]);
      const bowl = crater > 0 && r < 4.6 ? -crater * 0.8 * Math.cos((Math.min(r, 3.75) / 3.75) * Math.PI / 2) ** 1.4 : 0;
      const rim = crater > 0 && r > 3.4 && r < 5.4 ? crater * 0.18 * Math.sin(((r - 3.4) / 2) * Math.PI) : 0;
      pos.setZ(i, bowl + rim);
      let c = groundColor(x, z);
      if (crater > 0 && r < 9) { const k = crater * (1 - r / 9); c = [c[0] * (1 - k) + 0.16 * k, c[1] * (1 - k) + 0.13 * k, c[2] * (1 - k) + 0.1 * k]; }
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    }
    pos.needsUpdate = true;
    g.setAttribute("color", new pos.constructor(col, 3));
    g.computeVertexNormals();
    if (mref.current) mref.current.needsUpdate = true;
  }, [crater]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 40]} receiveShadow>
      <planeGeometry ref={ref as never} args={[700, 560, 350, 280]} />
      <meshStandardMaterial ref={mref as never} vertexColors roughness={0.97} metalness={0} />
    </mesh>
  );
};

/** streets, the highway and the plant's road */
export const Roads: React.FC = () => {
  const rows: React.ReactNode[] = [];
  for (let z = -30; z <= 170; z += 20) rows.push(<mesh key={`ew${z}`} position={[-22, 0.03, z - 0.5]} receiveShadow><boxGeometry args={[184, 0.04, 1.6]} /><meshStandardMaterial color="#34322f" roughness={0.9} /></mesh>);
  for (let x = -110; x <= 70; x += 20) rows.push(<mesh key={`ns${x}`} position={[x - 0.5, 0.03, x > -30 && x < 30 ? 95 : 70]} receiveShadow><boxGeometry args={[1.6, 0.04, x > -30 && x < 30 ? 150 : 200]} /><meshStandardMaterial color="#34322f" roughness={0.9} /></mesh>);
  return (
    <group>
      {rows}
      {/* the highway (two carriageways) on the town's west side */}
      {[-124, -119].map((x) => <mesh key={x} position={[x, 0.04, 40]} receiveShadow><boxGeometry args={[4, 0.05, 560]} /><meshStandardMaterial color="#3d3b38" roughness={0.85} /></mesh>)}
      {Array.from({ length: 40 }, (_, i) => <mesh key={`ln${i}`} position={[-124, 0.07, -240 + i * 14]}><boxGeometry args={[0.15, 0.02, 4]} /><meshStandardMaterial color="#e8e2c8" roughness={0.6} /></mesh>)}
      {/* the plant's road, from the town to the yard */}
      <mesh position={[6, 0.035, 30]} receiveShadow><boxGeometry args={[1.8, 0.04, 60]} /><meshStandardMaterial color="#4a4540" roughness={0.95} /></mesh>
    </group>
  );
};

/** the railway along the plant's east side, with the siding */
export const Railway: React.FC = () => {
  const n = 160;
  const ref = React.useRef<Inst>(null);
  React.useLayoutEffect(() => {
    const m = ref.current; if (!m) return; const put = placer(m);
    for (let i = 0; i < n; i++) put(i, 14, 0.05, -240 + i * 3, 0, 1.5, 0.08, 0.25);
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh position={[14, 0.02, 0]} receiveShadow><boxGeometry args={[2.6, 0.06, 480]} /><meshStandardMaterial color="#5d5650" roughness={1} /></mesh>
      <instancedMesh ref={ref as never} args={[undefined, undefined, n]} receiveShadow><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#3e352c" roughness={0.95} /></instancedMesh>
      {[-0.45, 0.45].map((dx) => <mesh key={dx} position={[14 + dx, 0.13, 0]} castShadow><boxGeometry args={[0.1, 0.1, 480]} /><meshStandardMaterial color="#8a8b8e" metalness={0.8} roughness={0.35} /></mesh>)}
      {[-0.45, 0.45].map((dx) => <mesh key={`s${dx}`} position={[11.2 + dx, 0.13, -4]} castShadow><boxGeometry args={[0.1, 0.1, 30]} /><meshStandardMaterial color="#8a8b8e" metalness={0.8} roughness={0.35} /></mesh>)}
    </group>
  );
};

/** the hopper railcar of fertilizer on the siding; `over` (0..1) tips it onto its side */
export const Railcar: React.FC<{ over?: number }> = ({ over = 0 }) => (
  <group position={[11.2 + over * 1.3, 0, -4]} rotation={[0, 0, -over * Math.PI / 2 * 0.95]}>
    <group position={[0, 0.25, 0]}>
      <mesh position={[0, 0.95, 0]} {...sh}><boxGeometry args={[1.25, 1.3, 5.4]} /><meshStandardMaterial color="#8b8f93" metalness={0.45} roughness={0.55} /></mesh>
      {[-1.6, 0, 1.6].map((z) => <mesh key={z} position={[0, 0.25, z]} rotation={[Math.PI, 0, 0]} {...sh}><coneGeometry args={[0.55, 0.6, 4]} /><meshStandardMaterial color="#7a7e82" metalness={0.45} roughness={0.55} /></mesh>)}
      {[-2.0, 2.0].map((z) => <mesh key={`w${z}`} position={[0, -0.05, z]} castShadow><boxGeometry args={[1.0, 0.35, 0.9]} /><meshStandardMaterial color="#26282a" roughness={0.7} /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={`r${i}`} position={[0.63, 1.0, -2.3 + i * 0.92]}><boxGeometry args={[0.02, 1.2, 0.06]} /><meshStandardMaterial color="#6d7175" metalness={0.5} roughness={0.5} /></mesh>)}
    </group>
  </group>
);

// ---------------------------------------------------------------- the fertilizer building
const WOOD = "#8b7457", WOOD_D = "#6e5a43", PLY = "#c9a56b", TIN = "#8d9194", SHINGLE = "#3b3533";
const BX = 3, BZ0 = -8.5, BZ1 = 6, WALL = 3.2, PEAK = 4.6, SEED_Z = -5.5;
const siding = (n: number, w: number, h: number) => Array.from({ length: n }, (_, i) => -w / 2 + (i + 0.5) * (w / n));

export type ShedState = {
  cut?: number;          // 0..1: the roof lifts away and the east wall drops (the cutaway)
  burn?: number;         // 0..1: charring of the north end (fire spread)
  dirty?: number;        // 0..1: soot on the pile (grey) …
  hot?: number;          // … and its surface glowing red
  glowBins?: number; glowFrame?: number; fuel?: Record<string, number>;   // amber highlights (w-bins, w-near)
  shingle?: number;      // the asphalt roof glowing at its edge
  clearRing?: number;    // c-texas: the ring of clear floor round the bin
  moveOut?: number;      // c-texas: seed sacks slide outside the ring
  gone?: number;         // the blast: the building is gone
  loader?: number;       // s-cold: the loader's bucket knocks the pile (0..1 → in and back)
};

/** The fertilizer building: wood frame, board siding, metal roof over the main hall and asphalt shingles over the seed
 * room, the elevator tower with its cupola; inside, the tall main plywood bin of white ammonium nitrate at the north
 * end, the open-fronted plywood bins along the west wall, the seed room's pallets, the overhead conveyor and the PVC
 * pipes from the cupola. */
export const Shed: React.FC<ShedState & { f: number }> = ({ f, cut = 0, burn = 0, dirty = 0, hot = 0, glowBins = 0, glowFrame = 0, fuel = {}, shingle = 0, clearRing = 0, moveOut = 0, gone = 0, loader = 0 }) => {
  if (gone >= 1) return null;
  const roofLift = smooth(cut) * 9, eastDrop = smooth(cut);
  const char = (c: string, k: number) => mixHex(c, "#1d1814", k);
  const amber = (k: number) => (k > 0.02 ? { emissive: AMBER, emissiveIntensity: 0.9 * k } : {});
  const pileColor = mixHex(mixHex("#f1f0ea", "#4b4744", dirty * 0.75), "#ff4a1a", hot * 0.6);
  const W = BX * 2, L = BZ1 - BZ0, cz = (BZ0 + BZ1) / 2;
  return (
    <group>
      {/* concrete floor on its raised slab */}
      <mesh position={[0, 0.15, cz]} {...sh}><boxGeometry args={[W + 0.2, 0.3, L + 0.2]} /><meshStandardMaterial color="#9c9890" roughness={0.9} /></mesh>
      {/* west wall: board siding */}
      <group>
        {siding(18, L, WALL).map((z, i) => <mesh key={`ww${i}`} position={[-BX, 0.3 + WALL / 2, cz + z]} {...sh}><boxGeometry args={[0.16, WALL, L / 18 - 0.03]} /><meshStandardMaterial color={char(i % 3 ? WOOD : WOOD_D, burn * clamp01((-(cz + z) - 2) / 6))} roughness={0.92} {...amber(glowFrame)} /></mesh>)}
      </group>
      {/* east wall, dropping away in the cutaway */}
      <group position={[BX, 0.3, 0]} rotation={[0, 0, -eastDrop * Math.PI / 2 * 0.98]}>
        {eastDrop < 0.97 && siding(18, L, WALL).map((z, i) => <mesh key={`we${i}`} position={[0, WALL / 2, cz + z]} {...sh}><boxGeometry args={[0.16, WALL, L / 18 - 0.03]} /><meshStandardMaterial color={char(i % 2 ? WOOD : WOOD_D, burn * clamp01((-(cz + z) - 2) / 6))} roughness={0.92} {...amber(glowFrame)} /></mesh>)}
        {/* the north-east doorway */}
        {eastDrop < 0.97 && <mesh position={[0.09, 1.0, BZ0 + 1.1]}><boxGeometry args={[0.04, 1.9, 1.3]} /><meshStandardMaterial color={burn > 0.2 ? HOT : "#1a1612"} emissive={burn > 0.2 ? HOT : "#000000"} emissiveIntensity={1.5 * burn} roughness={0.9} /></mesh>}
      </group>
      {/* gable ends */}
      {[BZ0, BZ1].map((z) => (
        <mesh key={`g${z}`} position={[0, 0.3 + WALL / 2, z]} {...sh}><boxGeometry args={[W, WALL, 0.16]} /><meshStandardMaterial color={char(WOOD_D, z < 0 ? burn : 0)} roughness={0.92} {...amber(glowFrame)} /></mesh>
      ))}
      {/* wooden frame posts (the frame lights on w-bins) */}
      {cut > 0.3 && siding(7, L, 0).map((z, i) => [-BX + 0.2, BX - 0.2].map((x) => (
        <mesh key={`p${i}${x}`} position={[x, 0.3 + WALL / 2, cz + z]} castShadow><boxGeometry args={[0.22, WALL, 0.22]} /><meshStandardMaterial color="#7a5f3f" roughness={0.9} {...amber(glowFrame)} /></mesh>
      )))}
      {/* rafters (seen once the roof lifts) */}
      {cut > 0.3 && siding(9, L, 0).map((z, i) => [-1, 1].map((s) => (
        <mesh key={`r${i}${s}`} position={[s * BX / 2, 0.3 + WALL + (PEAK - WALL) / 2, cz + z]} rotation={[0, 0, -s * Math.atan2(PEAK - WALL, BX)]} castShadow>
          <boxGeometry args={[Math.hypot(BX, PEAK - WALL) + 0.2, 0.18, 0.14]} /><meshStandardMaterial color={char("#7a5f3f", burn * clamp01((-(cz + z) - 1) / 6))} roughness={0.9} {...amber(glowFrame)} />
        </mesh>
      )))}
      {/* the roof: tin over the hall, asphalt shingles over the seed room; lifts away in the cutaway */}
      <group position={[0, roofLift, 0]} visible={roofLift < 8.5}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * BX / 2, 0.3 + WALL + (PEAK - WALL) / 2, (SEED_Z + BZ1) / 2]} rotation={[0, 0, -s * Math.atan2(PEAK - WALL, BX)]} {...sh}>
              <boxGeometry args={[Math.hypot(BX, PEAK - WALL) + 0.35, 0.1, BZ1 - SEED_Z + 0.3]} /><meshStandardMaterial color={char(TIN, burn * 0.5)} metalness={0.55} roughness={0.5} />
            </mesh>
            <mesh position={[s * BX / 2, 0.3 + WALL + (PEAK - WALL) / 2 + 0.02, (BZ0 + SEED_Z) / 2]} rotation={[0, 0, -s * Math.atan2(PEAK - WALL, BX)]} {...sh}>
              <boxGeometry args={[Math.hypot(BX, PEAK - WALL) + 0.35, 0.14, SEED_Z - BZ0 + 0.3]} />
              <meshStandardMaterial color={char(SHINGLE, burn)} roughness={0.95} emissive={shingle > 0.02 || burn > 0.5 ? HOT : "#000000"} emissiveIntensity={0.7 * Math.max(shingle, (burn - 0.5) * 1.6)} />
            </mesh>
          </group>
        ))}
        {/* tin roof ribs */}
        {Array.from({ length: 10 }, (_, i) => [-1, 1].map((s) => <mesh key={`rb${i}${s}`} position={[s * (0.4 + (i % 5) * 0.55), 0.3 + WALL + (PEAK - WALL) * (1 - (0.4 + (i % 5) * 0.55) / BX) + 0.07, (SEED_Z + BZ1) / 2]} rotation={[0, 0, -s * Math.atan2(PEAK - WALL, BX)]}><boxGeometry args={[0.05, 0.05, BZ1 - SEED_Z]} /><meshStandardMaterial color="#a4a8ab" metalness={0.6} roughness={0.4} /></mesh>))}
      </group>
      {/* the elevator tower and its cupola (louvred vents at the top), over the north end */}
      <group position={[0, 0, -5]} visible={cut < 0.5}>
        <mesh position={[0, 4.4, 0]} {...sh}><boxGeometry args={[1.4, 3.4, 1.4]} /><meshStandardMaterial color={char("#8a8f92", burn * 0.6)} metalness={0.4} roughness={0.6} /></mesh>
        <mesh position={[0, 6.4, 0]} {...sh}><boxGeometry args={[1.7, 0.9, 1.7]} /><meshStandardMaterial color={char("#9da2a5", burn * 0.6)} metalness={0.4} roughness={0.55} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.86, 6.4, 0]}><boxGeometry args={[0.02, 0.5, 1.2]} /><meshStandardMaterial color="#1c1c1c" emissive={burn > 0.3 ? HOT : "#000000"} emissiveIntensity={2 * clamp01(burn - 0.3)} /></mesh>)}
        <mesh position={[0, 7.05, 0]} rotation={[0, Math.PI / 4, 0]} {...sh}><coneGeometry args={[1.35, 0.6, 4]} /><meshStandardMaterial color="#7d8285" metalness={0.5} roughness={0.5} /></mesh>
        {/* the conveyor up to the tower from the loading pit */}
        <mesh position={[4.3, 3.2, 1.0]} rotation={[0, 0, Math.atan2(5.6, 6.5)]} castShadow><boxGeometry args={[7.6, 0.35, 0.6]} /><meshStandardMaterial color="#5c5f62" metalness={0.5} roughness={0.6} /></mesh>
      </group>

      {/* ---------- inside ---------- */}
      {/* the main ammonium nitrate bin: tall plywood walls, the white pile inside it */}
      <group position={[AT.pile![0], 0.3, AT.pile![2]]}>
        {[[0, 1.5, -1.55, 3.4, 0.12], [0, 1.5, 1.55, 3.4, 0.12]].map(([x, y, z, w, d], i) => (
          <mesh key={`bw${i}`} position={[x!, y! * (WALL - 0.4) / 1.5 * 0.5 + 0.0, z!]} {...sh}><boxGeometry args={[w!, WALL - 0.4, d!]} /><meshStandardMaterial color={char(PLY, burn * 0.6 + hot * 0.4)} roughness={0.8} {...amber(glowBins)} /></mesh>
        ))}
        {[-1.7, 1.7].map((x) => <mesh key={`bs${x}`} position={[x, (WALL - 0.4) / 2, 0]} {...sh}><boxGeometry args={[0.12, WALL - 0.4, 3.2]} /><meshStandardMaterial color={char(PLY, burn * 0.6 + hot * 0.4)} roughness={0.8} {...amber(glowBins)} transparent={cut > 0.5 && x > 0} opacity={cut > 0.5 && x > 0 ? 0.25 : 1} /></mesh>)}
        {/* the pile: a long heap, about half the bin's height */}
        <mesh position={[0, 0.0, 0]} scale={[1.55, 1.25, 1.45]} castShadow receiveShadow>
          <sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={pileColor} roughness={0.75} emissive={hot > 0.02 ? "#ff3b1a" : "#000000"} emissiveIntensity={1.6 * hot * (0.85 + 0.15 * Math.sin(f / 3))} />
        </mesh>
        {/* prills glinting on its surface */}
        {hot < 0.5 && Array.from({ length: 40 }, (_, i) => {
          const a = rnd("pr", i) * Math.PI * 2, r = Math.sqrt(rnd("prr", i)) * 0.95;
          const x = Math.cos(a) * r * 1.5, z = Math.sin(a) * r * 1.4, y = 1.25 * Math.sqrt(Math.max(0, 1 - r * r)) + 0.02;
          return <mesh key={i} position={[x, y, z]} material={glow("#ffffff", (0.35 + 0.35 * Math.sin(f / 9 + i)) * (1 - dirty))}><sphereGeometry args={[0.035, 6, 4]} /></mesh>;
        })}
        {/* the clear ring of floor round the bin (the Texas rule's separation, c-texas) */}
        {clearRing > 0.01 && <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow("#7fd1ff", 0.85)}><ringGeometry args={[3 * clearRing - 0.12, 3 * clearRing, 64]} /></mesh>}
      </group>
      {/* the west wall's open-fronted bins of other fertilizers */}
      {[-0.5, 1.6, 3.7].map((z, i) => (
        <group key={`wb${i}`} position={[-2.3, 0.3, z]}>
          {[-1, 1].map((s) => <mesh key={s} position={[0, 0.55, s * 0.95]} {...sh}><boxGeometry args={[1.3, 1.1, 0.1]} /><meshStandardMaterial color={char(PLY, burn * 0.3)} roughness={0.8} {...amber(glowBins)} /></mesh>)}
          <mesh position={[-0.6, 0.55, 0]} {...sh}><boxGeometry args={[0.1, 1.1, 1.9]} /><meshStandardMaterial color={char(PLY, burn * 0.3)} roughness={0.8} {...amber(glowBins)} /></mesh>
          <mesh position={[-0.05, 0, 0]} scale={[0.6, 0.75, 0.8]} castShadow><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={["#b07a6a", "#d9d2c3", "#9a9a92"][i]} roughness={0.85} /></mesh>
        </group>
      ))}
      {/* the seed room's pallets: seed sacks and twine (slide out past the ring in c-texas) */}
      {Array.from({ length: 8 }, (_, i) => {
        const zinc = i % 3 === 1; // twine rolls on this pallet
        const k = zinc ? fuel.twine ?? 0 : fuel.seed ?? 0;
        const x = -2.2 + (i % 4) * 1.3 + moveOut * (i % 4 < 2 ? -0.6 : 0.6), z = -7.6 + Math.floor(i / 4) * 1.1 - moveOut * 1.1;
        return (
          <group key={`pl${i}`} position={[x, 0.3, z]}>
            <mesh position={[0, 0.06, 0]} castShadow><boxGeometry args={[1.0, 0.12, 0.9]} /><meshStandardMaterial color="#8a6a45" roughness={0.9} /></mesh>
            {[0, 1, 2].map((j) => <mesh key={j} position={[0, 0.25 + j * 0.24, 0]} castShadow><boxGeometry args={[0.92, 0.22, 0.82]} /><meshStandardMaterial color={zinc ? "#b89a62" : "#c8b48a"} roughness={0.95} {...amber(k)} /></mesh>)}
          </group>
        );
      })}
      {/* the overhead conveyor and the PVC pipes from the tower */}
      <mesh position={[1.5, 3.0, 0.5]} castShadow><boxGeometry args={[0.5, 0.18, 10.5]} /><meshStandardMaterial color="#3c3f42" roughness={0.6} metalness={0.3} {...amber(fuel.conveyor ?? 0)} /></mesh>
      {[[0.3, -0.25], [0.8, 0.3]].map(([x, tilt], i) => <mesh key={`pv${i}`} position={[x!, 3.3, -3.6]} rotation={[tilt!, 0, 0.35]} castShadow><cylinderGeometry args={[0.1, 0.1, 2.6, 10]} /><meshStandardMaterial color="#eceae2" roughness={0.5} {...amber(fuel.pipes ?? 0)} /></mesh>)}
      {/* the front-end loader in the hall (s-cold's knock) */}
      <group position={[0.6 + 0.6 * Math.sin(Math.PI * loader), 0.3, -0.8 - 0.5 * Math.sin(Math.PI * loader)]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.8, 0.6, 1.3]} /><meshStandardMaterial color="#d9a521" roughness={0.6} /></mesh>
        <mesh position={[0, 0.95, 0.15]} castShadow><boxGeometry args={[0.7, 0.5, 0.6]} /><meshStandardMaterial color="#2a2f33" roughness={0.3} metalness={0.3} /></mesh>
        <mesh position={[0, 0.35, 0.95]} castShadow><boxGeometry args={[0.95, 0.35, 0.35]} /><meshStandardMaterial color="#8d8a80" metalness={0.5} roughness={0.5} /></mesh>
        {[[-0.42, -0.4], [0.42, -0.4], [-0.42, 0.4], [0.42, 0.4]].map(([x, z], i) => <mesh key={i} position={[x!, 0.22, z!]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.22, 0.22, 0.16, 14]} /><meshStandardMaterial color="#1b1b1b" roughness={0.8} /></mesh>)}
      </group>
      {/* the loading pit outside */}
      <mesh position={[5.2, 0.05, 1]} receiveShadow><boxGeometry args={[1.8, 0.1, 1.8]} /><meshStandardMaterial color="#2c2a27" roughness={1} /></mesh>
    </group>
  );
};

/** the rest of the plant: grain silos, the office/chemical warehouse, the ammonia tanks, liquid tanks, scale house */
export const Plant: React.FC<{ gone?: number; ringTanks?: number; f: number; cloud?: number }> = ({ gone = 0, ringTanks = 0, f, cloud = 0 }) => (
  <group>
    {/* grain silos */}
    {[[-9.5, -9], [-9.5, -6.4], [-7.0, -9], [-7.0, -6.4]].map(([x, z], i) => (
      <group key={`s${i}`} position={[x!, 0, z!]} rotation={[0, 0, gone ? (i % 2 ? 0.05 : -0.04) : 0]}>
        <mesh position={[0, 3, 0]} {...sh}><cylinderGeometry args={[1.15, 1.15, 6, 24]} /><meshStandardMaterial color={gone ? "#7b7d7e" : "#b9bec2"} metalness={0.65} roughness={0.38} /></mesh>
        {Array.from({ length: 6 }, (_, j) => <mesh key={j} position={[0, 0.5 + j, 0]}><torusGeometry args={[1.16, 0.03, 6, 24]} /><meshStandardMaterial color="#8f9599" metalness={0.7} roughness={0.4} /></mesh>)}
        <mesh position={[0, 6.4, 0]} {...sh}><coneGeometry args={[1.25, 0.8, 24]} /><meshStandardMaterial color="#a6abaf" metalness={0.65} roughness={0.38} /></mesh>
      </group>
    ))}
    {/* the office / chemical warehouse (metal building) */}
    <group position={[-8, 0, 6]}>
      <mesh position={[0, 0.9, 0]} {...sh}><boxGeometry args={[4.2, 1.8, 5]} /><meshStandardMaterial color={gone ? "#6f6a62" : "#c4bfb2"} metalness={0.3} roughness={0.6} /></mesh>
      <mesh position={[0, 1.95, 0]} rotation={[0, 0, 0]} {...sh}><boxGeometry args={[4.5, 0.15, 5.3]} /><meshStandardMaterial color="#7b2f26" roughness={0.6} metalness={0.3} /></mesh>
      <mesh position={[2.12, 0.6, 1]}><boxGeometry args={[0.04, 1.2, 0.9]} /><meshStandardMaterial color="#3a3530" roughness={0.8} /></mesh>
    </group>
    {/* the two anhydrous ammonia pressure tanks on saddles */}
    {[10, 12.4].map((z, i) => (
      <group key={`t${i}`} position={[2.5, 0, z]}>
        <mesh position={[0, 1.0, 0]} rotation={[0, 0, Math.PI / 2]} {...sh}><capsuleGeometry args={[0.65, 3.2, 8, 20]} /><meshStandardMaterial color="#f1f1ee" metalness={0.25} roughness={0.35} /></mesh>
        {[-1.2, 1.2].map((x) => <mesh key={x} position={[x, 0.3, 0]} castShadow><boxGeometry args={[0.3, 0.6, 1.0]} /><meshStandardMaterial color="#7d7f80" roughness={0.7} /></mesh>)}
        <mesh position={[0.6, 1.75, 0]}><cylinderGeometry args={[0.07, 0.07, 0.25, 8]} /><meshStandardMaterial color="#c9a227" metalness={0.6} roughness={0.4} /></mesh>
      </group>
    ))}
    {ringTanks > 0.01 && <mesh position={[2.5, 0.08, 11.2]} rotation={[-Math.PI / 2, 0, 0]} material={glow("#7fd1ff", 0.9)}><ringGeometry args={[3.4 * ringTanks - 0.14, 3.4 * ringTanks, 64]} /></mesh>}
    {/* a schematic pale vapour cloud drifting from a valve (t-ammonia) */}
    {cloud > 0.01 && <Smoke frame={f} at={[3.1, 1.6, 10]} height={2} width={4} count={22} life={90} wind={[1.2, -0.2, 0.6]} color="#e9efe9" opacity={0.45 * cloud} seed="nh3" />}
    {/* liquid fertilizer tanks */}
    {[-4.2, -2.6, -1.0].map((x, i) => <mesh key={`lq${i}`} position={[x, 1.1, 12]} {...sh}><cylinderGeometry args={[0.62, 0.62, 2.2, 20]} /><meshStandardMaterial color={["#dcd6c6", "#c8d0cc", "#dcd6c6"][i]} roughness={0.5} metalness={0.2} /></mesh>)}
    {/* the scale house */}
    <mesh position={[0, 0.7, 17]} {...sh}><boxGeometry args={[2.2, 1.4, 1.8]} /><meshStandardMaterial color="#d3cbb8" roughness={0.8} /></mesh>
    {/* the fence line */}
    {Array.from({ length: 30 }, (_, i) => <mesh key={`fn${i}`} position={[-16 + i * 1.1, 0.5, 20.5]}><boxGeometry args={[0.05, 1, 0.05]} /><meshStandardMaterial color="#8d8f92" metalness={0.6} roughness={0.4} /></mesh>)}
  </group>
);

// ---------------------------------------------------------------- the town's buildings
const Windows: React.FC<{ w: number; h: number; z: number; rows: number; cols: number; lit?: number; dark?: number }> = ({ w, h, z, rows, cols, lit = 0, dark = 0 }) => (
  <group>
    {Array.from({ length: rows * cols }, (_, i) => {
      const r = Math.floor(i / cols), c = i % cols;
      const on = lit > 0 && rnd("win", i * 7 + Math.round(w * 10)) < 0.65;
      return <mesh key={i} position={[-w / 2 + (c + 0.5) * (w / cols), (r + 0.55) * (h / rows), z]}><boxGeometry args={[w / cols * 0.5, h / rows * 0.42, 0.04]} />
        <meshStandardMaterial color={dark ? "#141414" : on ? "#ffd889" : "#2a3138"} emissive={on && !dark ? "#ffb54d" : "#000000"} emissiveIntensity={on ? 0.9 * lit : 0} roughness={0.2} metalness={0.2} /></mesh>;
    })}
  </group>
);

/** a flat-roofed block with windows on both long sides; `wreck` (0..1) tears the roof open and darkens it */
const Block: React.FC<{ at: V3; size: V3; color: string; roof?: string; floors?: number; lit?: number; wreck?: number; glowK?: number; yaw?: number }> = ({ at, size, color, roof = "#5a5550", floors = 1, lit = 0, wreck = 0, glowK = 0 }) => {
  const [w, h, d] = size;
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]} {...sh}><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={mixHex(color, "#2e2924", wreck * 0.5)} roughness={0.85} emissive={glowK > 0.02 ? AMBER : "#000000"} emissiveIntensity={0.5 * glowK} /></mesh>
      {wreck < 0.5
        ? <mesh position={[0, h + 0.08, 0]} {...sh}><boxGeometry args={[w + 0.3, 0.16, d + 0.3]} /><meshStandardMaterial color={roof} roughness={0.8} /></mesh>
        : Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-w / 2 + (i + 0.5) * w / 6, h + 0.1 + (i % 2) * 0.2, (rnd("wr", i) - 0.5) * d * 0.6]} rotation={[(rnd("wx", i) - 0.5) * 0.9, 0, (rnd("wz", i) - 0.5) * 0.7]} castShadow><boxGeometry args={[w / 7, 0.12, d * 0.4]} /><meshStandardMaterial color="#4a4540" roughness={0.9} /></mesh>)}
      {[-1, 1].map((s) => <group key={s} position={[0, 0, 0]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}><Windows w={w * 0.92} h={h} z={d / 2 + 0.02} rows={floors} cols={Math.max(3, Math.round(w / 1.6))} lit={lit} dark={wreck > 0.5 ? 1 : 0} /></group>)}
    </group>
  );
};

/** the town's named buildings; `era` hides what wasn't built yet, `wave`/`wreck` damage the nearest */
export const TownBuildings: React.FC<{ era?: number; lit?: number; wreck?: number; glow?: Record<string, number>; f: number; kids?: number }> = ({ era = 2013, lit = 0, wreck = 0, glow: g = {} }) => (
  <group>
    {/* West Terrace apartments: two-storey blocks */}
    {era >= 1990 && [[-46, -6], [-46, 0.5]].map(([x, z], i) => <Block key={`ap${i}`} at={[x!, 0, z!]} size={[15, 2.2, 3.6]} color="#b0735a" roof="#4b4744" floors={2} lit={lit} wreck={wreck} glowK={g.apts ?? 0} />)}
    {/* the nursing home: a long single-storey H */}
    {era >= 1972 && <group>
      <Block at={[-56, 0, 12]} size={[16, 1.4, 3.4]} color="#d9cdb4" roof="#6a6660" lit={lit} wreck={wreck * 0.8} glowK={g.nursing ?? 0} />
      <Block at={[-56, 0, 18.5]} size={[16, 1.4, 3.4]} color="#d9cdb4" roof="#6a6660" lit={lit} wreck={wreck * 0.8} glowK={g.nursing ?? 0} />
      <Block at={[-56, 0, 15.2]} size={[3.4, 1.4, 4]} color="#cfc2a6" roof="#6a6660" lit={lit} wreck={wreck * 0.8} glowK={g.nursing ?? 0} />
    </group>}
    {/* the intermediate school, its gym and playground */}
    {era >= 1990 && <group>
      <Block at={[-42, 0, 42]} size={[18, 1.8, 6]} color="#c6a77e" roof="#5d5a55" lit={lit} wreck={wreck * 0.9} glowK={g.school ?? 0} />
      <Block at={[-34, 0, 49]} size={[7, 3, 6]} color="#b99a72" roof="#5d5a55" lit={lit * 0.5} wreck={wreck * 0.9} glowK={g.school ?? 0} />
      <mesh position={[-46, 0.03, 50]} receiveShadow><boxGeometry args={[9, 0.04, 6]} /><meshStandardMaterial color="#8a6e55" roughness={1} /></mesh>
      {[[-48, 49], [-44.5, 51]].map(([x, z], i) => <group key={i} position={[x!, 0, z!]}><mesh position={[0, 0.8, 0]} castShadow><boxGeometry args={[2.2, 0.1, 0.1]} /><meshStandardMaterial color="#d24b2a" metalness={0.4} roughness={0.5} /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[s, 0.4, 0]}><cylinderGeometry args={[0.05, 0.05, 0.8, 6]} /><meshStandardMaterial color="#d24b2a" /></mesh>)}</group>)}
    </group>}
    {/* the high school, its car park and football field */}
    {era >= 1972 && <group>
      <Block at={[56, 0, 110]} size={[24, 2.2, 9]} color="#c4a37a" roof="#5d5a55" lit={lit} wreck={wreck * 0.4} glowK={g.hs ?? 0} />
      <mesh position={[56, 0.03, 100]} receiveShadow><boxGeometry args={[24, 0.04, 8]} /><meshStandardMaterial color="#2e2d2b" roughness={0.9} /></mesh>
      <mesh position={[82, 0.03, 124]} receiveShadow><boxGeometry args={[12, 0.04, 28]} /><meshStandardMaterial color="#4c7a3a" roughness={0.95} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[82, 0.06, 112 + i * 4.8]}><boxGeometry args={[11, 0.02, 0.12]} /><meshStandardMaterial color="#f2f2ea" /></mesh>)}
    </group>}
    {/* the park: basketball court and playground */}
    {era >= 1990 && <group position={[26, 0, -16]}>
      <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[5.6, 0.05, 3.2]} /><meshStandardMaterial color="#6d7b86" roughness={0.8} /></mesh>
      {[-2.6, 2.6].map((x) => <group key={x} position={[x, 0, 0]}><mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 1.1, 6]} /><meshStandardMaterial color="#9a9da0" metalness={0.6} /></mesh><mesh position={[x > 0 ? -0.15 : 0.15, 1.1, 0]}><boxGeometry args={[0.04, 0.4, 0.6]} /><meshStandardMaterial color="#f0f0f0" /></mesh></group>)}
      <mesh position={[5, 0.6, 3.5]} castShadow><boxGeometry args={[2.2, 0.12, 0.12]} /><meshStandardMaterial color="#2f7fc1" metalness={0.4} /></mesh>
      <mesh position={[5, 0.3, 4.5]} rotation={[0.5, 0, 0]} castShadow><boxGeometry args={[0.6, 0.06, 1.6]} /><meshStandardMaterial color="#e8c12a" /></mesh>
    </group>}
    {/* the EMS building and the volunteer fire station */}
    {era >= 1990 && <Block at={[-26, 0, 24]} size={[6, 1.4, 4]} color="#d8d2c4" roof="#5f5b56" lit={lit} wreck={wreck * 0.3} />}
    {era >= 1972 && <group position={[-22, 0, 74]}>
      <Block at={[0, 0, 0]} size={[9, 2.0, 6]} color="#b4513f" roof="#4a4744" lit={lit} />
      {[-2.6, 0, 2.6].map((x) => <mesh key={x} position={[x, 0.85, -3.02]}><boxGeometry args={[2.1, 1.6, 0.05]} /><meshStandardMaterial color="#e9e6de" roughness={0.6} metalness={0.2} /></mesh>)}
    </group>}
    {/* the water tower */}
    <group position={[-70, 0, 70]}>
      {[[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].map(([x, z], i) => <mesh key={i} position={[x! * 0.8, 4.5, z! * 0.8]} rotation={[z! * 0.06, 0, -x! * 0.06]} castShadow><cylinderGeometry args={[0.12, 0.12, 9, 6]} /><meshStandardMaterial color="#9aa0a5" metalness={0.6} /></mesh>)}
      <mesh position={[0, 10.2, 0]} castShadow><sphereGeometry args={[2.4, 24, 16]} /><meshStandardMaterial color="#e6e8ea" metalness={0.4} roughness={0.4} /></mesh>
    </group>
  </group>
);

// ---------------------------------------------------------------- vehicles and people
const Wheel: React.FC<{ at: V3; r?: number }> = ({ at, r = 0.22 }) => <mesh position={at} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[r, r, 0.18, 14]} /><meshStandardMaterial color="#151515" roughness={0.8} /></mesh>;

/** a fire engine (heading -z by default), its light bar flashing; `wreck` darkens and tips it */
export const FireEngine: React.FC<{ at: V3; yaw?: number; f: number; lights?: boolean; wreck?: number; tank?: boolean }> = ({ at, yaw = 0, f, lights = true, wreck = 0 }) => {
  const on = lights && !wreck && Math.floor(f / 5) % 2 === 0;
  return (
    <group position={at} rotation={[0, yaw, wreck * 0.12]}>
      <mesh position={[0, 0.75, 0.4]} {...sh}><boxGeometry args={[1.05, 1.0, 2.6]} /><meshStandardMaterial color={mixHex("#c2161b", "#2a1a18", wreck * 0.8)} metalness={0.35} roughness={0.4} /></mesh>
      <mesh position={[0, 0.8, -1.25]} {...sh}><boxGeometry args={[1.05, 1.1, 0.9]} /><meshStandardMaterial color={mixHex("#c2161b", "#2a1a18", wreck * 0.8)} metalness={0.35} roughness={0.4} /></mesh>
      <mesh position={[0, 1.0, -1.71]}><boxGeometry args={[0.95, 0.45, 0.02]} /><meshStandardMaterial color="#1b232b" metalness={0.5} roughness={0.15} /></mesh>
      <mesh position={[0, 0.52, 0.4]}><boxGeometry args={[1.07, 0.06, 2.62]} /><meshStandardMaterial color="#e8e2c8" metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[0, 1.3, 0.6]}><boxGeometry args={[0.2, 0.06, 2.0]} /><meshStandardMaterial color="#b8bcc0" metalness={0.8} roughness={0.3} /></mesh>
      {[-0.3, 0.3].map((x, i) => <mesh key={x} position={[x, 1.4, -1.3]} material={glow(i ? "#3d7bff" : "#ff2a1a", on === (i === 0) ? 1 : 0.15)}><boxGeometry args={[0.3, 0.1, 0.16]} /></mesh>)}
      {on && <pointLight position={[0, 1.8, -1.3]} intensity={12} distance={9} color="#ff3020" />}
      {[[-0.5, -1.2], [0.5, -1.2], [-0.5, 0.9], [0.5, 0.9], [-0.5, 1.4], [0.5, 1.4]].map(([x, z], i) => <Wheel key={i} at={[x!, 0.22, z!]} />)}
    </group>
  );
};

/** a pickup-style brush truck or a farm truck */
export const Truck: React.FC<{ at: V3; yaw?: number; color?: string; f: number; lights?: boolean; bed?: string }> = ({ at, yaw = 0, color = "#c2161b", f, lights, bed }) => {
  const on = lights && Math.floor(f / 6) % 2 === 0;
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      <mesh position={[0, 0.55, -0.55]} {...sh}><boxGeometry args={[0.9, 0.7, 1.0]} /><meshStandardMaterial color={color} metalness={0.3} roughness={0.45} /></mesh>
      <mesh position={[0, 0.45, 0.55]} {...sh}><boxGeometry args={[0.9, 0.45, 1.3]} /><meshStandardMaterial color={bed ?? color} metalness={0.3} roughness={0.5} /></mesh>
      <mesh position={[0, 0.72, -1.06]}><boxGeometry args={[0.8, 0.3, 0.02]} /><meshStandardMaterial color="#1b232b" metalness={0.5} roughness={0.15} /></mesh>
      {lights && <mesh position={[0, 0.95, -0.55]} material={glow(on ? "#ff2a1a" : "#3d7bff", 1)}><boxGeometry args={[0.6, 0.08, 0.14]} /></mesh>}
      {[[-0.45, -0.6], [0.45, -0.6], [-0.45, 0.75], [0.45, 0.75]].map(([x, z], i) => <Wheel key={i} at={[x!, 0.2, z!]} r={0.2} />)}
    </group>
  );
};

/** a patrol car (white and black, light bar), or an ambulance (`kind`) */
export const Car: React.FC<{ at: V3; yaw?: number; f: number; kind?: "police" | "car" | "ambulance"; color?: string; lights?: boolean }> = ({ at, yaw = 0, f, kind = "car", color = "#5b6b82", lights }) => {
  const on = lights && Math.floor(f / 4) % 2 === 0;
  const amb = kind === "ambulance";
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      <mesh position={[0, amb ? 0.7 : 0.38, 0]} {...sh}><boxGeometry args={[0.85, amb ? 1.0 : 0.38, amb ? 2.2 : 1.9]} /><meshStandardMaterial color={kind === "police" ? "#f2f2ee" : amb ? "#f4f2ea" : color} metalness={0.4} roughness={0.35} /></mesh>
      {!amb && <mesh position={[0, 0.66, 0.1]} {...sh}><boxGeometry args={[0.78, 0.3, 1.0]} /><meshStandardMaterial color={kind === "police" ? "#1d1f22" : "#2a3138"} metalness={0.5} roughness={0.2} /></mesh>}
      {amb && <mesh position={[0, 0.7, 0]}><boxGeometry args={[0.87, 0.12, 2.22]} /><meshStandardMaterial color="#d0201e" /></mesh>}
      {(kind === "police" || amb) && [-0.2, 0.2].map((x, i) => <mesh key={x} position={[x, amb ? 1.25 : 0.86, amb ? -0.9 : 0.1]} material={glow(i ? "#3d7bff" : "#ff2a1a", on === (i === 0) ? 1 : 0.15)}><boxGeometry args={[0.32, 0.08, 0.14]} /></mesh>)}
      {on && <pointLight position={[0, 1.6, 0]} intensity={8} distance={7} color={Math.floor(f / 8) % 2 ? "#ff2a1a" : "#3d7bff"} />}
      {[[-0.42, -0.6], [0.42, -0.6], [-0.42, 0.6], [0.42, 0.6]].map(([x, z], i) => <Wheel key={i} at={[x!, 0.17, z!]} r={0.17} />)}
    </group>
  );
};

/** a few firefighters in turnout gear (yellow-tan coats, helmets) */
export const Crew: React.FC<{ spots: V3[]; f: number; lean?: number }> = ({ spots, f, lean = 0.15 }) => (
  <group>
    {spots.map((p, i) => (
      <group key={i} position={p} rotation={[0, -1.2 + i * 0.5, 0]}>
        <group rotation={[lean, 0, 0]} position={[0, Math.abs(Math.sin(f / 9 + i)) * 0.02, 0]}>
          <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.07, 0.06, 0.4, 8]} /><meshStandardMaterial color="#2a2b2d" roughness={0.8} /></mesh>
          <mesh position={[0, 0.52, 0]} castShadow><capsuleGeometry args={[0.1, 0.22, 4, 10]} /><meshStandardMaterial color="#c9a54a" roughness={0.7} /></mesh>
          <mesh position={[0, 0.52, 0]}><torusGeometry args={[0.105, 0.015, 6, 16]} /><meshStandardMaterial color="#e8f0c0" emissive="#d8f070" emissiveIntensity={0.6} /></mesh>
          <mesh position={[0, 0.8, 0]} castShadow><sphereGeometry args={[0.085, 12, 10]} /><meshStandardMaterial color="#d4b08c" roughness={0.6} /></mesh>
          <mesh position={[0, 0.86, 0]} castShadow><sphereGeometry args={[0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#1f1f1f" roughness={0.4} /></mesh>
        </group>
      </group>
    ))}
  </group>
);

/** a line laid along a path (a hose, a measured line): `k` 0..1 how much is drawn; `from`/`to` limit it */
export function pathPoint(pts: V3[], u: number): V3 {
  const L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![2] - pts[i - 1]![2]));
  const d = clamp01(u) * L[L.length - 1]!;
  let i = 1; while (i < pts.length - 1 && L[i]! < d) i++;
  const a = pts[i - 1]!, b = pts[i]!, k = (d - L[i - 1]!) / Math.max(1e-6, L[i]! - L[i - 1]!);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
export const Line3D: React.FC<{ pts: V3[]; from?: number; to: number; color: string; w?: number; dashed?: boolean; y?: number; opacity?: number }> = ({ pts, from = 0, to, color, w = 0.35, dashed, y = 0.12, opacity = 1 }) => {
  if (to <= from + 0.001) return null;
  const n = 120;
  const segs: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n;
    if (u1 < from || u0 > to) continue;
    if (dashed && i % 2) continue;
    const a = pathPoint(pts, Math.max(u0, from)), b = pathPoint(pts, Math.min(u1, to));
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]); if (len < 1e-4) continue;
    segs.push(<mesh key={i} position={[(a[0] + b[0]) / 2, y + (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[0, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 0]} material={glow(color, opacity)}><boxGeometry args={[len + 0.02, w * 0.5, w]} /></mesh>);
  }
  return <group>{segs}</group>;
};

/** the supply hose's route from the hydrant near the high school towards the fire */
export const HOSE: V3[] = [[62, 0, 126], [62, 0, 41], [20, 0, 41], [6.5, 0, 30], [6.5, 0, -2]];

// ---------------------------------------------------------------- the fire
/** Flames: flickering glowing cones. `level` 0..1 (a glow inside) … 1.6 (towering out of the cupola). */
export const Flames: React.FC<{ f: number; level: number; at: V3[]; scale?: number }> = ({ f, level, at, scale = 1 }) => {
  if (level <= 0.02) return null;
  return (
    <group>
      {at.map((p, j) => Array.from({ length: 7 }, (_, i) => {
        const ph = rnd("fl", i + j * 9) * 6.28;
        const h = (0.8 + 0.6 * Math.abs(Math.sin(f / (3 + i % 3) + ph))) * level * scale * (1 + 0.3 * (i % 3));
        const r = (0.35 + 0.15 * (i % 3)) * Math.min(1.4, level) * scale;
        const col = level > 1.2 ? (i % 3 === 0 ? "#ffc040" : i % 2 ? "#ff8a20" : "#ff5a10") : i % 2 ? "#ff8a20" : "#ff4a10";
        return <mesh key={`${j}-${i}`} position={[p[0] + Math.sin(ph) * 0.45 * scale, p[1] + h / 2, p[2] + Math.cos(ph) * 0.45 * scale]} rotation={[0.1 * Math.sin(f / 7 + ph), 0, 0.1 * Math.cos(f / 6 + ph)]}
          material={glow(col, 0.6)}><coneGeometry args={[r, h, 8]} /></mesh>;
      }))}
      <pointLight position={[at[0]![0], at[0]![1] + 2, at[0]![2] + 1]} intensity={(60 + 25 * Math.sin(f / 2.3)) * level} distance={40} color="#ff8a2a" />
    </group>
  );
};

/** the smoke from the shed: white early, black and sooty, then lighter as the flames brighten */
export const ShedSmoke: React.FC<{ f: number; kind: "smoke" | "dark" | "flare" | "after"; k?: number }> = ({ f, kind, k = 1 }) => {
  const color = kind === "smoke" ? "#dcdcd6" : kind === "dark" ? "#121212" : kind === "flare" ? "#6d6660" : "#4a4744";
  const h = kind === "smoke" ? 22 : kind === "dark" ? 34 : kind === "after" ? 46 : 30;
  return (
    <group>
      <Smoke frame={f} at={kind === "after" ? [0, 0.5, -2] : [0, 7.2, -5]} height={h} width={kind === "dark" ? 14 : kind === "after" ? 18 : 10} count={kind === "smoke" ? 34 : 54} life={170} wind={[2.4, 0, 1.0]} color={color} opacity={(kind === "dark" ? 0.95 : 0.8) * k} seed={`smk-${kind}`} glow={kind === "smoke" ? undefined : "#ff7a1a"} />
      {kind === "dark" && <Smoke frame={f} at={[0, 4.4, -6.5]} height={8} width={9} count={20} life={120} wind={[3, -0.2, 1.6]} color="#1a1816" opacity={0.7 * k} seed="smk-low" />}
    </group>
  );
};

// ---------------------------------------------------------------- the blast
/** The detonation, `age` frames after it (slowed by the caller): a white flash, the fireball, the shock ring racing out
 * over the ground, the dust dome, and debris thrown out. */
export const Blast: React.FC<{ age: number; f: number; ringSpeed?: number }> = ({ age, ringSpeed = 2.2 }) => {
  if (age < 0) return null;
  const flash = Math.max(0, 1 - age / 10);
  const fb = clamp01(age / 18);
  const R = 2 + age * ringSpeed;
  const ringO = Math.max(0, 1 - R / 240);
  return (
    <group userData={{ noFail: true }}>
      {flash > 0 && <mesh position={[0, 3, -3]} material={glow("#fff7e0", flash)}><sphereGeometry args={[4 + age * 2.2, 24, 16]} /></mesh>}
      {flash > 0 && <pointLight position={[0, 8, -3]} intensity={4000 * flash} distance={400} color="#fff1d0" />}
      {/* the fireball, rising and darkening into smoke */}
      {Array.from({ length: 16 }, (_, i) => {
        const ang = rnd("fbA", i) * Math.PI * 2, el = rnd("fbE", i) * 0.9, rr = (2 + fb * 8) * (0.35 + 0.5 * rnd("fbR", i));
        const pos: V3 = [Math.cos(ang) * Math.cos(el) * rr, 3 + fb * 9 + Math.sin(el) * rr * 0.8, -3 + Math.sin(ang) * Math.cos(el) * rr];
        const core = i < 4;
        const c = core ? mixHex("#fff0b0", "#ff8a20", fb) : mixHex("#ff7a1a", "#3a2620", clamp01(fb * 0.8 + rnd("fbC", i) * 0.4));
        const fade = 1 - clamp01((age - 40) / 60);
        return <mesh key={`fb${i}`} position={pos} material={core ? glow(c, 0.9 * fade) : undefined}><sphereGeometry args={[(1.5 + fb * 5) * (0.6 + 0.5 * rnd("fbS", i)), 20, 14]} />
          {!core && <meshStandardMaterial color={c} emissive="#ff5a10" emissiveIntensity={1.2 * (1 - fb * 0.7)} roughness={1} transparent opacity={0.92 * fade} />}</mesh>;
      })}
      {age < 120 && <pointLight position={[0, 6, -3]} intensity={300 * (1 - clamp01(age / 120))} distance={120} color="#ff8a2a" />}
      {/* the shock ring on the ground and its pale dome */}
      {ringO > 0 && <mesh position={[0, 0.25, -3]} rotation={[-Math.PI / 2, 0, 0]} material={glow("#fff4dc", 0.9 * ringO)}><ringGeometry args={[Math.max(0.1, R - 1.6), R, 96]} /></mesh>}
      {ringO > 0 && <mesh position={[0, 0, -3]} material={glow("#f4e6c8", 0.04 * ringO)}><sphereGeometry args={[R, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>}
      {/* debris thrown out on ballistic paths */}
      {age < 140 && Array.from({ length: 70 }, (_, i) => {
        const a = rnd("db", i) * Math.PI * 2, v = 0.4 + rnd("dv", i) * 0.9, up = 0.3 + rnd("du", i) * 0.7;
        const tt = age;
        const x = Math.cos(a) * v * tt, z = -3 + Math.sin(a) * v * tt, y = Math.max(0.1, 2 + up * tt - 0.012 * tt * tt);
        return <mesh key={i} position={[x, y, z]} rotation={[tt * 0.2 * rnd("dr", i), tt * 0.15, 0]} castShadow><boxGeometry args={[0.3 + rnd("ds", i) * 0.5, 0.12, 0.25 + rnd("dz", i) * 0.4]} /><meshStandardMaterial color={i % 3 ? "#5a4c3c" : "#8b7457"} roughness={0.9} /></mesh>;
      })}
      <Smoke frame={age} at={[0, 1, -3]} height={30 * clamp01(age / 60) + 6} width={22} count={46} life={160} wind={[1.6, 0, 0.8]} color="#3a3430" opacity={0.8 * clamp01(age / 12)} seed="dome" glow="#ff8a2a" />
    </group>
  );
};

/** after the blast: rubble round the crater, smouldering embers, scattered boards */
export const Rubble: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {Array.from({ length: 150 }, (_, i) => {
      const a = rnd("rb", i) * Math.PI * 2, r = 5 + Math.pow(rnd("rr", i), 0.7) * 28;
      return <mesh key={i} position={[Math.cos(a) * r, 0.08, -3 + Math.sin(a) * r]} rotation={[0, rnd("ry", i) * 6, (rnd("rz", i) - 0.5) * 0.4]} castShadow receiveShadow>
        <boxGeometry args={[0.3 + rnd("rs", i) * 1.4, 0.12, 0.2 + rnd("rd", i) * 0.4]} /><meshStandardMaterial color={i % 4 ? "#4d4239" : "#8a8f92"} roughness={0.9} metalness={i % 4 ? 0 : 0.5} /></mesh>;
    })}
    {Array.from({ length: 24 }, (_, i) => {
      const a = rnd("em", i) * Math.PI * 2, r = 3 + rnd("er", i) * 10;
      return <mesh key={`e${i}`} position={[Math.cos(a) * r, 0.15, -3 + Math.sin(a) * r]} material={glow("#ff6a1a", 0.5 + 0.4 * Math.sin(f / 5 + i))}><sphereGeometry args={[0.12 + 0.1 * (i % 3), 8, 6]} /></mesh>;
    })}
  </group>
);

/** a lineside-style sign board on two posts */
export const Board3D: React.FC<{ at: V3; k: number; w?: number; yaw?: number; color?: string }> = ({ at, k, w = 4, yaw = 0, color = "#1f4d2e" }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={[1, Math.max(0.01, k), 1]}>
    {[-w / 2 + 0.25, w / 2 - 0.25].map((dx) => <mesh key={dx} position={[dx, 0.9, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 1.8, 6]} /><meshStandardMaterial color="#d8d8d8" metalness={0.4} roughness={0.5} /></mesh>)}
    <mesh position={[0, 2.1, 0]} castShadow><boxGeometry args={[w, 1.2, 0.1]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
  </group>
);
export default Houses;
