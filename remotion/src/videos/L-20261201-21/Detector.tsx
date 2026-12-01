// Detector: a modern microscope lab at night (Cornell): the microscope column, a desk of monitors, a sign on the wall;
// and the close-up under the sample: the beam parked on one spot, a spray of electrons fanning out onto a pixel-array
// detector, the beam stepping across in overlapping circles, the patterns stacking up and pouring into the monitor, where
// a picture of atoms forms and sharpens. Actions: rig, dim, screens, double, lensoff, lenson, ask, sign, detector, beam,
// park, spotglow, pixels, spray, pattern, patternb, hold, step, stepb, overlap, scan, stack, onepat, pour, solve, sharpen,
// atoms, flaw, blur, plaque, old, compare, glow, beat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Bust3D, FigLabel3D, glow, mat, TECH, type V3 } from "../../three/index";
import { Ask, Beam, Coil, Counter, Dots, DotGrid, EBLUE, FloorGrid, NIGHT, q, r01, Shot, useBeat, Words, type Anchor } from "./kit";

const COL: V3 = [-3.2, 0, -0.5], MON: V3 = [3, 2.4, 0.2], DET: V3 = [11, 0, 0];
const PX = 14;

/** the ring pattern a parked beam makes on the pixel grid (seeded per spot) */
const ringV = (i: number, j: number, spot: number) => {
  const x = i - (PX - 1) / 2 + (r01("ox", spot) - 0.5) * 2, y = j - (PX - 1) / 2 + (r01("oy", spot) - 0.5) * 2;
  const r = Math.hypot(x, y);
  return Math.max(0, 1 - r / 2.2) + 0.7 * Math.max(0, 1 - Math.abs(r - 4 - r01("rr", spot) * 1.5) / 0.9) + 0.4 * Math.max(0, 1 - Math.abs(r - 6.5) / 0.7) * (0.5 + 0.5 * Math.sin(Math.atan2(y, x) * 6 + spot));
};

const Detector: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const dim = has("dim") ? 1 - 0.5 * k("dim", 14) : 1;
  const lensOn = has("lensoff") ? 1 - k("lensoff", 16) : has("lenson") ? 0.4 + 0.6 * k("lenson", 12) : 0.6;
  const screens = Math.max(k("screens", 14), has("atoms") || has("pour") ? 1 : 0, has("rig") ? 0.4 : 0);
  // the beam on the sample: where it sits (steps across a 5×5 raster)
  const stepN = has("scan") && f >= at("scan") ? Math.floor((f - at("scan")) / 4) + 2 : has("stepb") && f >= at("stepb") ? 2 : has("step") && f >= at("step") ? 1 : 0;
  const sx = (stepN % 5) * 0.22 - 0.44, sz = Math.floor(stepN / 5) % 5 * 0.22 - 0.44;
  const beamOn = Math.max(k("beam", 10), k("park", 10), has("step") || has("spray") || has("detector") ? 1 : 0);
  const sprayK = Math.max(k("spray", 14), has("pattern") || has("step") ? 1 : 0);
  const pixK = Math.max(k("pixels", 12), sprayK);
  const patK = Math.max(k("pattern", 14), k("patternb", 14), has("step") ? 1 : 0);
  const stackN = has("stack") ? Math.min(8, Math.floor((f - at("stack")) / 6) + 1) : 0;
  const pour = has("pour") ? Math.min(1, (f - at("pour")) / 40) : 0;
  const sharp = Math.max(k("sharpen", 30), has("atoms") && !has("blur") && !has("solve") ? 1 : 0) * (1 - k("blur", 14) * (has("sharpen") && f >= at("sharpen") ? 0 : 1));
  const formed = Math.max(k("solve", 30), has("atoms") ? 1 : 0);
  const flaw = has("flaw") && f >= at("flaw") && f < at("flaw") + 40 ? Math.sin((f - at("flaw")) * 0.4) * 0.08 : 0;
  const old = k("old", 20);
  const anchors: Record<string, Anchor> = {
    rig: { look: [0, 2.1, 0], dir: [0.15, 0.22, 1], d: 10.5 },
    detector: { look: [DET[0], 0.6, 0], dir: [0.4, 0.45, 1], d: 5.2 },
    spot: { look: [DET[0], 2.1, 0], dir: [0.35, 0.6, 1], d: 2.6 },
    image: { look: [MON[0] - 0.6 * old, MON[1] - 0.1, MON[2]], dir: [0.15, 0.12, 1], d: 5.6 + 2.4 * old },
  };
  const pos = (on: string): V3 => on === "detector" ? [DET[0] + 1.6, 0.2, 1.2] : on === "image" ? [MON[0] + 0.8, MON[1] + 1.4, 0.4] : [COL[0] + 1.4, 4.4, 0.4];
  // the picture of atoms on the monitor: a 9×6 grid of dots, blurry until solved
  const img: V3[] = [];
  if (formed > 0.02) for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) img.push([MON[0] - 1.47 + i * 0.21 + flaw * Math.sin(j * 2), MON[1] - 0.84 + j * 0.21, MON[2] + 0.08]);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="det" backdrop={NIGHT} floor="reflect" bloom={1.1} light={0.85}
      dust={{ c: [3, 2, 0], r0: 6, r1: 16, size: 0.12, color: "#9fc8ff" }} fog={{ color: "#03050c", near: 14, far: 40 }}>
      <FloorGrid x0={-8} x1={16} z0={-4} z1={4} y={0} step={0.6} color="#1c2848" o={0.6} />
      <mesh position={[2, 3, -2.6]} material={mat("clay", "#141a28")}><planeGeometry args={[26, 8]} /></mesh>
      <DotGrid x0={-8} x1={14} y0={0.3} y1={6.5} z={-2.58} gap={0.4} size={0.09} color="#34425e" />
      {/* the microscope */}
      <group position={COL}>
        <Block size={[2.4, 1.0, 2.0]} radius={0.06} material={mat("white", "#d8dee6")} position={[0, 0.5, 0]} />
        <mesh position={[0, 3.2, 0]} material={mat("white", "#e6eaef")}><cylinderGeometry args={[0.7, 0.8, 4.4, 32]} /></mesh>
        <mesh position={[0, 5.7, 0]} material={mat("white", "#eef1f5")}><cylinderGeometry args={[0.6, 0.75, 0.9, 32]} /></mesh>
        {[2.0, 3.2, 4.3].map((y, i) => <mesh key={i} position={[0, y, 0]} rotation-x={Math.PI / 2} material={glow("#e08a4b", q(0.2 + 0.7 * lensOn * dim))}><torusGeometry args={[0.82, 0.06, 8, 32]} /></mesh>)}
        <mesh position={[0, 6.3, 0.2]} material={glow(TECH.lime, q(0.5 + 0.4 * Math.sin(f * 0.15)))}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
      </group>
      {/* the sign on the wall: the lab's name is a chapter sign (from params.sign) */}
      <Block size={[3.2, 1.0, 0.08]} radius={0.04} material={mat("glossy", "#10141e", { emissive: "#3a6aff", emissiveIntensity: q(0.15 + 0.3 * k("sign", 12)) })} position={[-0.6, 5.2, -2.5]} />
      {has("sign") && <FigLabel3D fig="CORNELL UNIVERSITY" at={[-0.6, 5.2, -2.42]} start={0} count={0} face="front" height={0.34} color={TECH.white} plate={false} />}
      {has("sign") && [[0.5, 0.7], [5.6, -0.7]].map(([x, t], i) => <group key={`p${i}`} position={[x!, 0, 1.3]} rotation-y={t!}><Bust3D shirt={i ? "#4a5a3b" : "#3b4a63"} hair={i ? "#6a4a2a" : "#2d2521"} look={[i ? 0.4 : -0.4, -0.1]} turn={0.12 * Math.sin(f * 0.03 + i)} nod={-0.1} scale={0.9} position={[0, 1.0, 0]} /><mesh position={[i ? -0.55 : 0.55, 1.05, 0.3]} rotation-z={i ? 0.5 : -0.5} material={mat("clay", "#3b4a63")}><capsuleGeometry args={[0.08, 0.5, 4, 8]} /></mesh></group>)}
      {/* the desk and monitors */}
      <Block size={[5.2, 0.15, 1.8]} radius={0.03} material={mat("clay", "#2a2f3a")} position={[MON[0], 1.0, 0.6]} />
      {[[-2.9, 0.4], [2.9, -0.4]].map(([dx, ry], i) => (
        <group key={i} position={[MON[0] + dx!, 1.9, 0.0]} rotation-y={ry}>
          <Block size={[1.5, 1.0, 0.08]} radius={0.03} material={mat("glossy", "#0c0f15")} />
          <mesh position={[0, 0, 0.05]} material={glow(has("double") && f >= at("double") && i === 1 ? TECH.amber : "#2a5a9a", q(0.2 + 0.6 * screens * dim))}><planeGeometry args={[1.35, 0.85]} /></mesh>
          {i === 1 && has("double") && f >= at("double") && <Beam a={[-0.5, -0.3, 0.07]} b={[0.5, -0.3 + 0.6 * k("double", 14), 0.07]} r={0.025} color={TECH.white} o={0.9} />}
          {screens > 0.5 && !(i === 1 && has("double")) && !(i === 0 && has("old")) && [0.12, 0.24, 0.36].map((r) => <mesh key={r} position={[0, 0, 0.07]} material={glow(TECH.cyan, 0.7)}><ringGeometry args={[r, r + 0.03, 32]} /></mesh>)}
        </group>
      ))}
      <group position={MON}>
        <Block size={[3.4, 2.2, 0.1]} radius={0.04} material={mat("glossy", "#0c0f15")} />
        <mesh position={[0, 0, 0.06]} material={glow("#0f1a2a", q(0.5 + 0.4 * screens))}><planeGeometry args={[3.2, 2.0]} /></mesh>
        {Array.from({ length: 9 }, (_, i) => <mesh key={`g${i}`} position={[-1.6 + i * 0.4, 0, 0.065]} material={glow("#1e3450", 0.8)}><planeGeometry args={[0.01, 2.0]} /></mesh>)}
        {Array.from({ length: 6 }, (_, i) => <mesh key={`h${i}`} position={[0, -1 + i * 0.4, 0.065]} material={glow("#1e3450", 0.8)}><planeGeometry args={[3.2, 0.01]} /></mesh>)}
        <mesh position={[0, -1.6, 0]} material={mat("brushed", "#59616d")}><boxGeometry args={[0.2, 1.1, 0.2]} /></mesh>
      </group>
      {formed > 0.02 && <Dots pts={img} color={has("glow") && f >= at("glow") ? TECH.white : "#d8f4ff"} size={0.26 - 0.14 * sharp} o={q(formed * (0.5 + 0.5 * sharp))} />}
      {old > 0.02 && (
        <group position={[MON[0] - 3.0 * old, MON[1] + 0.1, MON[2] + 0.45]}>
          <Block size={[2.0, 1.5, 0.08]} radius={0.03} material={mat("glossy", "#0c0f15")} />
          <mesh position={[0, 0, 0.045]} material={glow("#0f1a2a", 0.9)}><planeGeometry args={[1.85, 1.35]} /></mesh>
          <Dots pts={Array.from({ length: 20 }, (_, i): V3 => [-0.7 + (i % 5) * 0.35, -0.45 + Math.floor(i / 5) * 0.3, 0.06])} color="#9fb8d8" size={0.32} o={q(old * (has("beat") && f >= at("beat") ? 0.4 : 0.8))} />
          <FigLabel3D fig="EARLIER RECORD" at={[0, 0.85, 0.06]} start={0} count={0} face="front" height={0.16} color={TECH.white} plate={false} />
        </group>
      )}
      {b.fig.year && <Block size={[1.3, 0.8, 0.06]} radius={0.03} material={mat("glossy", "#0b0f18")} position={[MON[0] + 2.25, MON[1] + 0.2, 0.55]} />}
      <Counter fig={b.fig.year} caption="published" at={[MON[0] + 2.25, MON[1] + 0.22, 0.6]} start={at("plaque", 1e9)} h={0.34} />
      {/* the patterns pouring from the detector into the monitor */}
      {pour > 0 && <Dots pts={Array.from({ length: 24 }, (_, i): V3 => { const u = ((f - at("pour")) * 0.025 + i / 24) % 1; return [DET[0] - (DET[0] - MON[0]) * u, 0.8 + (MON[1] - 0.8) * u + Math.sin(u * Math.PI) * 1.2, (r01("pp", i) - 0.5) * 0.6]; })} color={TECH.amber} size={0.16} />}
      {/* the close-up: sample, beam, spray and the pixel-array detector */}
      <group position={DET}>
        <mesh position={[0, 4.5, 0]} material={mat("white", "#e6eaef")}><cylinderGeometry args={[0.5, 0.6, 1.2, 24]} /></mesh>
        <Coil position={[0, 3.4, 0]} r={0.6} h={0.4} turns={5} cut={1} lit={0.5 * lensOn} />
        <mesh position={[0, 2.1, 0]} material={mat("clay", "#c79ac7", { transparent: true, opacity: 0.8 })}><boxGeometry args={[1.6, 0.05, 1.6]} /></mesh>
        {beamOn > 0.02 && <Beam a={[sx, 3.9, sz]} b={[sx, 2.12, sz]} r={0.03} color={EBLUE} o={0.8 * beamOn} />}
        {(has("park") || has("spotglow") || stepN > 0) && <mesh position={[sx, 2.14, sz]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, q(0.5 + 0.5 * k("spotglow", 10)))}><ringGeometry args={[0.09, 0.14, 24]} /></mesh>}
        {has("overlap") && f >= at("overlap") && [0, 1, 2].map((s) => <mesh key={s} position={[s * 0.22 - 0.44, 2.15, -0.44]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, 0.6)}><ringGeometry args={[0.13, 0.15, 28]} /></mesh>)}
        {sprayK > 0.02 && <Dots pts={Array.from({ length: 50 }, (_, i): V3 => { const u = ((f * 0.03 + i / 50) % 1); const a = r01("sa", i) * Math.PI * 2, r = r01("sr", i) * 1.1 * sprayK; return [sx + Math.cos(a) * r * u, 2.05 - u * 1.9, sz + Math.sin(a) * r * u]; })} color={EBLUE} size={0.07} />}
        <Block size={[2.4, 0.15, 2.4]} radius={0.03} material={mat("glossy", "#0e1218")} position={[0, 0.0, 0]} />
        {pixK > 0.02 && Array.from({ length: PX * PX }, (_, n) => {
          const i = n % PX, j = Math.floor(n / PX);
          const v = patK > 0.02 ? Math.min(1, ringV(i, j, stepN) * patK) : 0;
          return <mesh key={n} position={[(i - (PX - 1) / 2) * 0.155, 0.085, (j - (PX - 1) / 2) * 0.155]} rotation-x={-Math.PI / 2} material={glow(v > 0.55 ? TECH.white : v > 0.25 ? TECH.cyan : "#16304a", q(0.35 + 0.65 * Math.max(v, 0.1) * pixK, 8))}><planeGeometry args={[0.135, 0.135]} /></mesh>;
        })}
        {stackN > 0 && Array.from({ length: stackN }, (_, s) => (
          <group key={s} position={[2.2, 0.15 + s * 0.12, 0.2]}>
            <Block size={[1.0, 0.06, 1.0]} radius={0.02} material={mat("glossy", "#10161e")} />
            <mesh position={[0, 0.035, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, 0.45)}><ringGeometry args={[0.15 + 0.05 * (s % 3), 0.2 + 0.05 * (s % 3), 24]} /></mesh>
          </group>
        ))}
        {has("onepat") && f >= at("onepat") && <group position={[2.2, 1.6 + 0.4 * k("onepat", 16), 0.4]} rotation-x={-0.8}><Block size={[1.2, 0.06, 1.2]} radius={0.02} material={mat("glossy", "#10161e")} /><mesh position={[0, 0.04, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, 0.6)}><ringGeometry args={[0.2, 0.42, 32]} /></mesh></group>}
      </group>
      <Ask b={b} at={[COL[0] + 1.3, 5, 0.6]} px={130} />
      <Words b={b} pos={pos} signAt={() => [-0.6, 5.2, -2.42]} px={46} signH={0.42} />
    </Shot>
  );
};
export default Detector;
