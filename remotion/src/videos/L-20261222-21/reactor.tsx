// reactor: the things this video's places share. A pressurized-water reactor vessel (a steel cylinder with a domed
// lid and head, cut open on its front quarter), its core of square fuel assemblies, the control rod drives on the
// lid; a fuel rod with its pellet stack; a square assembly of rods; an atom's nucleus; pipes, a dial gauge, a ghost
// icon struck out in red, a steam plume. After the NRC's pressurized-water-reactor diagram and the DOE's Nuclear 101
// page (pellets in sealed rods, rods bundled into square assemblies, control rods entering the core from above).
// All procedural; no figures in here (they come from params.fig).
import React from "react";
import { glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { lerpV, q } from "./kit";

type Group = React.JSX.IntrinsicElements["group"];
export const HOT = "#ff8a3d";
export const COLD = "#3d9bff";
export const CHER = "#57b8ff";
export const URAN = "#ffb340";
export const RED = "#ff4a3d";
export const STEEL = "#9aa3b2";

/** Brushed metal toned down for this video: the stage environment otherwise turns big metal masses white. */
export const MET = { metalness: 0.25, roughness: 0.6, envMapIntensity: 0.25 };

/** A see-through tint for big volumes (water, a glow round the core): unlit, no emissive, so a large surface at low
 * opacity stays a tint instead of washing the frame out. Use as a mesh child. */
export const Tint: React.FC<{ c: string; o: number }> = ({ c, o }) => <meshBasicMaterial color={c} transparent opacity={q(o)} depthWrite={false} toneMapped={false} />;

/** A share 0..1 read from a figure string the script filled in ("92%" gives 0.92); 0 when there is none. */
export const pct = (s?: string) => { const v = parseFloat(String(s ?? "").replace(/[^0-9.]/g, "")); return Number.isFinite(v) ? Math.max(0, Math.min(1, v / 100)) : 0; };

/** A solid pipe from a to b (radius r) in a material. */
export const Pipe: React.FC<{ a: V3; b: V3; r?: number; m?: ReturnType<typeof mat> }> = ({ a, b, r = 0.2, m }) => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  if (L < 1e-4) return null;
  const th = Math.acos(Math.max(-1, Math.min(1, d[1] / L)));
  const ph = Math.atan2(d[0], d[2]);
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[th, ph, 0, "YXZ"]} material={m ?? mat("brushed", STEEL, MET)}>
      <cylinderGeometry args={[r, r, L, 20, 1]} />
    </mesh>
  );
};

/** Beads flowing along a polyline (looping), `t` frames, `n` beads, colour, size. */
export function flowPts(path: V3[], t: number, n: number, speed = 0.012): V3[] {
  const seg: number[] = [0];
  for (let i = 1; i < path.length; i++) { const a = path[i - 1]!, b = path[i]!; seg.push(seg[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
  const L = seg[seg.length - 1]!;
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const s = ((((t * speed) + i / n) % 1) + 1) % 1 * L;
    let j = 1; while (j < seg.length - 1 && seg[j]! < s) j++;
    const u = (s - seg[j - 1]!) / Math.max(1e-6, seg[j]! - seg[j - 1]!);
    out.push(lerpV(path[j - 1]!, path[j]!, u));
  }
  return out;
}

/** A red cross (two bars) facing +z, drawn on over k (0..1). */
export const Cross: React.FC<Group & { k: number; s?: number }> = ({ k, s = 1, ...g }) => (k <= 0.02 ? null : (
  <group {...g} scale={q(0.6 + 0.4 * k)}>
    <mesh rotation-z={Math.PI / 4} material={glow(RED, q(k))}><boxGeometry args={[s * 1.3, s * 0.15, 0.05]} /></mesh>
    <mesh rotation-z={-Math.PI / 4} material={glow(RED, q(k))}><boxGeometry args={[s * 1.3, s * 0.15, 0.05]} /></mesh>
  </group>
));

/** A ghost flame (three flickering cones), opacity o. */
export const Flame: React.FC<Group & { f: number; o: number }> = ({ f, o, ...g }) => (o <= 0.02 ? null : (
  <group {...g}>
    {[0, 1, 2].map((i) => {
      const h = 1 + 0.25 * Math.sin(f * 0.4 + i * 2);
      return (
        <mesh key={i} position={[(i - 1) * 0.28, h * 0.5, 0]} scale={[1 - 0.25 * Math.abs(i - 1), h, 1]} material={glow(i === 1 ? "#ffd27a" : "#ff7a2e", q(0.6 * o))}>
          <coneGeometry args={[0.32, 1, 16, 1, true]} />
        </mesh>
      );
    })}
  </group>
));

/** A ghost puff of smoke: grey spheres rising, opacity o, progress t (0..1). */
export const Smoke: React.FC<Group & { o: number; t: number }> = ({ o, t, ...g }) => (o <= 0.02 ? null : (
  <group {...g}>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[0.3 * Math.sin(i * 2.1), 0.5 + i * 0.45 + t * 0.8, 0.2 * Math.cos(i)]} material={mat("clay", "#8c8f96", { transparent: true, opacity: q(0.55 * o) })}>
        <sphereGeometry args={[0.3 + 0.1 * i + 0.2 * t, 16, 12]} />
      </mesh>
    ))}
  </group>
));

/** A steam plume: soft white spheres rolling up from `at`, height h, k 0..1 how full. */
export const Plume: React.FC<{ f: number; at: V3; k: number; h?: number; w?: number; seed?: string }> = ({ f, at, k, h = 6, w = 1.6, seed = "pl" }) => (k <= 0.02 ? null : (
  <group position={at}>
    {Array.from({ length: 9 }, (_, i) => {
      const u = ((f * 0.006 + i / 9) % 1);
      const r = w * (0.5 + 0.9 * u);
      return (
        <mesh key={i} position={[u * 1.6 + 0.3 * Math.sin(i * 1.7), u * h * k, 0.3 * Math.cos(i * 2.3)]} material={mat("clay", "#eef1f6", { transparent: true, opacity: q(0.5 * k * (1 - u * 0.8)), depthWrite: false })}>
          <sphereGeometry args={[r * (0.8 + 0.3 * rnd(seed, i)), 16, 12]} />
        </mesh>
      );
    })}
  </group>
));

/** A dial gauge facing +z: dark face, ring, ticks, a needle at k (0..1 of its sweep), radius r. */
export const Dial: React.FC<Group & { k: number; r?: number; color?: string; lit?: number }> = ({ k, r = 0.8, color = TECH.amber, lit = 1, ...g }) => {
  const a0 = -Math.PI * 0.75, a = a0 + Math.PI * 1.5 * Math.max(0, Math.min(1, k));
  return (
    <group {...g}>
      <mesh rotation-x={Math.PI / 2} material={mat("glossy", "#0b1020")}><cylinderGeometry args={[r, r, 0.08, 40]} /></mesh>
      <mesh position={[0, 0, 0.045]} material={glow(color, q(0.4 + 0.6 * lit))}><ringGeometry args={[r * 0.9, r, 48]} /></mesh>
      {Array.from({ length: 11 }, (_, i) => {
        const t = a0 + (Math.PI * 1.5 * i) / 10;
        return <mesh key={i} position={[Math.sin(t) * r * 0.76, Math.cos(t) * r * 0.76, 0.05]} rotation-z={-t} material={glow(TECH.white, 0.7)}><boxGeometry args={[r * 0.04, r * 0.12, 0.01]} /></mesh>;
      })}
      <group position={[0, 0, 0.07]} rotation-z={-a}>
        <mesh position={[0, r * 0.34, 0]} material={glow(RED, 1)}><boxGeometry args={[r * 0.06, r * 0.68, 0.02]} /></mesh>
      </group>
      <mesh position={[0, 0, 0.08]} material={glow(TECH.white, 1)}><sphereGeometry args={[r * 0.07, 10, 8]} /></mesh>
    </group>
  );
};

// ------------------------------------------------------------------ fuel
/** One fuel rod, length L, radius r (along y, centred). `see` 0..1 turns the cladding see-through over its pellet
 * stack; `fill` 0..1 how much of the stack is in; `hot` 0..1 the pellets' amber. */
export const FuelRod: React.FC<Group & { L?: number; r?: number; see?: number; fill?: number; hot?: number; caps?: number }> = ({ L = 4, r = 0.09, see = 0, fill = 1, hot = 0, caps = 1, ...g }) => {
  const n = 18, ph = (L * 0.92) / n;
  const shown = Math.round(n * Math.max(0, Math.min(1, fill)));
  return (
    <group {...g}>
      <mesh material={mat("brushed", "#7d8592", { ...MET, transparent: see > 0.02, opacity: q(1 - 0.8 * see) })}><cylinderGeometry args={[r, r, L, 16, 1, true]} /></mesh>
      {caps > 0.02 && [-1, 1].map((s) => <mesh key={s} position={[0, s * (L / 2 + 0.03 * caps), 0]} material={mat("brushed", "#d0d5de", MET)}><cylinderGeometry args={[r * 1.02, r * 0.8, 0.08, 16]} /></mesh>)}
      {see > 0.02 && Array.from({ length: shown }, (_, i) => (
        <mesh key={i} position={[0, -L * 0.46 + ph * (i + 0.5), 0]} material={mat("ceramic", hot > 0.05 ? "#5a3a22" : "#3a3a3e", { emissive: URAN, emissiveIntensity: q(0.15 + 1.6 * hot), roughness: 0.7 })}>
          <cylinderGeometry args={[r * 0.82, r * 0.82, ph * 0.9, 16]} />
        </mesh>
      ))}
    </group>
  );
};

/** A ceramic pellet (a short cylinder with chamfers), radius r. */
export const Pellet: React.FC<Group & { r?: number; hot?: number }> = ({ r = 0.3, hot = 0, ...g }) => (
  <group {...g}>
    <mesh material={mat("ceramic", "#3b3b40", { emissive: URAN, emissiveIntensity: q(0.1 + 1.4 * hot), roughness: 0.75 })}><cylinderGeometry args={[r, r, r * 2.2, 28]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[0, s * r * 1.12, 0]} material={mat("ceramic", "#45454b", { emissive: URAN, emissiveIntensity: q(0.08 + 1.2 * hot) })}><cylinderGeometry args={[r * 0.88, r, r * 0.08, 28]} /></mesh>)}
  </group>
);

/** A square fuel assembly: an n×n grid of rods (pitch p, height H), `rows` 0..1 how many rows are in, spacer grids
 * (`grids` 0..1 how many), a top and bottom nozzle (`nozzle` 0..1). Drawn with instanced-free simple meshes. */
export const AssemblyRods: React.FC<Group & { n?: number; p?: number; H?: number; rows?: number; grids?: number; nozzle?: number; hot?: number; tint?: string }> = ({ n = 9, p = 0.22, H = 5, rows = 1, grids = 1, nozzle = 1, hot = 0, tint = "#b8bec9", ...g }) => {
  const shownRows = Math.round(n * Math.max(0, Math.min(1, rows)));
  const half = ((n - 1) * p) / 2;
  const nG = Math.round(5 * Math.max(0, Math.min(1, grids)));
  return (
    <group {...g}>
      {Array.from({ length: shownRows }, (_, i) => Array.from({ length: n }, (_, j) => (
        <mesh key={`${i}-${j}`} position={[-half + j * p, 0, -half + i * p]} material={mat("brushed", tint === "#b8bec9" ? "#8a919c" : tint, hot > 0.02 ? { ...MET, emissive: HOT, emissiveIntensity: q(0.6 * hot) } : MET)}>
          <cylinderGeometry args={[p * 0.38, p * 0.38, H, 8, 1, true]} />
        </mesh>
      )))}
      {Array.from({ length: nG }, (_, i) => (
        <mesh key={`g${i}`} position={[0, -H * 0.42 + (i * H * 0.84) / 4, 0]} material={mat("brushed", "#cfd5df", { ...MET, transparent: true, opacity: 0.85 })}>
          <boxGeometry args={[n * p + 0.04, 0.08, n * p + 0.04]} />
        </mesh>
      ))}
      {nozzle > 0.02 && (
        <>
          <mesh position={[0, H / 2 + 0.12 + 0.6 * (1 - nozzle), 0]} material={mat("brushed", "#d6dbe3", MET)}><boxGeometry args={[n * p + 0.06, 0.22, n * p + 0.06]} /></mesh>
          <mesh position={[0, -H / 2 - 0.12, 0]} material={mat("brushed", "#c3c9d3", MET)}><boxGeometry args={[n * p + 0.06, 0.22, n * p + 0.06]} /></mesh>
        </>
      )}
    </group>
  );
};

/** The slots of a core seen from above: the squares of a roughly circular core, `R` slots across the radius. */
export function coreSlots(R = 6): [number, number][] {
  const out: [number, number][] = [];
  for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) if (Math.hypot(i, j) <= R + 0.35) out.push([i, j]);
  return out.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
}

// ------------------------------------------------------------------ the vessel
/** The reactor vessel: a steel cylinder (radius 2.2, height 7, base at y=0) with a hemispherical bottom head and a
 * domed lid, cut open on its front (`cut` 0..1 how much of the front quarter is gone), the core of assemblies inside
 * (`glowK` 0..1), water inside (`water` 0..1 level), control rods (`rods` 0..1 inserted), their drives on the lid,
 * two nozzles (hot leg on +x, cold leg on -x). */
export const Vessel: React.FC<Group & { f: number; cut?: number; glowK?: number; water?: number; rods?: number; flow?: number; drives?: number; lift?: number; bright?: number; sparks?: number[] }> = ({ f, cut = 1, glowK = 0.6, water = 1, rods = 0.2, flow = 0.5, drives = 1, lift = 0, bright = 0, sparks = [], ...g }) => {
  const R = 2.2, H = 7;
  const open = 0.2 + 1.35 * Math.max(0, Math.min(1, cut));      // the cut angle
  const core = coreSlots(3);
  const ins = Math.max(0, Math.min(1, rods));
    return (
    <group {...g}>
      {/* the shell, minus the front opening (thetaStart chosen so the gap faces +z) */}
      <mesh position={[0, H / 2, 0]} material={mat("brushed", "#8d96a6", { ...MET, side: 2 })}>
        <cylinderGeometry args={[R, R, H, 64, 1, true, open / 2, Math.PI * 2 - open]} />
      </mesh>
      <mesh position={[0, 0, 0]} material={mat("brushed", "#7f8898", { ...MET, side: 2 })}>
        <sphereGeometry args={[R, 48, 16, Math.PI / 2 + open / 2, Math.PI * 2 - open, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      {/* the cut faces' thickness */}
      {[-1, 1].map((s) => {
        const a = Math.PI / 2 + s * (open / 2);
        return <mesh key={s} position={[Math.cos(a) * R * 0.97, H / 2, Math.sin(a) * R * 0.97]} rotation-y={-a} material={mat("brushed", "#c7ced9", MET)}><boxGeometry args={[0.22, H, 0.06]} /></mesh>;
      })}
      {/* the lid and flange */}
      <mesh position={[0, H + 0.15, 0]} material={mat("brushed", "#a4adbb", MET)}><cylinderGeometry args={[R + 0.35, R + 0.35, 0.3, 64]} /></mesh>
      <mesh position={[0, H + 0.3, 0]} material={mat("brushed", "#959eae", { ...MET, side: 2 })}><sphereGeometry args={[R, 48, 16, Math.PI / 2 + open / 2, Math.PI * 2 - open, 0, Math.PI / 2]} /></mesh>
      {/* nozzles */}
      <Pipe a={[R - 0.1, H * 0.78, 0]} b={[R + 1.2, H * 0.78, 0]} r={0.55} m={mat("brushed", "#9aa3b2", MET)} />
      <Pipe a={[-R + 0.1, H * 0.78, 0]} b={[-R - 1.2, H * 0.78, 0]} r={0.5} m={mat("brushed", "#9aa3b2", MET)} />
      {/* water inside */}
      {water > 0.02 && (
        <mesh position={[0, (H * 0.9 * water) / 2, 0]}>
          <cylinderGeometry args={[R * 0.96, R * 0.96, H * 0.9 * water, 48, 1, true, open / 2, Math.PI * 2 - open]} />
          <Tint c="#2f7fc0" o={0.18 + 0.08 * glowK} />
        </mesh>
      )}
      {/* the core: assemblies */}
      <group position={[0, 2.6, 0]}>
        {core.map(([i, j], n) => (
          <group key={n} position={[i * 0.42, n === 0 ? lift : 0, j * 0.42]}>
            <AssemblyRods n={5} p={0.08} H={3.6} hot={q(0.25 + 0.45 * glowK + 0.3 * bright)} nozzle={1} grids={0.6} />
          </group>
        ))}
        {/* the core's glow */}
        <mesh><cylinderGeometry args={[1.55, 1.55, 3.8, 32, 1, true, Math.PI * 0.6, Math.PI * 0.8]} /><Tint c={CHER} o={0.08 + 0.12 * glowK + 0.1 * bright} /></mesh>
        <pointLight position={[0, 2.6, 0]} intensity={q(0.6 + 1.2 * glowK + 1.2 * bright, 10)} distance={6} color={bright > 0.3 ? "#ffe2b0" : "#8fd0ff"} />
        {/* control rods: thin dark rods above the core, sliding in */}
        {[[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0], [0, 2], [2, 0], [0, -2], [-2, 0]].map(([i, j], n) => (
          <mesh key={`c${n}`} position={[i! * 0.42, 1.9 + 3.6 * (1 - ins), j! * 0.42]} material={mat("glossy", "#2b2f38")}>
            <boxGeometry args={[0.12, 3.6, 0.12]} />
          </mesh>
        ))}
        {/* sparks: atoms splitting */}
        {sparks.map((s, n) => {
          const u = s;
          if (u < 0 || u > 1) return null;
          const p: V3 = [(rnd("sp", n) - 0.5) * 2.4, (rnd("sp", n + 50) - 0.5) * 3.2, (rnd("sp", n + 90) - 0.2) * 1.6];
          return <mesh key={`s${n}`} position={p} scale={q(1 - u)} material={glow("#fff2c8", 1)}><sphereGeometry args={[0.09 + 0.12 * (1 - u), 10, 8]} /></mesh>;
        })}
        {/* water rising through the core */}
        {flow > 0.02 && Array.from({ length: 36 }, (_, n) => {
          const u = (((f * (0.008 + 0.018 * flow)) + n / 36) % 1);
          const x = (rnd("fl", n) - 0.5) * 2.6, z = (rnd("fl", n + 40) - 0.3) * 1.8;
          return <mesh key={`w${n}`} position={[x, -2 + u * 4.2, z]} material={glow(u > 0.6 ? HOT : COLD, q(0.8 * flow * (1 - Math.abs(u - 0.5))))}><sphereGeometry args={[0.05, 8, 6]} /></mesh>;
        })}
      </group>
      {/* control rod drives on the lid */}
      {drives > 0.02 && [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0], [0, 2], [2, 0], [0, -2], [-2, 0]].map(([i, j], n) => (
        <group key={`d${n}`} position={[i! * 0.42, H + 1.4 + 1.2 * (1 - ins) * 0.3, j! * 0.42]}>
          <mesh material={mat("brushed", "#c3cad6", MET)}><cylinderGeometry args={[0.1, 0.1, 2.2, 12]} /></mesh>
          <mesh position={[0, 1.15, 0]} material={mat("brushed", "#7b8494", MET)}><cylinderGeometry args={[0.14, 0.14, 0.2, 12]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ atoms
/** A nucleus: a ball of packed protons and neutrons (radius r), amber for the lighter uranium, grey for the heavy;
 * `stretch` 0..1 pulls it into a peanut along x, `wob` a wobble phase. */
export const Nucleus: React.FC<Group & { r?: number; light?: boolean; stretch?: number; wob?: number; lit?: number; packed?: boolean }> = ({ r = 0.5, light = false, stretch = 0, wob = 0, lit = 0, packed = false, ...g }) => {
  const sx = 1 + 0.6 * stretch + 0.06 * Math.sin(wob), sy = 1 - 0.25 * stretch - 0.05 * Math.sin(wob);
  const base = light ? "#c98a2c" : "#6b707b";
  return (
    <group {...g} scale={[sx, sy, sy]}>
      <mesh material={mat("glossy", base, { emissive: light ? URAN : "#8a93a6", emissiveIntensity: q((light ? 0.5 : 0.1) + 0.9 * lit) })}><sphereGeometry args={[r, 24, 18]} /></mesh>
      {packed && Array.from({ length: 22 }, (_, i) => {
        const u = rnd("nu", i), v = rnd("nu", i + 30);
        const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1);
        return <mesh key={i} position={[r * 0.85 * Math.sin(ph) * Math.cos(th), r * 0.85 * Math.cos(ph), r * 0.85 * Math.sin(ph) * Math.sin(th)]} material={mat("glossy", i % 2 ? "#e0533f" : "#d8dde6")}><sphereGeometry args={[r * 0.28, 12, 10]} /></mesh>;
      })}
    </group>
  );
};

/** A water molecule: one red-white oxygen and two small hydrogens. */
export const Water: React.FC<Group & { s?: number; lit?: number }> = ({ s = 0.3, lit = 0, ...g }) => (
  <group {...g} scale={s}>
    <mesh material={mat("glossy", "#3d8bff", { emissive: CHER, emissiveIntensity: q(0.2 + 0.8 * lit) })}><sphereGeometry args={[0.6, 18, 14]} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[k * 0.55, 0.42, 0]} material={mat("glossy", "#e8eef8")}><sphereGeometry args={[0.36, 14, 10]} /></mesh>)}
  </group>
);

export default Vessel;
