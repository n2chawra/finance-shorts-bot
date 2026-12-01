// Lattice: a crystal of grey atoms in neat rows on a dark stage (a 3D recreation of what the microscope sees).
// Actions: atoms, rows, pick, beam, dots, redwave, span, blur, dim, redout, ewave, spark, ripple, steer, bracket, label,
// gap, compare, jiggle, jiggleall, warm, pullout, more, slab, glass.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Bracket3D, FigLabel3D, glow, mat, TECH, type V3 } from "../../three/index";
import { Atoms, Beam, Dots, EBLUE, FloorGrid, latticePts, LRED, q, Ripples, Shot, streamPts, useBeat, VIOLET, wavePts, Words, type Anchor } from "./kit";

const D = 0.62; // atom spacing
const NX = 9, NY = 3, NZ = 5;

const Lattice: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const jig = has("jiggleall") ? 0.05 + 0.08 * k("jiggleall", 12) : 0;
  const more = k("more", 40);
  const nx = NX + 2 * Math.round(4 * more), nz = NZ + 2 * Math.round(3 * more);
  const pts = latticePts(nx, NY, nz, D, jig, f);
  const ci = Math.floor(nx / 2) + nx * 2 + nx * NY * Math.floor(nz / 2);
  const pick = k("pick", 12);
  const one = has("jiggle") && f >= at("jiggle") ? 0.16 * Math.sin(f * 0.7) : 0;
  if (one) { const c = pts[ci]!; pts[ci] = [c[0] + one, c[1] + one * 0.6, c[2]]; }
  const dots = k("dots", 14);
  const rows = has("rows") ? (f - at("rows")) / 5 : 99;
  const red = k("redwave", 26) * (1 - k("redout", 18));
  const blur = k("blur", 20);
  const ew = k("ewave", 20);
  const warm = k("warm", 20);
  const dim = has("dim") ? 1 - 0.55 * k("dim", 14) : 1;
  const slab = k("slab", 30);
  const glassK = k("glass", 24);
  const anchors: Record<string, Anchor> = {
    wide: { look: [0, 0.6, 0], dir: [0.45, 0.75, 1], d: 7.5 + 6 * more },
    atoms: { look: [0, 1.25, 0], dir: [0.35, 0.6, 1], d: 6.8 },
  };
  const top = (NY - 1) * D;
  const pos = (on: string): V3 => on === "atom" ? [pts[ci]![0], pts[ci]![1] + 0.2, pts[ci]![2]] : [0, top + 0.6, 0];
  const tone = (i: number) => {
    const row = Math.floor(i / nx) % NY;
    const z = Math.floor(i / (nx * NY));
    let t = 0.1 + 0.5 * dots;
    if (rows < 99) t = Math.max(t, (rows >= z ? 0.7 : 0.1));
    if (i === ci) t = Math.max(t, pick);
    if (ew > 0 && row === NY - 1) t = Math.max(t, 0.5 * ew);
    return t * dim * (1 - 0.8 * blur);
  };
  const steer = has("steer") ? Math.sin((f - at("steer")) * 0.12) * 2 * k("steer", 10) : 0;
  const beamOn = k("beam", 14);
  const half = (nx - 1) * D / 2;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="lat" backdrop={VIOLET} floor="reflect" bloom={1.15} light={0.85}
      dust={{ c: [0, 1, 0], r0: 4, r1: 12, size: 0.14, color: "#a9b8ff" }} fog={{ color: "#05030c", near: 12, far: 34 }}>
      <FloorGrid x0={-8} x1={8} z0={-6} z1={6} y={-0.3} step={0.62} color="#2c2650" o={0.7} />
      <group position={[0, 0, 0]}>
        <Atoms pts={pts} r={0.2} tone={tone} o={1 - 0.85 * slab} seg={14} />
      </group>
      {warm > 0.02 && <pointLight position={[0, 3, 2]} intensity={(6 + 4 * Math.sin(f * 0.25)) * warm} distance={8} color="#ff9a50" />}
      {/* a smear over the atoms: what too wide a wave makes of them */}
      {blur > 0.02 && <mesh position={[0, top + 0.25, 0]} rotation-x={-Math.PI / 2} material={glow("#ffc2b0", q(0.4 * blur))}><planeGeometry args={[(nx - 1) * D + 0.8, (nz - 1) * D + 0.8]} /></mesh>}
      {/* the big red light wave: one crest spans the crystal */}
      {red > 0.02 && <Dots pts={wavePts([-half - 4, top + 1.6, 0], 2 * half + 8, 1.2, 8, f * 0.08, red)} color={LRED} size={0.22} />}
      {has("span") && f >= at("span") && <Bracket3D from={[-half, top + 3.1, 0]} to={[half, top + 3.1, 0]} start={at("span")} color={LRED} px={44} />}
      {/* the tight electron wave */}
      {ew > 0.02 && <Dots pts={wavePts([-half - 1, top + 0.8, 0.0], 2 * half + 2, 0.14, 0.32, f * 0.35, ew, 360)} color={EBLUE} size={0.09} />}
      {has("ripple") && f >= at("ripple") && <Ripples f={f} start={at("ripple")} position={[0, top + 0.4, 0]} reach={1.4} color={EBLUE} />}
      {/* the electron beam from above */}
      {beamOn > 0.02 && (
        <group>
          <Beam a={[steer, top + 7, 0]} b={[steer * 0.2, top + 0.3, 0]} r={0.09} color={EBLUE} o={0.55 * beamOn} />
          <Dots pts={streamPts([steer, top + 7, 0], [steer * 0.2, top + 0.3, 0], f, 30, 0.03, 0.4, "lb")} color={has("spark") && f >= at("spark") ? TECH.white : EBLUE} size={0.16} />
        </group>
      )}
      {/* the measuring brackets: below the figure between two neighbours, and the whole gap */}
      {has("bracket") && f >= at("bracket") && (
        <group position={[pts[ci]![0] + D / 2, pts[ci]![1] + 0.1, pts[ci]![2] + 0.25]} scale={Math.max(0.05, k("bracket", 12))}>
          <Beam a={[-0.09, 0, 0]} b={[0.09, 0, 0]} r={0.022} color={TECH.amber} />
          <Beam a={[-0.09, -0.12, 0]} b={[-0.09, 0.12, 0]} r={0.022} color={TECH.amber} />
          <Beam a={[0.09, -0.12, 0]} b={[0.09, 0.12, 0]} r={0.022} color={TECH.amber} />
          <Beam a={[0, 0.02, 0]} b={[0, 0.42, 0.05]} r={0.012} color={TECH.amber} />
        </group>
      )}
      {has("label") && f >= at("label") && b.fig.pm && (
        <group position={[pts[ci]![0] + D / 2, pts[ci]![1] + 0.82, pts[ci]![2] + 0.35]} rotation={[-0.35, 0.3, 0]}>
          <Block size={[1.25, 0.72, 0.06]} radius={0.04} material={mat("clay", "#0b0f18", { roughness: 1 })} />
          <FigLabel3D fig={b.fig.pm} caption="picometres" at={[0, 0.02, 0.05]} start={at("label")} count={18} face="front" height={0.3} plate={false} />
        </group>
      )}
      {has("gap") && f >= at("gap") && (
        <group position={[pts[ci]![0], pts[ci]![1] - 0.32, pts[ci]![2] + 0.25]}>
          <Beam a={[0, 0, 0]} b={[D, 0, 0]} r={0.02} color={TECH.cyan} />
          <Beam a={[0, -0.1, 0]} b={[0, 0.1, 0]} r={0.02} color={TECH.cyan} />
          <Beam a={[D, -0.1, 0]} b={[D, 0.1, 0]} r={0.02} color={TECH.cyan} />
        </group>
      )}
      {/* the crystal becomes a slab of glass */}
      {slab > 0.02 && <Block size={[(nx - 1) * D + 0.6, top + 0.6, (nz - 1) * D + 0.6]} radius={0.05} position={[0, top / 2, 0]} material={mat("glass", "#bfe8ff", { opacity: q(0.2 + 0.4 * Math.max(slab, glassK)) })} />}
      {glassK > 0.02 && <mesh position={[0, top + 0.31, 0]} rotation-x={-Math.PI / 2} material={glow("#7fb4ff", q(0.25 * glassK))}><planeGeometry args={[(nx - 1) * D + 0.6, (nz - 1) * D + 0.6]} /></mesh>}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Lattice;
