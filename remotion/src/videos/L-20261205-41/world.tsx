// The Carmont world (1 unit ≈ 7 m; a Mk3 coach is 3.2 units): the double track runs along +x (north, towards
// Stonehaven) through a cutting; the slope on the -z side climbs to a farm field whose edge carries the 2011/12 French
// drain (a gravel trench along the field, then a steep run down the slope to track level), its concrete catchpits, and
// the low earth bank (the bund) nobody designed, which funnels the field's water into one gully. North of the cutting
// the line runs onto an embankment and over the stone bridge across Carron Water. The train is a High Speed Train in
// ScotRail's colours: a power car each end, four coaches. Pure functions of the frame; no figures here.
import React, { useMemo } from "react";
import { glow, Rain, rnd, Smoke, Train, type V3 } from "../../three/index";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const sstep = (a: number, b: number, x: number) => smooth((x - a) / (b - a));
const sh = { castShadow: true, receiveShadow: true } as const;
export const RED = "#ff3b30", AMBER = "#ff9d2e", ICE = "#9fd3ff";
/** mix two #rrggbb colours */
export function mixHex(a: string, b: string, k: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((x, i) => Math.round(x + (pb[i]! - x) * clamp01(k)).toString(16).padStart(2, "0")).join("")}`;
}
// the minimal shapes of three's objects this file touches (the video's code may not import three itself)
type Attr = { count: number; getX: (i: number) => number; getZ: (i: number) => number; setY: (i: number, v: number) => void; constructor: new (a: Float32Array, n: number) => unknown };
type Geo = { attributes: { position?: Attr }; setAttribute: (n: string, a: unknown) => void; computeVertexNormals: () => void };
type Vec = { set: (x: number, y: number, z: number) => Vec; setScalar: (v: number) => Vec };
type Mat = { compose: (p: Vec, q: unknown, s: Vec) => Mat };
type Inst = { matrix: Mat & { clone: () => Mat }; position: Vec & { clone: () => Vec }; scale: Vec & { clone: () => Vec }; quaternion: { clone: () => { setFromEuler: (e: unknown) => unknown } }; rotation: { clone: () => { set: (x: number, y: number, z: number) => unknown } };
  setMatrixAt: (i: number, m: Mat) => void; instanceMatrix: { needsUpdate: boolean } };
/** place instance i of an instanced mesh (position, euler rotation, uniform scale) using clones of the mesh's own math objects */
function placer(m: Inst) {
  const M = m.matrix.clone(), P = m.position.clone(), S = m.scale.clone(), Q = m.quaternion.clone(), E = m.rotation.clone();
  return (i: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, sc: number) => {
    P.set(x, y, z); S.setScalar(sc); E.set(rx, ry, rz); Q.setFromEuler(E); M.compose(P, Q, S); m.setMatrixAt(i, M);
  };
}
/** a point along a polyline, u 0..1 by length, and its heading */
export function along(pts: V3[], u: number): { p: V3; yaw: number } {
  const L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![2] - pts[i - 1]![2]));
  const d = clamp01(u) * L[L.length - 1]!;
  let i = 1; while (i < pts.length - 1 && L[i]! < d) i++;
  const a = pts[i - 1]!, b = pts[i]!, k = (d - L[i - 1]!) / Math.max(1e-6, L[i]! - L[i - 1]!);
  return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], yaw: Math.atan2(-(b[2] - a[2]), b[0] - a[0]) };
}

// ---------------------------------------------------------------- the ground
export const FIELD_Y = 7;
/** ground height at (x, z): field, cutting slope, cutting floor, far bank; north of x≈30 the embankment and the burn */
export function groundY(x: number, z: number): number {
  // the cutting (south part)
  let cut: number;
  if (z <= -12) cut = FIELD_Y + 0.05 * (-12 - z) - 0.02 * x;          // the field rises away from the line, falls gently north
  else if (z <= -1.8) { const u = (z + 12) / 10.2; cut = (FIELD_Y - 0.02 * x) * (1 - u) ** 1.15 + 0.05 * Math.sin(x * 0.7 + z) * u * (1 - u) * 4; }
  else if (z <= 4) cut = 0;
  else if (z <= 10) cut = 3.2 * smooth((z - 4) / 6);
  else cut = 3.2 + 0.03 * (z - 10);
  // the embankment (north part): track bed at 0, sides down to the valley at -5
  const d = Math.abs(z - 1.1);
  let emb = d < 3.1 ? 0 : -Math.min(5, (d - 3.1) * 0.9);
  emb += -0.02 * Math.max(0, d - 12);
  // the burn's channel crosses under the bridge at x = 48
  if (d >= 3.1) emb -= 1.3 * smooth(1 - Math.abs(x - 48) / 4);
  const g = sstep(24, 36, x);
  return cut * (1 - g) + emb * g;
}

function groundColor(x: number, z: number, y: number): [number, number, number] {
  const n = 0.5 + 0.5 * Math.sin(x * 1.3 + z * 0.7) * Math.cos(z * 1.1 - x * 0.4) + 0.35 * Math.sin(x * 4.1 - z * 2.3) * Math.sin(z * 3.7);
  const rows = 0.75 + 0.5 * (Math.sin(z * 2.2 + 0.4 * Math.sin(x * 0.2)) > 0 ? 1 : 0);
  if (Math.abs(z - 1.1) < 2.6 && y > -0.2 && y < 0.3) return [0.11, 0.10, 0.09];                  // ballast shoulder
  const slope = z > -12 && z < -1.8 && x < 30;
  if (slope) return [0.07 + 0.03 * n, 0.09 + 0.03 * n, 0.035];                                       // rough grass and earth
  if (z < -12) return [(0.06 + 0.02 * n) * rows, (0.13 + 0.04 * n) * rows, 0.03 * rows];                                      // the field
  return [(0.05 + 0.03 * n) * (0.8 + 0.4 * rows), (0.11 + 0.04 * n) * (0.8 + 0.4 * rows), 0.03];
}

export const Ground: React.FC<{ wet?: number }> = ({ wet = 0 }) => {
  const ref = React.useRef<Geo>(null);
  const mref = React.useRef<{ needsUpdate: boolean }>(null);
  React.useLayoutEffect(() => {
    const g = ref.current; if (!g) return;
    const pos = g.attributes.position!;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      // the plane is rotated flat by the mesh: local (x, y) → world (x, -z)
      const x = pos.getX(i), z = -((pos as unknown as { getY: (i: number) => number }).getY(i)) - 10;
      const y = groundY(x, z);
      (pos as unknown as { setZ: (i: number, v: number) => void }).setZ(i, y);
      const c = groundColor(x, z, y);
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    }
    (pos as unknown as { needsUpdate: boolean }).needsUpdate = true;
    const Ctor = pos.constructor;
    g.setAttribute("color", new Ctor(col, 3));
    g.computeVertexNormals();
    if (mref.current) mref.current.needsUpdate = true;
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow>
      <planeGeometry ref={ref as never} args={[240, 130, 240, 130]} />
      <meshStandardMaterial ref={mref as never} vertexColors roughness={0.95 - 0.45 * wet} metalness={0.02 + 0.1 * wet} />
    </mesh>
  );
};

// ---------------------------------------------------------------- the track (two lines, along x)
export const LINE_Z = 0, LINE2_Z = 2.2;
const GAUGE = 0.36;
export const Rails: React.FC<{ from?: number; to?: number }> = ({ from = -120, to = 120 }) => {
  const len = to - from, cx = (from + to) / 2;
  const n = Math.round(len / 0.34);
  const ref = React.useRef<Inst>(null);
  React.useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const put = placer(m);
    let k = 0;
    for (const z of [LINE_Z, LINE2_Z]) for (let i = 0; i < n; i++) put(k++, from + (len * (i + 0.5)) / n, 0.03, z, 0, 0, 0, 1);
    m.instanceMatrix.needsUpdate = true;
  }, [n, from, len]);
  return (
    <group>
      {[LINE_Z, LINE2_Z].map((z) => <mesh key={`b${z}`} position={[cx, -0.03, z]} receiveShadow><boxGeometry args={[len, 0.12, 1.3]} /><meshStandardMaterial color="#6a6560" roughness={1} /></mesh>)}
      <instancedMesh ref={ref as never} args={[undefined, undefined, n * 2]} receiveShadow castShadow>
        <boxGeometry args={[0.12, 0.05, 0.64]} />
        <meshStandardMaterial color="#4a443e" roughness={0.9} />
      </instancedMesh>
      {[LINE_Z, LINE2_Z].flatMap((z) => [-1, 1].map((s) => (
        <mesh key={`r${z}${s}`} position={[cx, 0.085, z + s * (GAUGE / 2 + 0.02)]} castShadow><boxGeometry args={[len, 0.045, 0.035]} /><meshStandardMaterial color="#8d8f93" metalness={0.85} roughness={0.32} /></mesh>
      )))}
      {/* the cess drain and the cable trough beside the line */}
      <mesh position={[cx, 0.06, -1.25]}><boxGeometry args={[len, 0.08, 0.28]} /><meshStandardMaterial color="#8b8a86" roughness={0.9} /></mesh>
      {/* overhead nothing: the line is not electrified; telegraph posts instead */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = from + 8 + i * 15; if (x > 26) return null;
        return <mesh key={`p${i}`} position={[x, 1.1, 4.7]} castShadow><cylinderGeometry args={[0.05, 0.07, 2.2, 6]} /><meshStandardMaterial color="#5b4a3a" roughness={0.9} /></mesh>;
      })}
    </group>
  );
};

/** the crossover between the two lines (s-wait): two diagonal rails; clamps glow when secured */
export const Crossover: React.FC<{ x?: number; secured?: number }> = ({ x = -52, secured = 0 }) => (
  <group position={[x, 0, 0]}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0, 0.09, LINE2_Z / 2 + s * 0.2]} rotation={[0, Math.atan2(LINE2_Z, 6), 0]}><boxGeometry args={[6.4, 0.045, 0.035]} /><meshStandardMaterial color="#8d8f93" metalness={0.85} roughness={0.32} /></mesh>
    ))}
    {[[-2.8, 0], [2.8, LINE2_Z]].map(([dx, z], i) => (
      <group key={i} position={[dx!, 0.14, z!]}>
        <mesh><boxGeometry args={[0.5, 0.12, 0.7]} /><meshStandardMaterial color="#c9a227" roughness={0.6} metalness={0.3} /></mesh>
        {secured > 0.02 && <mesh material={glow(AMBER, 0.9 * secured)}><torusGeometry args={[0.55, 0.05, 8, 24]} /></mesh>}
      </group>
    ))}
  </group>
);

/** a colour-light signal on the line's left side, red or green */
export const Signal: React.FC<{ x: number; red: number }> = ({ x, red }) => (
  <group position={[x, 0, -1.6]}>
    <mesh position={[0, 1.4, 0]} castShadow><cylinderGeometry args={[0.05, 0.06, 2.8, 8]} /><meshStandardMaterial color="#2b2b2b" metalness={0.5} roughness={0.5} /></mesh>
    <mesh position={[0, 2.75, 0.05]} castShadow><boxGeometry args={[0.3, 0.6, 0.2]} /><meshStandardMaterial color="#111111" roughness={0.6} /></mesh>
    <mesh position={[0.16, 2.92, 0.05]} material={glow("#ff2a1a", 0.25 + 0.75 * red)}><sphereGeometry args={[0.08, 12, 10]} /></mesh>
    <mesh position={[0.16, 2.6, 0.05]} material={glow("#3dff7a", 0.25 + 0.75 * (1 - red))}><sphereGeometry args={[0.08, 12, 10]} /></mesh>
    <pointLight position={[0.6, 2.8, 0.05]} intensity={6} distance={6} color={red > 0.5 ? "#ff2a1a" : "#3dff7a"} />
  </group>
);

/** Carmont signal box: brick base, glazed upper floor, slate roof */
export const SignalBox: React.FC<{ x?: number }> = ({ x = -60 }) => (
  <group position={[x, 0, 5.6]}>
    <mesh position={[0, 0.9, 0]} {...sh}><boxGeometry args={[2.6, 1.8, 1.6]} /><meshStandardMaterial color="#8a4a36" roughness={0.9} /></mesh>
    <mesh position={[0, 2.25, 0]} {...sh}><boxGeometry args={[2.7, 0.9, 1.7]} /><meshStandardMaterial color="#e9e4d8" roughness={0.7} /></mesh>
    {[-0.9, -0.3, 0.3, 0.9].map((dx) => <mesh key={dx} position={[dx, 2.25, -0.86]}><boxGeometry args={[0.5, 0.6, 0.02]} /><meshStandardMaterial color="#ffd98a" emissive="#ffb84a" emissiveIntensity={0.6} roughness={0.2} /></mesh>)}
    <mesh position={[0, 2.95, 0]} rotation={[0, 0, 0]} {...sh}><boxGeometry args={[3.0, 0.25, 2.0]} /><meshStandardMaterial color="#3a3f45" roughness={0.8} /></mesh>
  </group>
);

/** a lineside board on two posts */
export const Board3D: React.FC<{ at: V3; k: number; w?: number }> = ({ at, k, w = 2.6 }) => (
  <group position={at} scale={[1, Math.max(0.01, k), 1]}>
    {[-w / 2 + 0.2, w / 2 - 0.2].map((dx) => <mesh key={dx} position={[dx, 0.7, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 1.4, 6]} /><meshStandardMaterial color="#d8d8d8" metalness={0.4} roughness={0.5} /></mesh>)}
    <mesh position={[0, 1.6, 0]} castShadow><boxGeometry args={[w, 0.8, 0.06]} /><meshStandardMaterial color="#1d3f78" roughness={0.5} /></mesh>
  </group>
);

// ---------------------------------------------------------------- the drain
/** the drain's line: along the field edge, then the steep run down the slope (catchpit 18 at the bend) */
export const TOP: V3 = [-3.2, 0, -12.6];
export const BOTTOM: V3 = [-1.2, 0, -1.9];
export function steepPt(u: number): V3 {
  const x = TOP[0] + (BOTTOM[0] - TOP[0]) * u, z = TOP[2] + (BOTTOM[2] - TOP[2]) * u;
  return [x, groundY(x, z) + 0.04, z];
}
export function edgePt(x: number): V3 { const z = -13.0; return [x, groundY(x, z) + 0.04, z]; }
export const CATCHPITS: V3[] = [edgePt(-62), edgePt(-40), edgePt(-20), [TOP[0], groundY(TOP[0], TOP[2] - 0.3) + 0.04, TOP[2] - 0.3], steepPt(0.82)];
/** the washed-out length of the steep trench (u along the steep run) */
export const WASH_U: [number, number] = [0.3, 0.62];

function seg(a: V3, b: V3) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  // x axis along the segment: yaw about y, then pitch about z (Euler XYZ with x = 0)
  const rot: V3 = [0, Math.atan2(-dz, dx), Math.atan2(dy, Math.hypot(dx, dz))];
  return { mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3, len, rot };
}

/** The trench: a gravel strip along the field edge and down the slope; `wash` empties the washed-out length (exposing
 * the pipe) and `scour` pocks its surface; `glowK` reddens the steep run. */
export const Drain: React.FC<{ wash: number; scour?: number; glowK?: number; lid?: number }> = ({ wash, scour = 0, glowK = 0 }) => {
  const parts: { a: V3; b: V3; steep: boolean; u0: number; u1: number }[] = [];
  for (let x = -80; x < TOP[0] - 0.5; x += 4) parts.push({ a: edgePt(x), b: edgePt(Math.min(TOP[0], x + 4)), steep: false, u0: 0, u1: 0 });
  const N = 12;
  for (let i = 0; i < N; i++) parts.push({ a: steepPt(i / N), b: steepPt((i + 1) / N), steep: true, u0: i / N, u1: (i + 1) / N });
  return (
    <group>
      {parts.map((p, i) => {
        const s = seg(p.a, p.b);
        const inWash = p.steep && p.u1 > WASH_U[0] && p.u0 < WASH_U[1];
        const gone = inWash ? wash : 0;
        const red = p.steep ? glowK : 0;
        return (
          <group key={i} position={s.mid} rotation={s.rot}>
            {/* the trench cut (dark earth) */}
            <mesh position={[0, -0.02, 0]} receiveShadow><boxGeometry args={[s.len + 0.02, 0.06, 1.05]} /><meshStandardMaterial color={gone > 0.5 ? "#3b2f24" : "#4d4237"} roughness={1} /></mesh>
            {/* the gravel fill */}
            <mesh position={[0, 0.03 - 0.25 * gone, 0]} scale={[1, Math.max(0.05, 1 - gone), 1]} receiveShadow castShadow>
              <boxGeometry args={[s.len, 0.08, 0.8]} />
              <meshStandardMaterial color={red > 0.02 ? mixHex("#a6a29a", RED, red * 0.7) : "#a6a29a"} roughness={0.95} emissive={red > 0.02 ? RED : "#000000"} emissiveIntensity={0.6 * red} />
            </mesh>
            {/* the exposed perforated pipe once the gravel has gone */}
            {gone > 0.3 && <mesh position={[0, -0.12, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.16, s.len, 12]} /><meshStandardMaterial color="#e2b23a" roughness={0.6} /></mesh>}
            {scour > 0.02 && !inWash && p.steep && Array.from({ length: 5 }, (_, j) => (
              <mesh key={j} position={[(-0.4 + j * 0.2) * s.len, 0.075, (rnd(`sc${i}`, j) - 0.5) * 0.5]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.08 + 0.06 * scour, 10]} /><meshStandardMaterial color="#5a4d40" roughness={1} /></mesh>
            ))}
          </group>
        );
      })}
      {/* gravel stones along the steep run: the texture of the fill */}
      <Stones n={260} seed="fill" place={(i) => { const u = rnd("fu", i); const inW = u > WASH_U[0] && u < WASH_U[1]; if (inW && wash > 0.5) return null; const p = steepPt(u); return [p[0] + (rnd("fx", i) - 0.5) * 0.7, p[1] + 0.07, p[2] + (rnd("fz", i) - 0.5) * 0.3]; }} />
    </group>
  );
};

/** concrete catchpits; `lid` lifts the lid of number 3 (at the bend) */
export const Catchpits: React.FC<{ lid?: number }> = ({ lid = 0 }) => (
  <group>
    {CATCHPITS.map((c, i) => (
      <group key={i} position={c}>
        <mesh position={[0, 0.12, 0]} {...sh}><cylinderGeometry args={[0.55, 0.6, 0.35, 20]} /><meshStandardMaterial color="#a9a8a2" roughness={0.85} /></mesh>
        <group position={[0, 0.31 + (i === 3 ? 0.9 * lid : 0), i === 3 ? -0.6 * lid : 0]} rotation={[i === 3 ? -1.1 * lid : 0, 0, 0]}>
          <mesh castShadow><cylinderGeometry args={[0.5, 0.5, 0.08, 20]} /><meshStandardMaterial color="#5f6266" metalness={0.6} roughness={0.5} /></mesh>
        </group>
        {i === 3 && lid > 0.1 && <mesh position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.16, 1.1, 12]} /><meshStandardMaterial color="#e2b23a" roughness={0.6} /></mesh>}
      </group>
    ))}
  </group>
);

/** the bund: a low earth bank across the field, from the bend towards the far side of the field */
export const BUND_A: V3 = [-4.2, 0, -13.6], BUND_B: V3 = [-9.5, 0, -48];
export function bundPt(u: number, off = 0): V3 { const x = BUND_A[0] + (BUND_B[0] - BUND_A[0]) * u + off, z = BUND_A[2] + (BUND_B[2] - BUND_A[2]) * u; return [x, groundY(x, z), z]; }
export const Bund: React.FC<{ k: number; glowK?: number }> = ({ k, glowK = 0 }) => {
  if (k <= 0.01) return null;
  const N = 14;
  return (
    <group>
      {Array.from({ length: N }, (_, i) => {
        const a = bundPt(i / N), b = bundPt((i + 1) / N), s = seg(a, b);
        return (
          <mesh key={i} position={[s.mid[0], s.mid[1] - 0.05, s.mid[2]]} rotation={s.rot} scale={[s.len * 0.62, 0.55 * k, 0.85]} {...sh}>
            <sphereGeometry args={[1, 18, 10]} />
            <meshStandardMaterial color={glowK > 0.02 ? mixHex("#6d5a3d", RED, glowK * 0.75) : "#6d5a3d"} roughness={1} emissive={glowK > 0.02 ? RED : "#000000"} emissiveIntensity={0.5 * glowK} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Water on the field: `mode` spread (the design: thin flows reach the trench all along) or funnel (they pile against
 * the bank, run along it and pour down the gully into one point); `k` fades it in; `torrent` thickens the gully. */
export const Flow: React.FC<{ f: number; mode: "spread" | "funnel"; k: number; torrent?: number }> = ({ f, mode, k, torrent = 0 }) => {
  if (k <= 0.01) return null;
  const paths: V3[][] = [];
  if (mode === "spread") {
    for (let i = 0; i < 16; i++) { const x = -70 + i * 4.2; paths.push([[x - 6, 0, -40], [x - 3, 0, -26], [x, 0, -13.2]].map(([px, , pz]) => [px!, groundY(px!, pz!) + 0.06, pz!] as V3)); }
  } else {
    for (let i = 0; i < 12; i++) {
      const z0 = -46 + i * 2.8;
      const xs = -40 + (i % 3) * 6;
      const hit = bundPt((z0 - BUND_A[2]) / (BUND_B[2] - BUND_A[2]), -0.9);
      const pts: V3[] = [[xs, 0, z0], [(xs + hit[0]) / 2, 0, z0 + 1.5], [hit[0], 0, hit[2]], bundPt(0.08, -0.9), [TOP[0] - 0.3, 0, TOP[2] - 0.4]];
      paths.push(pts.map(([px, , pz]) => [px!, groundY(px!, pz!) + 0.07, pz!] as V3));
    }
  }
  return (
    <group>
      {paths.map((c, i) => Array.from({ length: 14 }, (_, j) => {
        const u = ((f * 0.006 + j / 14 + rnd("fl", i) * 0.3) % 1);
        const { p, yaw } = along(c, u);
        return (
          <mesh key={`${i}-${j}`} position={[p[0], p[1] + 0.02, p[2]]} rotation={[0, yaw, 0]} scale={[0.9, 0.04, 0.12 + (mode === "funnel" ? 0.1 * u : 0)]}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color="#5f8fae" emissive="#2a5f88" emissiveIntensity={0.45} transparent opacity={0.75 * k} roughness={0.15} metalness={0.2} depthWrite={false} />
          </mesh>
        );
      }))}
      {/* the torrent down the gully and the steep trench */}
      {mode === "funnel" && torrent > 0.02 && Array.from({ length: 46 }, (_, j) => {
        const u = ((f * 0.012 + j / 46) % 1);
        const along = u < 0.35;
        const p: V3 = along ? (() => { const q = bundPt(0.3 * (1 - u / 0.35), -0.9); return [q[0], q[1] + 0.12, q[2]]; })() : steepPt((u - 0.35) / 0.65 * 0.9);
        return (
          <mesh key={`t${j}`} position={[p[0], p[1] + 0.12, p[2]]} scale={[0.35 + 0.2 * torrent, 0.09, 0.35 + 0.2 * torrent]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#6f7f86" emissive="#2f5f80" emissiveIntensity={0.35} transparent opacity={0.8 * torrent * k} roughness={0.1} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- gravel
export const Stones: React.FC<{ n: number; seed: string; place: (i: number) => V3 | null; size?: number; color?: string }> = ({ n, seed, place, size = 0.06, color = "#9e9a92" }) => {
  const ref = React.useRef<Inst>(null);
  React.useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const put = placer(m);
    for (let i = 0; i < n; i++) {
      const p = place(i);
      if (!p) put(i, 0, -50, 0, 0, 0, 0, 0.0001);
      else put(i, p[0], p[1], p[2], rnd(seed, i + 1) * 3, rnd(seed, i + 2) * 3, rnd(seed, i + 3) * 3, size * (0.6 + 0.9 * rnd(seed, i)));
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref as never} args={[undefined, undefined, n]} castShadow receiveShadow><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={color} roughness={0.9} /></instancedMesh>;
};

/** The washout: `w` 0..1 carries gravel from the washed-out trench down the slope and fans it over the rails;
 * `burst` (frames since the wheels struck it) throws stones up from under the nose. */
export const Debris: React.FC<{ w: number; burst?: number }> = ({ w, burst = -1 }) => {
  if (w <= 0.005) return null;
  return (
    <group>
      <Stones n={900} seed="deb" size={0.075} place={(i) => {
        const delay = rnd("dd", i) * 0.5;
        const k = clamp01((w - delay) / 0.5);
        if (k <= 0) return null;
        const u0 = WASH_U[0] + (WASH_U[1] - WASH_U[0]) * rnd("du", i);
        const src = steepPt(u0);
        // the heap on the track: about 1.4 units along the line, over the left rail most deeply
        const hx = -0.9 + 2.2 * rnd("hx", i), hz = -1.5 + 2.3 * Math.sqrt(rnd("hz", i));
        const hy = 0.1 + 0.26 * (1 - Math.abs(hx) / 1.3) * (1 - clamp01((hz + 0.2) / 1.3)) * rnd("hy", i) + 0.04;
        const dst: V3 = [hx, hy, hz];
        const e = smooth(k);
        const p: V3 = [src[0] + (dst[0] - src[0]) * e, src[1] + (dst[1] - src[1]) * e + Math.sin(e * Math.PI) * 0.3, src[2] + (dst[2] - src[2]) * e];
        if (burst >= 0 && rnd("bb", i) < 0.45) {
          const b = Math.min(burst, 40) / 40;
          const vx = 2 + 4 * rnd("bv", i), vy = 1.5 + 2.5 * rnd("bw", i), vz = (rnd("bz", i) - 0.5) * 3;
          return [p[0] + vx * b, Math.max(0.05, p[1] + vy * b - 4.5 * b * b), p[2] + vz * b];
        }
        return p;
      }} />
      {/* the washout's mud fan on the slope */}
      <mesh position={[BOTTOM[0] - 0.3, 0.06, BOTTOM[2] + 0.6]} rotation={[-Math.PI / 2, 0, 0.3]} scale={[1.6 * w, 1.1 * w, 1]}><circleGeometry args={[1, 24]} /><meshStandardMaterial color="#5b4b3b" roughness={1} transparent opacity={0.85} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- the bridge over Carron Water
export const BRIDGE_X = 48;
export const Bridge: React.FC<{ hit?: number; f: number }> = ({ hit = 0, f }) => (
  <group position={[BRIDGE_X, 0, 0]}>
    {/* the deck and its two arch spans */}
    <mesh position={[0, -0.35, 1.1]} {...sh}><boxGeometry args={[11, 0.7, 6.6]} /><meshStandardMaterial color="#7d7468" roughness={0.95} /></mesh>
    {[-2.6, 2.6].map((dx) => <mesh key={dx} position={[dx, -3.4, 1.1]} {...sh}><boxGeometry args={[1.4, 6, 6.2]} /><meshStandardMaterial color="#756c60" roughness={0.95} /></mesh>)}
    {/* the parapets: the left one breaks where the power car strikes it */}
    {[-2.15, 4.35].map((z, side) => Array.from({ length: 11 }, (_, i) => {
      const broken = side === 0 && i >= 2 && i <= 6 && hit > 0;
      const k = broken ? Math.min(1, hit / 30) : 0;
      return (
        <mesh key={`${side}-${i}`} position={[-5 + i + 0.5 + k * (1.5 + i * 0.3), 0.45 + k * (1.6 - 6 * k * k), z - k * (2 + rnd("pz", i) * 2)]} rotation={[k * rnd("pr", i) * 4, k * 2, k * 3 * rnd("pq", i)]} {...sh}>
          <boxGeometry args={[0.98, 0.9, 0.42]} />
          <meshStandardMaterial color="#8c8274" roughness={0.95} />
        </mesh>
      );
    }))}
    {/* the burn */}
    <mesh position={[0, -5.55, -20]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5.6, 70]} /><meshStandardMaterial color="#3a5566" metalness={0.4} roughness={0.15} /></mesh>
    {Array.from({ length: 10 }, (_, i) => <mesh key={`w${i}`} position={[(rnd("rw", i) - 0.5) * 4, -5.5, -40 + ((i * 7 + f * 0.05) % 60)]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5, 1.6, 1]}><circleGeometry args={[0.4, 10]} /><meshStandardMaterial color="#cfe3ef" transparent opacity={0.35} /></mesh>)}
  </group>
);

// ---------------------------------------------------------------- scenery
export const Scenery: React.FC<{ sun: number }> = ({ sun }) => {
  const trees = useMemo(() => Array.from({ length: 140 }, (_, i) => {
    const side = rnd("ts", i);
    const x = -110 + 220 * rnd("tx", i);
    const z = side < 0.55 ? 17 + 35 * rnd("tz", i) : -50 - 25 * rnd("tz", i);
    if (x > 40 && x < 56 && Math.abs(z) < 14) return null;
    return { x, z, s: 0.8 + 1.4 * rnd("tsz", i), c: rnd("tc", i) };
  }).filter(Boolean) as { x: number; z: number; s: number; c: number }[], []);
  return (
    <group>
      {trees.map((t, i) => {
        const y = groundY(t.x, t.z);
        return (
          <group key={i} position={[t.x, y, t.z]}>
            <mesh position={[0, 0.6 * t.s, 0]} castShadow><cylinderGeometry args={[0.08 * t.s, 0.12 * t.s, 1.2 * t.s, 6]} /><meshStandardMaterial color="#4a3a2c" roughness={1} /></mesh>
            <mesh position={[0, 1.7 * t.s, 0]} castShadow><sphereGeometry args={[0.9 * t.s, 10, 8]} /><meshStandardMaterial color={t.c > 0.5 ? "#2f4a2a" : "#3c5630"} roughness={1} /></mesh>
          </group>
        );
      })}
      {/* the field's fence along the top of the cutting */}
      {Array.from({ length: 48 }, (_, i) => { const x = -90 + i * 2.5; if (x > 24) return null; const z = -12.2; const y = groundY(x, z); return <mesh key={`f${i}`} position={[x, y + 0.45, z]} castShadow><boxGeometry args={[0.08, 0.9, 0.08]} /><meshStandardMaterial color="#6b5a47" roughness={1} /></mesh>; })}
      <mesh position={[-33, groundY(-33, -12.2) + 0.75, -12.2]}><boxGeometry args={[114, 0.03, 0.03]} /><meshStandardMaterial color="#9a9a9a" metalness={0.6} roughness={0.4} /></mesh>
      {/* tufts of rough grass and stones on the cutting slopes */}
      <Stones n={3200} seed="tuft" size={0.12} color="#2c3a1c" place={(i) => { const x = -60 + 85 * rnd("tx1", i), z = -12 + 10 * rnd("tz1", i); return [x, groundY(x, z) + 0.05, z]; }} />
      <Stones n={1200} seed="rock" size={0.07} color="#6b665c" place={(i) => { const x = -60 + 85 * rnd("rx1", i), z = -11.5 + 9.5 * rnd("rz1", i); return [x, groundY(x, z) + 0.03, z]; }} />
      <Stones n={1600} seed="tuft2" size={0.13} color="#24331a" place={(i) => { const x = -60 + 85 * rnd("tx2", i), z = 4.5 + 7 * rnd("tz2", i); return [x, groundY(x, z) + 0.05, z]; }} />
      {/* far hills */}
      {Array.from({ length: 9 }, (_, i) => <mesh key={`h${i}`} position={[-160 + i * 40, -6, -120 - (i % 3) * 20]} scale={[38, 16 + (i % 4) * 5, 22]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color={sun > 0.5 ? "#4f6a48" : "#3c4a45"} roughness={1} /></mesh>)}
    </group>
  );
};

/** clouds: low grey storm deck, or broken fair-weather cumulus in the sun */
export const Clouds: React.FC<{ storm: number; f: number }> = ({ storm, f }) => (
  <group>
    {Array.from({ length: 60 }, (_, i) => {
      const x = -200 + ((i * 47 + f * 0.04) % 400), z = -160 + (i % 6) * 40, y = 34 + (i % 4) * 6;
      const s = 18 + (i % 5) * 6;
      const keep = storm > 0.5 || i % 2 === 0;
      if (!keep) return null;
      return <mesh key={i} position={[x, y, z]} scale={[s * 1.5, s * 0.32, s]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={storm > 0.5 ? "#59636d" : "#f6f7f8"} transparent opacity={storm > 0.5 ? 0.9 : 0.8} depthWrite={false} roughness={1} /></mesh>;
    })}
  </group>
);

export const RainFx: React.FC<{ f: number; k: number; at: V3 }> = ({ f, k, at }) =>
  k <= 0.02 ? null : <Rain frame={f} center={[at[0], at[1] + 6, at[2]]} size={[50, 16, 40]} count={Math.round(4200 * k)} length={0.6} speed={0.9} wind={[0.18, 0.04]} opacity={0.5 * k} color="#d7e2ec" seed="carmont" />;

// ---------------------------------------------------------------- the train
export const HST_LIVERY = { body: "#24375e", stripe: "#e9eef4", window: "#141c26", roof: "#717b86", nose: "#24375e" };
const LOCAL_LIVERY = { body: "#1f4a8a", stripe: "#e9eef4", window: "#141c26", roof: "#7a838d", nose: "#f0c419" };
export const CAR = 3.2, PITCH = 3.36;
export type Pose = { x: number; y: number; z: number; yaw: number; roll: number; pitch: number };

/** the six vehicles on the rails, lead nose at x (heading +x, or -x when `south`) */
export function onRails(x: number, south = false): Pose[] {
  return Array.from({ length: 6 }, (_, i) => ({ x: south ? x + i * PITCH : x - i * PITCH, y: 0.03, z: LINE_Z, yaw: south ? Math.PI : 0, roll: 0, pitch: 0 }));
}

/** The derailment, `s` units after the leading wheels struck the gravel (the heap at x≈0): the leading power car drifts
 * off the line, runs on to the bridge, strikes the left parapet and goes over it; the coaches lose their bogies,
 * jackknife and slide down the embankment; the rear power car stops near the line. `S_END` is the wreck at rest. */
export const S_END = 60;
export function crashPoses(s: number): Pose[] {
  const out: Pose[] = [];
  const restK = (v: number, a: number, b: number) => sstep(a, b, v);
  for (let i = 0; i < 6; i++) {
    const behind = i * PITCH;
    const si = s - behind;                     // how far this vehicle's front is past the heap
    // the train decelerates: vehicles bunch up near the bridge
    const sx = si < 0 ? si : si * (1 - 0.0045 * Math.min(si, 40));
    let x = 1 + sx, y = 0.03, z = LINE_Z, yaw = 0, roll = 0, pitch = 0;
    if (si > 0) {
      const off = restK(si, 0, 10);
      z = LINE_Z - 0.9 * off + 0.08 * Math.sin(si * 1.7) * off;
      y = 0.03 + 0.12 * Math.abs(Math.sin(si * 2.1)) * off;
      yaw = 0.05 * Math.sin(si * 0.9) * off;
    }
    if (i === 0) {
      const hit = BRIDGE_X - 4.5;
      if (x > hit) {
        const k = restK(x, hit, hit + 9);
        x = hit + (x - hit) * 0.7;
        z -= 4.2 * k; y -= 5.2 * k * k; roll = -1.45 * k; yaw += 0.55 * k; pitch = -0.25 * Math.sin(k * Math.PI);
      }
      x = Math.min(x, BRIDGE_X + 3);
    } else if (i < 5) {
      // the coaches: past the end of the cutting they jackknife and slide down either side of the embankment
      const k = restK(x, 28 + i * 0.5, 40);
      const side = i % 2 ? 1 : -1;
      x = Math.min(x, 30 + (5 - i) * 2.4 + 3 * k);
      yaw += side * (0.55 + 0.18 * i) * k;
      z += side * (2.8 + 0.6 * i) * k + (side > 0 ? 0.9 : -0.9) * k;
      y -= (2.4 + 0.5 * i) * k;
      roll = side * (i === 3 ? 1.5 : 0.9) * k;
    } else {
      x = Math.min(x, 21);
      yaw += 0.12 * restK(si, 0, 20);
    }
    // off the line, a vehicle rests on the ground beneath it (on its side it sits lower)
    const offK = restK(Math.abs(z - LINE_Z), 0.6, 2.2);
    if (offK > 0) y = y * (1 - offK) + (groundY(x, z) + 0.05 + 0.25 * Math.abs(Math.sin(roll))) * offK;
    out.push({ x, y, z, yaw, roll, pitch });
  }
  return out;
}

const Vehicle: React.FC<{ pose: Pose; kind: "power" | "coach" | "rear"; travelled: number; fire?: number; f: number; local?: boolean }> = ({ pose, kind, travelled, fire = 0, f, local }) => (
  <group position={[pose.x, pose.y, pose.z]} rotation={[pose.roll, pose.yaw, pose.pitch]}>
    {kind === "power" && <Train cars={0} carLength={CAR} nose="highSpeed" pantograph={false} livery={local ? LOCAL_LIVERY : { ...HST_LIVERY, nose: "#f0c419" }} travelled={travelled} />}
    {kind === "coach" && <Train cars={0} carLength={CAR} nose={"" as never} pantograph={false} livery={local ? LOCAL_LIVERY : HST_LIVERY} travelled={travelled} />}
    {kind === "rear" && <Train cars={0} carLength={CAR} nose="highSpeed" pantograph={false} livery={{ ...HST_LIVERY, nose: "#f0c419" }} travelled={travelled} rotation={[0, Math.PI, 0]} />}
    {/* headlights on the leading power car */}
    {kind === "power" && !local && [-0.22, 0.22].map((dz) => <mesh key={dz} position={[CAR / 2 + 0.02, 0.45, dz]} material={glow("#fff6d8", 0.95)}><sphereGeometry args={[0.06, 10, 8]} /></mesh>)}
    {kind === "power" && fire > 0.02 && (
      <group position={[0, 0.9, 0]}>
        {Array.from({ length: 7 }, (_, j) => <mesh key={j} position={[(j - 3) * 0.3, 0.2 + 0.3 * Math.abs(Math.sin(f * 0.3 + j)), 0.1 * (j % 2)]} scale={[0.25, 0.6 + 0.4 * Math.abs(Math.sin(f * 0.21 + j * 1.3)), 0.25]} material={glow(j % 2 ? "#ff7a1a" : "#ffc04a", 0.85 * fire)}><coneGeometry args={[1, 2, 8]} /></mesh>)}
        <pointLight intensity={30 * fire} distance={10} color="#ff8a2a" />
      </group>
    )}
  </group>
);

export const HST: React.FC<{ poses: Pose[]; travelled: number; f: number; fire?: number; smoke?: number }> = ({ poses, travelled, f, fire = 0, smoke = 0 }) => (
  <group>
    {poses.map((p, i) => <Vehicle key={i} pose={p} kind={i === 0 ? "power" : i === 5 ? "rear" : "coach"} travelled={travelled} f={f} fire={i === 0 ? fire : 0} />)}
    {smoke > 0.02 && <Smoke frame={f} at={[poses[0]!.x, poses[0]!.y + 1, poses[0]!.z]} height={14} width={4} count={40} life={150} wind={[1.4, 0, 0.6]} color="#2b2c2e" opacity={0.75 * smoke} seed="hst" />}
  </group>
);

/** the short local train (the last one past the slope, just after seven) */
export const LocalTrain: React.FC<{ x: number; f: number }> = ({ x, f }) => (
  <group>
    <Vehicle pose={{ x, y: 0.03, z: LINE_Z, yaw: 0, roll: 0, pitch: 0 }} kind="power" travelled={x} f={f} local />
    <Vehicle pose={{ x: x - PITCH, y: 0.03, z: LINE_Z, yaw: 0, roll: 0, pitch: 0 }} kind="coach" travelled={x} f={f} local />
  </group>
);

/** the design drawing's lines laid over the real slope (cyan); `split` slides them off the real trench */
export const Ghost: React.FC<{ k: number; split: number; f: number }> = ({ k, split, f }) => {
  if (k <= 0.01) return null;
  const off = 1.8 * split;
  const pts: V3[] = [];
  for (let x = -60; x <= TOP[0]; x += 3) { const p = edgePt(x); pts.push([p[0], p[1] + 0.35, p[2] + off * 0.4]); }
  for (let i = 0; i <= 10; i++) { const p = steepPt(i / 10); pts.push([p[0] + off, p[1] + 0.35, p[2]]); }
  const pulse = 0.75 + 0.25 * Math.sin(f * 0.15);
  return (
    <group>
      {pts.slice(0, -1).map((a, i) => {
        if (i / pts.length > k) return null;
        const s = seg(a, pts[i + 1]!);
        return <mesh key={i} position={s.mid} rotation={s.rot} material={glow(ICE, 0.85 * pulse)}><boxGeometry args={[s.len, 0.14, 0.14]} /></mesh>;
      })}
      {[edgePt(-40), edgePt(-20), steepPt(0.5)].map((c, i) => <mesh key={`c${i}`} position={[c[0] + (i === 2 ? off : 0), c[1] + 0.36, c[2] + (i < 2 ? off * 0.4 : 0)]} rotation={[-Math.PI / 2, 0, 0]} material={glow(ICE, 0.85 * k)}><ringGeometry args={[0.45, 0.55, 24]} /></mesh>)}
    </group>
  );
};

/** a red cross standing over a point (not on the drawing) */
export const Cross3D: React.FC<{ at: V3; k: number; s?: number }> = ({ at, k, s = 1.4 }) => k <= 0.01 ? null : (
  <group position={[at[0], at[1] + 1.6, at[2]]} scale={s * smooth(k)}>
    {[1, -1].map((r) => <mesh key={r} rotation={[0, 0, r * Math.PI / 4]} material={glow(RED, 0.95)}><boxGeometry args={[1.2, 0.16, 0.08]} /></mesh>)}
  </group>
);

/** a ring on the ground around a point */
export const Ring3D: React.FC<{ at: V3; r: number; k: number; color?: string }> = ({ at, r, k, color = RED }) => k <= 0.01 ? null : (
  <mesh position={[at[0], at[1] + 0.25, at[2]]} rotation={[-Math.PI / 2, 0, 0]} material={glow(color, 0.9)}><ringGeometry args={[r, r + 0.12, 48, 1, 0, Math.PI * 2 * k]} /></mesh>
);

export default Ground;
