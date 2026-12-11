// engine: one Raptor engine cut open, in metres (about 1.3 m across the nozzle, 3.1 m tall), laid out as the
// full-flow staged combustion cycle runs: methane (amber) comes in on the left, oxygen (blue) on the right; each meets
// its own turbopump; above each pump a preburner (fuel-rich on the methane side, oxygen-rich on the oxygen side) burns a
// little of both and its hot gas spins that pump's turbine; both hot streams then pour into the main chamber, burn, and
// leave through the throat and the bell. Methane is first run up thin channels in the bell and chamber walls to cool
// them. Every flow is beads moving on paths; every part lights and moves on its own input. Procedural only.
import React, { useMemo } from "react";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, Dots, q } from "./kit";
import { CH4, HOT, LOX } from "./rocket";

export const R = {
  exit: 0.65, throat: 0.17, chamber: 0.27,
  yExit: 0, yThroat: 1.25, yChamber0: 1.38, yChamber1: 1.95, yHead: 2.1,
  pumpX: 0.62, pumpY: 2.45, preY: 3.0, inletY: 3.9,
};

/** points along a polyline at fraction u (0..1) */
export function along(pts: V3[], u: number): V3 {
  const seg: number[] = [];
  let L = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i]!, b = pts[i + 1]!; const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(d); L += d; }
  let t = ((u % 1) + 1) % 1 * L;
  for (let i = 0; i < seg.length; i++) {
    if (t <= seg[i]! || i === seg.length - 1) { const a = pts[i]!, b = pts[i + 1]!, w = seg[i]! ? Math.min(1, t / seg[i]!) : 0; return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w]; }
    t -= seg[i]!;
  }
  return pts[pts.length - 1]!;
}
/** n beads streaming along a path at `speed` (path lengths a frame), shown up to fraction `show` of the path */
export function streamPts(pts: V3[], f: number, n: number, speed = 0.012, show = 1): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) { const u = (f * speed + i / n) % 1; if (u <= show) out.push(along(pts, u)); }
  return out;
}

/** the paths the propellants take (side s: -1 methane on the left, +1 oxygen on the right) */
export const PATH = {
  inlet: (s: number): V3[] => [[s * R.pumpX, R.inletY + 0.6, 0], [s * R.pumpX, R.pumpY + 0.25, 0]],
  pumpOut: (s: number): V3[] => [[s * R.pumpX, R.pumpY - 0.2, 0], [s * (R.pumpX - 0.05), R.pumpY - 0.45, 0.0], [s * 0.3, R.yHead + 0.1, 0.1]],
  toPre: (s: number): V3[] => [[s * (R.pumpX + 0.18), R.pumpY, 0.05], [s * (R.pumpX + 0.22), R.preY, 0.05]],
  hot: (s: number): V3[] => [[s * R.pumpX, R.preY - 0.1, 0], [s * R.pumpX, R.pumpY + 0.2, 0], [s * 0.42, R.yHead + 0.35, 0], [s * 0.12, R.yHead, 0]],
  // methane up the bell wall's cooling channels and back to the head
  cool: (s: number): V3[] => [[s * (R.exit - 0.01), 0.05, 0.02], [s * (R.throat + 0.03), R.yThroat, 0.02], [s * (R.chamber + 0.03), R.yChamber1, 0.02], [s * 0.35, R.yHead + 0.15, 0.02]],
};

/** the chamber and bell as bands (a half when `half`, the far side): chamber, throat, then the flaring bell */
const BANDS: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = [[R.chamber, R.chamber, R.yChamber1, R.yChamber0], [R.chamber, R.throat, R.yChamber0, R.yThroat]];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n;
    const r = (u: number) => R.throat + (R.exit - R.throat) * Math.pow(u, 0.62);
    out.push([r(u0), r(u1), R.yThroat - u0 * (R.yThroat - R.yExit), R.yThroat - u1 * (R.yThroat - R.yExit)]);
  }
  return out;
})();
const Bell: React.FC<{ material: ReturnType<typeof mat>; front?: boolean }> = ({ material, front = false }) => (
  <group>
    {BANDS.map(([r0, r1, y0, y1], i) => (
      <mesh key={i} position={[0, (y0 + y1) / 2, 0]} material={material}>
        <cylinderGeometry args={[r0, r1, y0 - y1, 40, 1, true, front ? Math.PI * 1.5 : Math.PI / 2, Math.PI]} />
      </mesh>
    ))}
  </group>
);

export type RaptorProps = {
  f: number;
  /** 0..1: the near half of the housings is cut away */
  cut?: number;
  /** flows 0..1 */
  fuelIn?: number; oxIn?: number; fuelOut?: number; oxOut?: number; toPre?: number;
  /** preburners burning 0..1 (fuel-rich left, oxygen-rich right) */
  preF?: number; preO?: number;
  /** hot gas from the preburners through the turbines into the head */
  hotF?: number; hotO?: number;
  /** pump spin speed 0..1 per side */
  spinF?: number; spinO?: number;
  /** the main chamber burning, the exhaust out of the bell */
  burn?: number; jet?: number;
  /** methane through the cooling channels */
  cool?: number;
  /** a spark at the head */
  spark?: number;
  /** highlights: throat, bell, chamber */
  throatLit?: number; bellLit?: number;
  /** the up arrow of the push */
  push?: number;
};

export const Raptor: React.FC<RaptorProps> = ({ f, cut = 1, fuelIn = 0, oxIn = 0, fuelOut = 0, oxOut = 0, toPre = 0, preF = 0, preO = 0, hotF = 0, hotO = 0, spinF = 0, spinO = 0,
  burn = 0, jet = 0, cool = 0, spark = 0, throatLit = 0, bellLit = 0, push = 0 }) => {
  const shell = mat("brushed", "#9097a1", { side: 2, emissive: HOT, emissiveIntensity: q(Math.max(burn * 0.25, bellLit * 0.5), 10) });
  const front = q(1 - cut, 10);
  const pump = (s: number, spin: number, col: string) => {
    const ang = f * 0.5 * spin * s;
    return (
      <group position={[s * R.pumpX, R.pumpY, 0]}>
        {/* housing: back half solid, near half see-through when cut */}
        <mesh material={mat("brushed", "#7d848e", { side: 2 })}><cylinderGeometry args={[0.2, 0.2, 0.5, 32, 1, true, Math.PI / 2, Math.PI]} /></mesh>
        {front > 0.05 && <mesh material={mat("brushed", "#7d848e", { side: 2, transparent: front < 1, opacity: front })}><cylinderGeometry args={[0.2, 0.2, 0.5, 32, 1, true, Math.PI * 1.5, Math.PI]} /></mesh>}
        {/* the impeller: a hub and six curved blades, spinning */}
        <group rotation-y={ang}>
          <mesh material={mat("brushed", "#c4cad3")}><cylinderGeometry args={[0.05, 0.07, 0.42, 16]} /></mesh>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} rotation-y={(i / 6) * Math.PI * 2} position={[0, -0.08, 0]} material={mat("brushed", "#d7dce4", { emissive: col, emissiveIntensity: q(spin, 10) * 0.6 })}>
              <boxGeometry args={[0.32, 0.18, 0.02]} />
            </mesh>
          ))}
          {/* the turbine wheel above it, on the same shaft */}
          {Array.from({ length: 10 }, (_, i) => (
            <mesh key={`t${i}`} rotation-y={(i / 10) * Math.PI * 2} position={[0, 0.17, 0]} material={mat("brushed", "#a99f95", { emissive: HOT, emissiveIntensity: q(s < 0 ? hotF : hotO, 10) * 0.9 })}>
              <boxGeometry args={[0.3, 0.06, 0.015]} />
            </mesh>
          ))}
        </group>
        {/* the preburner above: a small can with a flame inside */}
        <group position={[0, R.preY - R.pumpY, 0]}>
          <mesh material={mat("brushed", "#6f767f", { side: 2 })}><cylinderGeometry args={[0.13, 0.15, 0.36, 24, 1, true, Math.PI / 2, Math.PI]} /></mesh>
          <mesh position={[0, 0.2, 0]} material={mat("brushed", "#5d646d")}><sphereGeometry args={[0.13, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          {(s < 0 ? preF : preO) > 0.02 && <mesh position={[0, -0.02, 0]} scale={[1, 1 + 0.12 * Math.sin(f * 1.3 + s), 1]} material={glow(s < 0 ? "#ffcf6a" : "#bfe2ff", q((s < 0 ? preF : preO) * 0.95))}><coneGeometry args={[0.08, 0.3, 14]} /></mesh>}
        </group>
      </group>
    );
  };
  const fuelInPts = useMemo(() => PATH.inlet(-1), []), oxInPts = useMemo(() => PATH.inlet(1), []);
  return (
    <group>
      {/* the feed lines from above */}
      <mesh position={[-R.pumpX, (R.inletY + R.pumpY) / 2 + 0.35, 0]} material={mat("brushed", "#b4bac3", { emissive: CH4, emissiveIntensity: q(fuelIn, 10) * 0.5 })}><cylinderGeometry args={[0.07, 0.07, R.inletY - R.pumpY + 0.2, 16]} /></mesh>
      <mesh position={[R.pumpX, (R.inletY + R.pumpY) / 2 + 0.35, 0]} material={mat("brushed", "#b4bac3", { emissive: LOX, emissiveIntensity: q(oxIn, 10) * 0.5 })}><cylinderGeometry args={[0.07, 0.07, R.inletY - R.pumpY + 0.2, 16]} /></mesh>
      {pump(-1, spinF, CH4)}
      {pump(1, spinO, LOX)}
      {/* the head (injector) and chamber + bell: back half, and the near half fading with `cut` */}
      <mesh position={[0, R.yHead, 0]} material={mat("brushed", "#7f8690")}><cylinderGeometry args={[0.34, R.chamber + 0.02, 0.3, 32]} /></mesh>
      <Bell material={shell} />
      {front > 0.05 && <Bell front material={mat("brushed", "#9097a1", { side: 2, transparent: front < 1, opacity: front })} />}
      {/* the cooling channels: thin lines up the back wall */}
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.58 + i * 0.105);
        const p0: V3 = [Math.cos(a) * (R.exit - 0.01), 0.05, -Math.abs(Math.sin(a)) * (R.exit - 0.01)];
        const p1: V3 = [Math.cos(a) * (R.throat + 0.01), R.yThroat, -Math.abs(Math.sin(a)) * (R.throat + 0.01)];
        return <Beam key={i} a={p0} b={p1} r={0.006} color={CH4} o={0.15 + 0.75 * cool} />;
      })}
      {/* the fire inside the chamber and the jet out of the bell */}
      {burn > 0.02 && <mesh position={[0, (R.yChamber0 + R.yChamber1) / 2, 0]} scale={[1, 1 + 0.06 * Math.sin(f * 2.1), 1]} material={glow("#ffb45a", q(Math.min(1, burn) * 0.55))}><cylinderGeometry args={[R.chamber * 0.7, R.throat * 0.8, R.yChamber1 - R.yChamber0, 20]} /></mesh>}
      {burn > 0.02 && <mesh position={[0, (R.yThroat + R.yChamber0) / 2, 0]} material={glow("#ffe2b0", q(Math.min(1, burn) * 0.7))}><cylinderGeometry args={[R.throat * 0.6, R.throat * 0.5, R.yChamber0 - R.yThroat + 0.02, 16]} /></mesh>}
      {jet > 0.02 && (
        <group position={[0, R.yThroat, 0]}>
          <mesh position={[0, -0.7 * jet, 0]} rotation-x={Math.PI} material={glow("#dfe9ff", q(Math.min(1, jet) * 0.6))}><coneGeometry args={[R.throat * 0.8, 1.4 * jet, 20, 1, true]} /></mesh>
          <mesh position={[0, -R.yThroat - 1.3 * jet, 0]} rotation-x={Math.PI} scale={[1 + 0.05 * Math.sin(f * 1.7), 1, 1]} material={glow("#ffa53a", q(jet * 0.55))}><coneGeometry args={[R.exit * 0.95, 2.6 * jet, 24, 1, true]} /></mesh>
          <mesh position={[0, -R.yThroat - 2.2 * jet, 0]} rotation-x={Math.PI} material={glow("#ff6a1a", q(jet * 0.25))}><coneGeometry args={[R.exit * 1.3, 3.2 * jet, 24, 1, true]} /></mesh>
        </group>
      )}
      {throatLit > 0.02 && <mesh position={[0, R.yThroat, 0]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, q(throatLit))}><torusGeometry args={[R.throat + 0.03, 0.012, 8, 40]} /></mesh>}
      {spark > 0.02 && <mesh position={[0, R.yHead - 0.12, 0.05]} scale={0.6 + spark} material={glow("#ffffff", q(spark))}><sphereGeometry args={[0.06, 10, 8]} /></mesh>}
      {/* flows */}
      <Dots pts={fuelIn > 0.02 ? streamPts(fuelInPts, f, 10, 0.02) : []} color={CH4} size={0.06} o={fuelIn} />
      <Dots pts={oxIn > 0.02 ? streamPts(oxInPts, f, 10, 0.02) : []} color={LOX} size={0.06} o={oxIn} />
      <Dots pts={fuelOut > 0.02 ? streamPts(PATH.pumpOut(-1), f, 10, 0.025) : []} color={CH4} size={0.055} o={fuelOut} />
      <Dots pts={oxOut > 0.02 ? streamPts(PATH.pumpOut(1), f, 10, 0.025) : []} color={LOX} size={0.055} o={oxOut} />
      <Dots pts={toPre > 0.02 ? [...streamPts(PATH.toPre(-1), f, 5, 0.03), ...streamPts(PATH.toPre(1), f, 5, 0.03)] : []} color={TECH.white} size={0.045} o={toPre} />
      <Dots pts={hotF > 0.02 ? streamPts(PATH.hot(-1), f, 12, 0.02) : []} color="#ffc070" size={0.06} o={hotF} />
      <Dots pts={hotO > 0.02 ? streamPts(PATH.hot(1), f, 12, 0.02) : []} color="#d8ecff" size={0.06} o={hotO} />
      <Dots pts={cool > 0.02 ? [...streamPts(PATH.cool(-1), f, 12, 0.012), ...streamPts(PATH.cool(1), f, 12, 0.012)] : []} color={CH4} size={0.05} o={cool} />
      {/* the push: an arrow up the engine's axis */}
      {push > 0.02 && (
        <group position={[0, R.inletY + 0.9, 0]}>
          <Beam a={[0, 0, 0]} b={[0, 0.9 * push, 0]} r={0.05} color={TECH.white} o={push} />
          <mesh position={[0, 0.9 * push + 0.12, 0]} material={glow(TECH.white, q(push))}><coneGeometry args={[0.14, 0.26, 16]} /></mesh>
        </group>
      )}
    </group>
  );
};

export default Raptor;
