// The Schoharie Creek Bridge world for the long video (1 unit ≈ 25 ft; the bridge runs west → east along +x, the
// creek flows north along +z, so upstream is -z). Five steel two-girder spans on four concrete frame piers; each pier
// is two columns, a tie beam and a cap on a plinth wall that stands on a wide, shallow spread-footing slab laid on the
// creek bed, ringed with riprap stones. Pier 3 (PIER_X[3]) is the one the flood undermined; pier 2 (PIER_X[2]) went
// ninety minutes later. Pure functions of the frame; no figures here (the beats bring them from params.fig).
import React from "react";
import { glow, mat, Rain, rnd, type V3 } from "../../three/index";

export const AMBER = "#ffb23e", RED = "#ff3b30", BLUE = "#4aa3ff", CREAM = "#f2f4f5";
export const k01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const c = k01(x); return c * c * (3 - 2 * c); };
const q = (x: number, n = 20) => Math.round(k01(x) * n) / n;

// geometry: water surface (flood) at y = 0, creek bed at BED, deck top at DECK
export const SPAN = 4.4, DECK = 2.2, BED = -1.0, WIDTH = 2.4;
export const PIER_X = [-11, -6.6, -2.2, 2.2, 6.6, 11]; // west abutment, piers 1..4, east abutment
export const P3 = PIER_X[3]!, P2 = PIER_X[2]!;
export const SLAB = { w: 1.4, d: 3.2, h: 0.26 };
export const SLAB_TOP = BED + 0.1;

const concrete = () => mat("clay", "#a9a79e", { roughness: 0.85 });
const concreteDark = () => mat("clay", "#86837a", { roughness: 0.9 });
const steel = () => mat("brushed", "#4f6a7d", { roughness: 0.5, metalness: 0.6 });

export type Glows = { girders?: number; piers?: number; columns?: number; plinth?: number; bearings?: number; spans?: number };

/** One concrete frame pier, origin at the slab's centre top: slab → plinth wall → two columns → tie beam → cap. */
export const Pier: React.FC<{ hot?: number; lit?: Glows; edge?: number }> = ({ hot = 0, lit = {}, edge = 0 }) => {
  const top = DECK - 0.4 - SLAB_TOP;
  const hk = q(Math.max(hot, edge));
  const slabMat = hk > 0.02 ? mat("clay", hot > 0.6 ? "#c9553a" : "#c98a3a", { emissive: hot > 0.6 ? RED : AMBER, emissiveIntensity: 0.9 * hk, roughness: 0.8 }) : concrete();
  const pl = q(lit.plinth ?? 0), co = q(lit.columns ?? 0), pi = q(lit.piers ?? 0);
  const plinthMat = pl > 0.02 ? mat("clay", "#9fb7c9", { emissive: BLUE, emissiveIntensity: 0.6 * pl }) : concreteDark();
  const colMat = co + pi > 0.02 ? mat("clay", "#b8c8d4", { emissive: BLUE, emissiveIntensity: 0.55 * Math.max(co, pi) }) : concrete();
  return (
    <group>
      <mesh position={[0, -SLAB.h / 2, 0]} material={slabMat} castShadow receiveShadow><boxGeometry args={[SLAB.w, SLAB.h, SLAB.d]} /></mesh>
      <mesh position={[0, 0.45, 0]} material={plinthMat} castShadow receiveShadow><boxGeometry args={[0.6, 0.9, 2.4]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, 0.45, s * 1.2]} material={plinthMat} castShadow><cylinderGeometry args={[0.3, 0.3, 0.9, 20]} /></mesh>)}
      {[-0.75, 0.75].map((z) => (
        <mesh key={z} position={[0, 0.9 + (top - 0.9) / 2, z]} material={colMat} castShadow receiveShadow><boxGeometry args={[0.34, top - 0.9, 0.34]} /></mesh>
      ))}
      <mesh position={[0, 0.9 + (top - 0.9) * 0.55, 0]} material={colMat} castShadow><boxGeometry args={[0.28, 0.2, 1.5]} /></mesh>
      <mesh position={[0, top + 0.1, 0]} material={colMat} castShadow receiveShadow><boxGeometry args={[0.6, 0.24, WIDTH + 0.2]} /></mesh>
      {/* high-water stains on the plinth */}
      <mesh position={[0.305, 0.7, 0]} material={mat("clay", "#5d5546")}><boxGeometry args={[0.004, 0.14, 2.3]} /></mesh>
      {q(lit.bearings ?? 0) > 0.02 && [-0.55, -0.18, 0.18, 0.55].map((z) => [-0.2, 0.2].map((x) => (
        <mesh key={`${x}${z}`} position={[x, top + 0.27, z]} material={glow(AMBER, 0.9 * q(lit.bearings ?? 0))}><boxGeometry args={[0.14, 0.08, 0.16]} /></mesh>
      )))}
    </group>
  );
};

/** One deck span (local x 0 → SPAN at the deck top): slab, lane lines, parapets, two main girders and floor beams. */
export const Span: React.FC<{ hot?: number; lit?: number; out?: number; children?: React.ReactNode }> = ({ hot = 0, lit = 0, out = 0, children }) => {
  const gm = hot > 0.02 ? mat("brushed", "#b0583a", { emissive: RED, emissiveIntensity: 0.7 * q(hot), roughness: 0.5, metalness: 0.5 })
    : lit > 0.02 ? mat("brushed", "#7fa6c4", { emissive: BLUE, emissiveIntensity: 0.6 * q(lit), roughness: 0.45, metalness: 0.5 }) : steel();
  return (
    <group>
      <mesh position={[SPAN / 2, -0.06, 0]} material={mat("clay", "#8e8f8b")} castShadow receiveShadow><boxGeometry args={[SPAN - 0.03, 0.12, WIDTH]} /></mesh>
      <mesh position={[SPAN / 2, 0.002, 0]} material={mat("clay", "#6d6f6c")}><boxGeometry args={[SPAN - 0.04, 0.004, 0.12]} /></mesh>
      {[-0.6, 0.6].map((z) => <mesh key={z} position={[SPAN / 2, 0.004, z]} material={mat("white", "#e8e2c8")}><boxGeometry args={[SPAN - 0.2, 0.004, 0.025]} /></mesh>)}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[SPAN / 2, 0.08, s * (WIDTH / 2 - 0.04)]} material={concrete()} castShadow><boxGeometry args={[SPAN - 0.04, 0.16, 0.08]} /></mesh>
          <mesh position={[SPAN / 2, 0.2, s * (WIDTH / 2 - 0.04)]} material={steel()}><boxGeometry args={[SPAN - 0.04, 0.03, 0.04]} /></mesh>
        </group>
      ))}
      {/* the two main plate girders */}
      {[-0.8, 0.8].map((z) => (
        <group key={z} position={[SPAN / 2, -0.36, z]}>
          <mesh material={gm} castShadow><boxGeometry args={[SPAN - 0.06, 0.5, 0.05]} /></mesh>
          <mesh position={[0, -0.25, 0]} material={gm} castShadow><boxGeometry args={[SPAN - 0.06, 0.04, 0.24]} /></mesh>
          <mesh position={[0, 0.23, 0]} material={gm}><boxGeometry args={[SPAN - 0.06, 0.035, 0.2]} /></mesh>
          {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-SPAN / 2 + 0.25 + i * (SPAN - 0.5) / 8, 0, 0.03]} material={gm}><boxGeometry args={[0.025, 0.46, 0.03]} /></mesh>)}
        </group>
      ))}
      {/* floor beams between them */}
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0.25 + i * (SPAN - 0.5) / 6, -0.26, 0]} material={steel()}><boxGeometry args={[0.05, 0.24, 1.6]} /></mesh>)}
      {out > 0.02 && <mesh position={[SPAN / 2, 0.02, 0]} material={glow(lit > 0 ? BLUE : AMBER, 0.35 * q(out))}><boxGeometry args={[SPAN, 0.02, WIDTH + 0.1]} /></mesh>}
      {children}
    </group>
  );
};

export type PierState = { drop?: number; tilt?: number; hot?: number; edge?: number };
export type SpanState = { fold?: number; hinge?: "left" | "right"; hot?: number; lit?: number; out?: number; riders?: React.ReactNode };
/** The whole bridge. `piers[i]` (i = 1..4) and `spans[i]` (i = 0..4, span i runs from PIER_X[i] to PIER_X[i+1]). A pier's
 * `tilt` drops its upstream (-z) end when positive, its downstream end when negative. */
export const Bridge: React.FC<{ piers?: Record<number, PierState>; spans?: Record<number, SpanState>; lit?: Glows }> = ({ piers = {}, spans = {}, lit = {} }) => (
  <group>
    {PIER_X.map((x, i) => {
      if (i === 0 || i === PIER_X.length - 1) {
        const s = i === 0 ? -1 : 1;
        return (
          <group key={i}>
            <mesh position={[x + s * 0.7, (DECK + BED) / 2 - 0.1, 0]} material={concreteDark()} castShadow receiveShadow><boxGeometry args={[1.4, DECK - BED - 0.2, WIDTH + 0.8]} /></mesh>
            {[-1, 1].map((w) => <mesh key={w} position={[x + s * 1.2, (DECK + BED) / 2 - 0.2, w * (WIDTH / 2 + 0.9)]} rotation={[0, w * s * 0.5, 0]} material={concreteDark()} castShadow><boxGeometry args={[2, DECK - BED - 0.4, 0.3]} /></mesh>)}
          </group>
        );
      }
      const st = piers[i] ?? {};
      const drop = st.drop ?? 0, tilt = st.tilt ?? 0;
      return (
        <group key={i} position={[x, SLAB_TOP - 1.8 * drop, 0]} rotation-x={-tilt}>
          <Pier hot={st.hot} edge={st.edge} lit={{ columns: i === 3 ? lit.columns : 0, plinth: i === 3 ? lit.plinth : 0, piers: lit.piers !== undefined ? k01(lit.piers * 4 - (i - 1)) : 0, bearings: i === 3 ? lit.bearings : 0 }} />
        </group>
      );
    })}
    {[0, 1, 2, 3, 4].map((i) => {
      const st = spans[i] ?? {};
      const x0 = PIER_X[i]!, fold = st.fold ?? 0;
      const right = st.hinge === "right";
      const ang = fold * Math.atan2(DECK - BED - 0.3, SPAN);
      return (
        <group key={i} position={[right ? x0 + SPAN : x0, DECK, 0]} rotation-z={right ? ang : -ang}>
          <group position={[right ? -SPAN : 0, -fold * fold * 0.35, 0]}>
            <Span hot={st.hot} lit={st.lit ?? lit.girders ?? 0} out={st.out ?? lit.spans ?? 0}>{st.riders}</Span>
          </group>
        </group>
      );
    })}
  </group>
);

/** The ring of riprap stones round a slab (local to the slab's centre top). `left` 0..1 of them still there; the
 * upstream ones (-z) go first, rolling downstream (+z) as `wash` goes 0 → 1. `add` 0..1 drops the missing ones back in. */
export const Stones: React.FC<{ left?: number; wash?: number; add?: number; seed?: string; lit?: number; safe?: number }> = ({ left = 1, wash = 1, add = 0, seed = "rip", lit = 0, safe = 0 }) => {
  const n = 46;
  const stone = lit > 0.02 ? mat("clay", "#9a9a90", { emissive: "#ffd28a", emissiveIntensity: 0.4 * q(lit), roughness: 0.95 }) : mat("clay", "#8a8a82", { roughness: 0.95 });
  const fresh = mat("clay", "#a7a69c", { emissive: BLUE, emissiveIntensity: 0.25 * q(safe + add), roughness: 0.9 });
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r = (k: number) => rnd(seed, i * 7 + k);
        const ring = i % 2;
        const rx = SLAB.w / 2 + 0.2 + ring * 0.24 + r(0) * 0.08, rz = SLAB.d / 2 + 0.2 + ring * 0.24 + r(1) * 0.08;
        const x = Math.cos(a) * rx, z = Math.sin(a) * rz;
        const upstream = 0.5 - 0.5 * Math.sin(a);
        const order = upstream * 0.8 + r(2) * 0.2;
        const s = 0.13 + r(3) * 0.08;
        const gone = order > left;
        if (gone) {
          const back = add > 0 ? k01((add - (order - left) / Math.max(0.01, 1 - left) * 0.7) * 3) : 0;
          if (back > 0) return <mesh key={i} position={[x, -0.02 + s * 0.4 + (1 - back) * 2.2, z]} rotation={[r(5) * 3, r(6) * 3, 0]} material={fresh} castShadow><dodecahedronGeometry args={[s, 0]} /></mesh>;
          const g = k01((wash - (1 - order) * 0.5) * 2);
          if (g >= 1) return null;
          return <mesh key={i} position={[x + (r(4) - 0.5) * 0.4 * g, -0.02 + s * 0.4 - g * 0.12, z + g * 3.8]} rotation={[r(5) * 3 + g * 5, r(6) * 3, g * 2]} material={stone} castShadow><dodecahedronGeometry args={[s, 0]} /></mesh>;
        }
        return <mesh key={i} position={[x, -0.02 + s * 0.4, z]} rotation={[r(5) * 3, r(6) * 3, 0]} material={stone} castShadow><dodecahedronGeometry args={[s, 0]} /></mesh>;
      })}
    </group>
  );
};

/** The creek bed round one pier (local: the slab's centre top at the origin), `half` wide either side in x. A hollow
 * grows from upstream under the slab as `scour` goes 0 → 1. `open` drops the +x block so a camera on the +x side sees
 * the section; the cut faces carry soil strata. */
export const Bed: React.FC<{ scour?: number; half?: number; depth?: number; open?: boolean; soil?: number; safe?: number }> = ({ scour = 0, half = 2.2, depth = 14, open = false, soil = 0, safe = 0 }) => {
  const sk = q(soil), sf = q(safe);
  const soilM = sk > 0.02 ? mat("clay", "#7a5a34", { emissive: "#ff9d2e", emissiveIntensity: 0.35 * sk, roughness: 1 }) : sf > 0.02 ? mat("clay", "#5a5a52", { emissive: BLUE, emissiveIntensity: 0.3 * sf, roughness: 1 }) : mat("clay", "#5a4630", { roughness: 1 });
  const gravel = mat("clay", "#7a6a52", { roughness: 1 });
  const deep = 2.0;
  const hx = SLAB.w / 2 + 0.6, hz0 = -SLAB.d / 2 - 0.9;
  const hz1 = hz0 + (SLAB.d + 0.9) * (0.12 + 0.88 * scour);
  const hd = 0.12 + 0.95 * scour;
  const under = -SLAB.h, top = under + 0.1;
  const side = half - hx;
  return (
    <group>
      <mesh position={[-(hx + side / 2), top - deep / 2, 0]} material={soilM} receiveShadow><boxGeometry args={[side, deep, depth]} /></mesh>
      {!open && <mesh position={[hx + side / 2, top - deep / 2, 0]} material={soilM} receiveShadow><boxGeometry args={[side, deep, depth]} /></mesh>}
      <mesh position={[0, top - deep / 2, (-depth / 2 + hz0) / 2]} material={soilM} receiveShadow><boxGeometry args={[hx * 2, deep, hz0 + depth / 2]} /></mesh>
      <mesh position={[0, top - deep / 2, (hz1 + depth / 2) / 2]} material={soilM} receiveShadow><boxGeometry args={[hx * 2, deep, depth / 2 - hz1]} /></mesh>
      <mesh position={[0, top - hd - deep / 2, (hz0 + hz1) / 2]} material={mat("clay", "#2a1f14", { roughness: 1 })} receiveShadow><boxGeometry args={[hx * 2, deep, Math.max(0.01, hz1 - hz0)]} /></mesh>
      {open && [0.3, 0.75, 1.3].map((d, i) => (
        <mesh key={i} position={[hx + 0.002, top - d, 0]} rotation={[0, Math.PI / 2, 0]} material={mat("clay", ["#6b5236", "#4a3a26", "#3a2e20"][i]!, { roughness: 1 })}><planeGeometry args={[depth, 0.06]} /></mesh>
      ))}
      {Array.from({ length: 80 }, (_, i) => {
        const x = (rnd("gr", i) - 0.5) * half * 1.8, z = (rnd("gr", i + 500) - 0.5) * depth * 0.8;
        if (Math.abs(x) < hx && z > hz0 && z < hz1) return null;
        if (open && x > hx) return null;
        return <mesh key={i} position={[x, top + 0.02, z]} material={gravel}><dodecahedronGeometry args={[0.04 + rnd("gr", i + 900) * 0.05, 0]} /></mesh>;
      })}
    </group>
  );
};

/** The creek's water: a surface at `level` flowing along +z with foam streaks; `murk` draws the water body (for shots
 * looking through it), cut at x = `cutX` so the section shows. `clear` is calm green water, otherwise flood brown. */
export const Water: React.FC<{ f: number; level?: number; clear?: boolean; murk?: number; cutX?: number; speed?: number; size?: number }> = ({ f, level = 0, clear = false, murk = 0, cutX, speed = 0.05, size = 60 }) => {
  const col = clear ? "#3f6f6a" : "#5b4630";
  return (
    <group>
      <mesh position={[0, level, 0]} rotation-x={-Math.PI / 2} receiveShadow material={mat("glossy", col, { roughness: clear ? 0.55 : 0.45, transparent: murk > 0, opacity: murk > 0 ? 0.6 : 1, side: 2 })}>
        <planeGeometry args={[size, size]} />
      </mesh>
      {Array.from({ length: clear ? 30 : 80 }, (_, i) => {
        const x = (rnd("foam", i) - 0.5) * 24;
        const z = ((rnd("foam", i + 100) * size + f * speed * (clear ? 0.3 : 1) * (0.7 + rnd("foam", i + 200) * 0.6)) % size) - size / 2;
        const len = 0.6 + rnd("foam", i + 300) * 1.4;
        return <mesh key={i} position={[x, level + 0.012, z]} rotation-x={-Math.PI / 2} material={glow(clear ? "#cfe6e0" : "#d8cbb4", clear ? 0.1 : 0.2)}><planeGeometry args={[0.05 + rnd("foam", i + 400) * 0.08, len]} /></mesh>;
      })}
      {murk > 0 && (
        <mesh position={[cutX !== undefined ? cutX - 6 : 0, (level + BED - 1.2) / 2, 0]} material={mat("glass", clear ? "#4b8a80" : "#6a5132", { transparent: true, opacity: 0.08 * murk, roughness: 1, transmission: 0, depthWrite: false })}>
          <boxGeometry args={[12, level - BED + 1.2, 16]} />
        </mesh>
      )}
    </group>
  );
};

/** Silt streaks racing along +z near the bed (around local x 0), `swirl` 0..1 bends some into a whirl at `nose`. */
export const Silt: React.FC<{ f: number; swirl?: number; nose?: V3; n?: number; k?: number }> = ({ f, swirl = 0, nose = [0, 0, 0], n = 70, k = 1 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const r = (j: number) => rnd("silt", i * 5 + j);
      if (r(0) < 0.55 * swirl) {
        const a = f * 0.18 * (0.8 + r(1) * 0.5) + r(2) * 6.28;
        const rad = 0.25 + r(3) * 0.6;
        const y = nose[1] + 0.8 - ((f * 0.01 * (0.6 + r(4)) + r(4)) % 1) * 1.0;
        return <mesh key={i} position={[nose[0] + Math.cos(a) * rad, y, nose[2] + Math.sin(a) * rad * 0.7]} material={glow("#c9a878", 0.55 * k)}><sphereGeometry args={[0.022, 8, 8]} /></mesh>;
      }
      const z = ((r(1) * 14 + f * 0.09 * (0.7 + r(2) * 0.6)) % 14) - 7;
      return <mesh key={i} position={[(r(3) - 0.5) * 3.5, BED + 0.15 + r(4) * 0.9, z]} material={glow("#d9bb8a", 0.32 * k)}><boxGeometry args={[0.012, 0.012, 0.25 + r(2) * 0.3]} /></mesh>;
    })}
  </group>
);

/** The valley either side of the creek: grassy slopes, dark spruce, the road approaches; `snow` patches on the slopes. */
export const Banks: React.FC<{ snow?: number; streams?: number; f?: number }> = ({ snow = 0, streams = 0, f = 0 }) => {
  const grass = mat("clay", "#4b5a3c", { roughness: 1 });
  const tree = mat("clay", "#22301f", { roughness: 1 });
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 18, DECK / 2 - 0.6, 0]} material={grass} receiveShadow><boxGeometry args={[14, DECK + 2.6, 60]} /></mesh>
          <mesh position={[s * 30, 3.5, 0]} rotation={[0, 0, s * 0.18]} material={grass} receiveShadow><boxGeometry args={[14, 8, 60]} /></mesh>
          <mesh position={[s * 18, DECK + 0.71, 0]} material={mat("clay", "#55575a")}><boxGeometry args={[14, 0.02, WIDTH]} /></mesh>
          {Array.from({ length: 40 }, (_, i) => {
            const x = s * (12 + rnd("tr", i + (s > 0 ? 60 : 0)) * 14), z = (rnd("tr", i + 200 + (s > 0 ? 60 : 0)) - 0.5) * 50;
            if (Math.abs(z) < 2.2) return null;
            const h = 1.2 + rnd("tr", i + 400) * 1.4;
            const y0 = DECK + 0.7 + (Math.abs(x) > 23 ? (Math.abs(x) - 23) * 0.18 : 0);
            return <mesh key={i} position={[x, y0 + h / 2, z]} material={tree} castShadow><coneGeometry args={[0.4, h, 7]} /></mesh>;
          })}
          {snow > 0.02 && Array.from({ length: 16 }, (_, i) => {
            const x = s * (22 + rnd("sn", i) * 14), z = (rnd("sn", i + 50) - 0.5) * 50;
            return <mesh key={`s${i}`} position={[x, DECK + 0.75 + (Math.abs(x) - 23) * 0.18 + 0.02, z]} rotation={[-Math.PI / 2, 0, s * 0.18]} material={mat("clay", "#e6ecef", { roughness: 0.9 })}><circleGeometry args={[1 + rnd("sn", i + 80) * 1.4, 10]} /></mesh>;
          })}
          {streams > 0.02 && Array.from({ length: 5 }, (_, i) => {
            const z = -18 + i * 8 + s * 2;
            return Array.from({ length: 10 }, (_, j) => {
              const u = ((j / 10 + f * 0.01) % 1);
              const x = s * (34 - u * 22);
              return <mesh key={`st${i}${j}`} position={[x, DECK + 0.8 + Math.max(0, (Math.abs(x) - 23) * 0.18), z + Math.sin(u * 6 + i) * 0.6]} material={glow("#9fd0ff", 0.7 * q(streams) * (1 - u * 0.5))}><boxGeometry args={[0.9, 0.05, 0.14]} /></mesh>;
            });
          })}
        </group>
      ))}
    </group>
  );
};

/** A car (nose +x), headlights on; `color` the body. Local origin on the road surface. */
export const Car: React.FC<{ color?: string; police?: boolean; f?: number }> = ({ color = "#7d2a24", police, f = 0 }) => (
  <group>
    <mesh position={[0, 0.08, 0]} material={mat("glossy", police ? "#f2f2ee" : color, { roughness: 0.3 })} castShadow><boxGeometry args={[0.62, 0.1, 0.26]} /></mesh>
    <mesh position={[-0.04, 0.17, 0]} material={mat("glass", "#2b3640", { roughness: 0.1, transparent: true, opacity: 0.6 })}><boxGeometry args={[0.32, 0.09, 0.24]} /></mesh>
    {/* the driver: a faceless head and shoulders behind the windscreen */}
    <mesh position={[0.0, 0.16, -0.06]} material={mat("clay", "#2a2f36")}><boxGeometry args={[0.06, 0.05, 0.08]} /></mesh>
    <mesh position={[0.0, 0.2, -0.06]} material={mat("clay", "#c9a58a")}><sphereGeometry args={[0.025, 10, 10]} /></mesh>
    {[-0.2, 0.2].map((x) => [-0.13, 0.13].map((z) => <mesh key={`${x}${z}`} position={[x, 0.04, z]} rotation-x={Math.PI / 2} material={mat("rubber")}><cylinderGeometry args={[0.045, 0.045, 0.03, 12]} /></mesh>))}
    {[-0.08, 0.08].map((z) => <mesh key={z} position={[0.315, 0.09, z]} material={glow("#fff3c4")}><sphereGeometry args={[0.024, 8, 8]} /></mesh>)}
    {[-0.08, 0.08].map((z) => <mesh key={`r${z}`} position={[-0.315, 0.09, z]} material={glow("#ff3a2a", 0.85)}><sphereGeometry args={[0.02, 8, 8]} /></mesh>)}
    {police && [-0.06, 0.06].map((z, i) => <mesh key={`p${z}`} position={[-0.02, 0.235, z]} material={glow(i ? "#3d7bff" : "#ff2a1a", Math.floor(f / 5) % 2 === i ? 1 : 0.2)}><boxGeometry args={[0.08, 0.03, 0.08]} /></mesh>)}
    <pointLight position={[0.8, 0.12, 0]} intensity={0.7} distance={2.4} color="#fff3c4" />
  </group>
);

/** A tractor-trailer (nose +x): cab and a long box trailer. */
export const Semi: React.FC = () => (
  <group>
    <mesh position={[0.95, 0.2, 0]} material={mat("glossy", "#2d5a8a", { roughness: 0.35 })} castShadow><boxGeometry args={[0.42, 0.32, 0.3]} /></mesh>
    <mesh position={[1.1, 0.28, 0]} material={mat("glass", "#1f2a33", { transparent: true, opacity: 0.7 })}><boxGeometry args={[0.1, 0.14, 0.28]} /></mesh>
    <mesh position={[-0.15, 0.3, 0]} material={mat("clay", "#e8e4da", { roughness: 0.7 })} castShadow receiveShadow><boxGeometry args={[1.7, 0.46, 0.32]} /></mesh>
    <mesh position={[-0.15, 0.3, 0.162]} material={mat("clay", "#b02a26")}><boxGeometry args={[1.5, 0.06, 0.002]} /></mesh>
    {[1.0, 0.7, -0.6, -0.85].map((x) => [-0.14, 0.14].map((z) => <mesh key={`${x}${z}`} position={[x, 0.05, z]} rotation-x={Math.PI / 2} material={mat("rubber")}><cylinderGeometry args={[0.055, 0.055, 0.04, 12]} /></mesh>))}
    {[-0.09, 0.09].map((z) => <mesh key={z} position={[1.165, 0.12, z]} material={glow("#fff3c4")}><sphereGeometry args={[0.028, 8, 8]} /></mesh>)}
    <pointLight position={[1.8, 0.15, 0]} intensity={0.8} distance={2.8} color="#fff3c4" />
  </group>
);

export const RainFall: React.FC<{ f: number; center?: V3; size?: V3; k?: number }> = ({ f, center = [0, 3, 0], size = [30, 10, 24], k = 1 }) =>
  k > 0.02 ? <Rain frame={f} center={center} size={size} count={1200} opacity={0.28 * k} wind={[0.16, 0.02]} /> : null;

/** A line laid along a path (a measured line, a current): `to` 0..1 how much is drawn. */
export function pathPoint(pts: V3[], u: number): V3 {
  const L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1], pts[i]![2] - pts[i - 1]![2]));
  const d = k01(u) * L[L.length - 1]!;
  let i = 1; while (i < pts.length - 1 && L[i]! < d) i++;
  const a = pts[i - 1]!, b = pts[i]!, k = (d - L[i - 1]!) / Math.max(1e-6, L[i]! - L[i - 1]!);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
export const Line3D: React.FC<{ pts: V3[]; from?: number; to: number; color: string; w?: number; opacity?: number }> = ({ pts, from = 0, to, color, w = 0.12, opacity = 1 }) => {
  if (to <= from + 0.001) return null;
  const n = 60;
  const segs: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n;
    if (u1 < from || u0 > to) continue;
    const a = pathPoint(pts, Math.max(u0, from)), b = pathPoint(pts, Math.min(u1, to));
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]); if (len < 1e-4) continue;
    segs.push(<mesh key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[0, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 0]} material={glow(color, opacity)}><boxGeometry args={[len + 0.02, w * 0.5, w]} /></mesh>);
  }
  return <group>{segs}</group>;
};

/** A sign board on two posts (local origin on the ground). */
export const Board3D: React.FC<{ at: V3; k: number; w?: number; yaw?: number; color?: string }> = ({ at, k, w = 3, yaw = 0, color = "#1f4d2e" }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={[1, Math.max(0.01, k), 1]}>
    {[-w / 2 + 0.2, w / 2 - 0.2].map((dx) => <mesh key={dx} position={[dx, 0.6, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 1.2, 6]} /><meshStandardMaterial color="#d8d8d8" metalness={0.4} roughness={0.5} /></mesh>)}
    <mesh position={[0, 1.45, 0]} castShadow><boxGeometry args={[w, 0.9, 0.08]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
  </group>
);

export default Bridge;
