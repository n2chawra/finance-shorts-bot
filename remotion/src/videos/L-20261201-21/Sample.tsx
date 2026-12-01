// Sample: where the beam meets the sample. A block of sample and a blade shaving a thin slice off it, a soap bubble beside
// it; a copper grid (a disc of square holes) with the slice laid on it and a fingertip for scale; the atoms inside the
// slice with electrons raining through; copper coils below spreading the pattern onto a detector; and an old factory hall
// with the first commercial microscope in its crate. Actions: beam, pinch, glint, descend, ask, block, bounce, slice, lift,
// bubble, rainbow, grid, gleam, lay, nail, holes, atoms, stream, straight, near, core, tug, trail, pattern, coils, spread,
// fan, grow, counter, flash, rain, spots, build, dots, sharpen, gridall, glow, heavy, pack, contrast, factory, crate,
// reveal, plaque, tag, shine.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, FigLabel3D, glow, mat, TECH, type V3 } from "../../three/index";
import { Ask, Atoms, Beam, Coil, Counter, Dots, EBLUE, FloorGrid, latticePts, LAB, q, r01, Shot, streamPts, useBeat, WARM, Words, type Anchor } from "./kit";

const SL: V3 = [-5, 0, 0], GR: V3 = [0, 0, 0], AT: V3 = [6, 0, 0], BE: V3 = [13, 0, 0], FA: V3 = [22, 0, 0];

const Sample: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const factory = has("factory");
  const sliceK = k("slice", 24), lift = k("lift", 24), bub = k("bubble", 20);
  const lay = k("lay", 24);
  // atoms inside the slice: a few rows, the heavy one bigger
  const aPts = latticePts(7, 1, 3, 0.75).map((x): V3 => [x[0] + AT[0], x[1] + 0.4, x[2]]);
  const heavyI = 10;
  const coreK = Math.max(k("core", 12), k("heavy", 12));
  const tone = (i: number) => (i === heavyI ? coreK : 0.1) + (has("pack") && f >= at("pack") && i >= 7 && i < 14 ? 0.5 : 0);
  const raining = Math.max(k("stream", 10), has("near") || has("tug") ? 1 : 0);
  const tugT = has("tug") ? f - at("tug") : -1;
  const hp = aPts[heavyI]!;
  const bent: V3[] = tugT < 0 ? [] : Array.from({ length: 30 }, (_, i): V3 => { const u = i / 29; return u < 0.5 ? [hp[0] + 0.25, 3 - u * 2 * (3 - hp[1]), hp[2]] : [hp[0] + 0.25 + (u - 0.5) * 2 * 1.4 * Math.min(1, tugT / 20), hp[1] - (u - 0.5) * 2 * 2.2, hp[2]]; });
  // the detector below the coils
  const spreadK = Math.max(k("spread", 20), k("fan", 20), has("pattern") ? 0.3 : 0);
  const rainT = has("rain") ? f - at("rain") : has("dots") ? 999 : -1;
  const detPts: V3[] = rainT < 0 ? [] : Array.from({ length: Math.min(150, Math.round(rainT * 2)) }, (_, i): V3 => {
    const gx = Math.floor(r01("dx", i) * 6), gz = Math.floor(r01("dz", i) * 6);
    const sh = Math.max(k("sharpen", 20), k("dots", 20), has("gridall") && f >= at("gridall") ? 1 : 0);
    return [BE[0] + (gx - 2.5) * 0.5 + (r01("jx", i) - 0.5) * 0.45 * (1 - sh), -2.45, (gz - 2.5) * 0.5 + (r01("jz", i) - 0.5) * 0.45 * (1 - sh)];
  });
  const crate = k("crate", 26);
  const anchors: Record<string, Anchor> = {
    slice: { look: [SL[0] + 0.9, 0.9, 0], dir: [0.3, 0.45, 1], d: 5.6 },
    bubble: { look: [SL[0] + 2.4, 1.3, 0], dir: [0.2, 0.2, 1], d: 3.4 },
    grid: { look: [GR[0], 0.3, 0], dir: [0.15, 0.95, 0.75], d: 4.6 },
    atoms: { look: [AT[0], 1.0, 0], dir: [0.3, 0.25, 1], d: 4.0 },
    below: { look: [BE[0], 0.4, 0], dir: [0.45, 0.25, 1], d: 7 },
    screen: { look: [BE[0], -2.2, 0], dir: [0.3, 0.75, 1], d: 5.6 },
    factory: { look: [FA[0] - 0.6, -0.5, 0], dir: [0.25, 0.22, 1], d: 8.2 },
  };
  const pos = (on: string): V3 => on === "slice" ? [SL[0] + 0.9, 2.0, 0.4] : on === "grid" ? [GR[0] + 1.3, 1.0, 0.6] : on === "atoms" ? [hp[0] + 0.6, hp[1] + 0.8, 0.5]
    : on === "below" ? [BE[0] + 1.6, 2.6, 0.5] : on === "screen" ? [BE[0] + 1.8, -1.6, 0.8] : [FA[0] - 1.8, 4.0, 0.6];
  const beamGrid = Math.max(k("beam", 10), k("descend", 16));
  return (
    <Shot p={p} b={b} anchors={anchors} seed="smp" backdrop={factory ? WARM : LAB} floor={false} bloom={1.1} light={0.85}
      dust={{ c: [factory ? FA[0] : 3, 1, 0], r0: 5, r1: 14, size: 0.12, color: factory ? "#ffd9a0" : "#8fe8ff" }} fog={{ color: factory ? "#070403" : "#020609", near: 12, far: 34 }}>
      <mesh position={[9, -3.21, 0]} rotation-x={-Math.PI / 2} material={mat("glossy", factory ? "#140c08" : "#071014")}><planeGeometry args={[50, 14]} /></mesh>
      <FloorGrid x0={-9} x1={28} z0={-4} z1={4} y={-3.2} step={0.6} color={factory ? "#3a2a1e" : "#18303a"} o={0.6} />
      {/* A: the sample block, the blade, the slice and the soap bubble */}
      <group position={SL}>
        <Block size={[1.6, 0.25, 1.6]} radius={0.03} material={mat("brushed", "#59616d")} position={[0, 0, 0]} />
        <Block size={[1.0, 0.8, 0.9]} radius={0.04} material={mat("clay", "#8a6a8a")} position={[0, 0.52, 0]} />
        {has("bounce") && f >= at("bounce") && <Dots pts={Array.from({ length: 10 }, (_, i): V3 => { const u = ((f - at("bounce")) * 0.03 + i / 10) % 1; return u < 0.5 ? [-0.3 + i * 0.07, 3 - u * 2 * 2, 0.2] : [-0.3 + i * 0.07 + (u - 0.5) * 2 * (i % 2 ? 1 : -1), 1 + (u - 0.5) * 2 * 1.6, 0.2]; })} color={EBLUE} size={0.1} />}
        {sliceK > 0.02 && <Block size={[1.4, 0.03, 0.08]} radius={0.01} material={mat("brushed", "#e0e6ee")} position={[-1.2 + 1.3 * sliceK, 0.95, 0]} />}
        {sliceK > 0.5 && <mesh position={[0.2, 0.96 + 0.9 * lift, 0.2 * lift]} rotation-x={-Math.PI / 2 + 0.4 * lift} material={mat("clay", "#c79ac7", { transparent: true, opacity: 0.85, emissive: TECH.amber, emissiveIntensity: q(0.3 * lift) })}><planeGeometry args={[1.0, 0.9]} /></mesh>}
        {bub > 0.02 && (
          <group position={[2.4, 1.3, 0]} scale={bub}>
            <mesh material={mat("glass", "#e8f6ff", { opacity: 0.18, iridescence: 1, iridescenceIOR: 1.33, iridescenceThicknessRange: [100, 800] })}><sphereGeometry args={[0.75, 32, 20]} /></mesh>
            {has("rainbow") && f >= at("rainbow") && <mesh rotation-y={f * 0.02} material={glow("#c8a0ff", 0.25)}><torusGeometry args={[0.75, 0.015, 6, 48]} /></mesh>}
          </group>
        )}
      </group>
      <Block size={[2.2, 3.2, 2.2]} radius={0.05} material={mat("brushed", "#3a424e")} position={[SL[0], -1.7, 0]} />
      <Block size={[3.6, 3.0, 3.6]} radius={0.05} material={mat("brushed", "#3a424e")} position={[GR[0], -1.75, 0]} />
      <Block size={[5.6, 2.9, 2.6]} radius={0.05} material={mat("brushed", "#3a424e")} position={[AT[0], -1.7, 0]} />
      {/* B: the copper grid */}
      <group position={GR}>
        <mesh rotation-x={-Math.PI / 2} material={mat("copper", undefined, { emissive: "#ff8a3a", emissiveIntensity: q(0.2 * k("gleam", 12)) })}><ringGeometry args={[1.25, 1.5, 48]} /></mesh>
        {Array.from({ length: 11 }, (_, i) => { const v = -1.25 + i * 0.25; const L = 2 * Math.sqrt(Math.max(0, 1.3 * 1.3 - v * v)); return (
          <group key={i}>
            <mesh position={[v, 0, 0]} material={mat("copper")}><boxGeometry args={[0.05, 0.03, L]} /></mesh>
            <mesh position={[0, 0, v]} material={mat("copper")}><boxGeometry args={[L, 0.03, 0.05]} /></mesh>
          </group>
        ); })}
        {has("holes") && f >= at("holes") && <mesh position={[0, -0.05, 0]} rotation-x={-Math.PI / 2} material={glow("#bfe8ff", q(0.5 * k("holes", 12)))}><circleGeometry args={[1.25, 40]} /></mesh>}
        {lay > 0.02 && <mesh position={[0, 0.03 + 1.2 * (1 - lay), 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#c79ac7", { transparent: true, opacity: 0.55 })}><planeGeometry args={[1.5, 1.5]} /></mesh>}
        {has("nail") && f >= at("nail") && <group position={[2.6, 0.5 - 0.5 * (1 - k("nail", 18)), 0.3]} rotation-z={0.15}><Block size={[1.8, 1.0, 1.6]} radius={0.45} material={mat("clay", "#d9a88a")} /><Block size={[0.9, 0.08, 0.9]} radius={0.04} material={mat("glossy", "#f0c8c0")} position={[-0.3, 0.5, 0]} /></group>}
        {beamGrid > 0.02 && <Beam a={[0, 5, 0]} b={[0, 0.05 + 2.5 * (1 - k("descend", 20)), 0]} r={has("pinch") && f >= at("pinch") ? 0.03 : 0.08} color={EBLUE} o={0.6 * beamGrid} />}
        {has("glint") && f >= at("glint") && f < at("glint") + 16 && <mesh position={[0.6, 0.1, 0.6]} material={glow(TECH.white, 0.8)}><sphereGeometry args={[0.1, 10, 8]} /></mesh>}
        <Ask b={b} at={[0, 2.2, 0]} px={130} />
      </group>
      {/* C: the atoms inside the slice, electrons raining through */}
      <mesh position={[AT[0], 0.4, 0]} material={mat("glass", "#d6c0ff", { opacity: 0.12 })}><boxGeometry args={[5.2, 0.6, 2.2]} /></mesh>
      <group>
        <Atoms pts={aPts.map((x, i) => i === heavyI ? x : x)} r={0.2} tone={tone} seg={14} />
        <mesh position={hp} scale={coreK > 0.02 ? 0.32 : 0.001} material={glow(TECH.amber, q(0.4 * coreK))}><sphereGeometry args={[1, 16, 10]} /></mesh>
      </group>
      {raining > 0.02 && <Dots pts={[0, 1, 2, 3, 4].flatMap((c) => streamPts([AT[0] - 2 + c * 0.75 + 0.37, 3, 0], [AT[0] - 2 + c * 0.75 + 0.37, -2.5, 0], f, 8, 0.03, 0.04, `ar${c}`))} color={EBLUE} size={0.1} />}
      {bent.length > 0 && <Dots pts={bent} color={TECH.amber} size={0.08} />}
      {has("contrast") && f >= at("contrast") && <mesh position={[hp[0], -1.9, hp[2]]} rotation-x={-Math.PI / 2} material={glow("#203040", 1)}><circleGeometry args={[0.35, 24]} /></mesh>}
      {/* D: coils below the sample spreading the pattern onto the detector */}
      <group position={BE}>
        <mesh position={[0, 3.1, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, 0.5)}><circleGeometry args={[0.18, 20]} /></mesh>
        <Coil position={[0, 1.9, 0]} r={0.8} h={0.5} turns={6} cut={1} lit={k("coils", 12)} />
        <Coil position={[0, 0.3, 0]} r={1.1} h={0.5} turns={6} cut={1} lit={k("coils", 12) * 0.8} />
        {spreadK > 0.02 && <group><Beam a={[0, 3.1, 0]} b={[0, 1.9, 0]} r={0.04} color={EBLUE} o={0.6} />
          {[-1, -0.5, 0, 0.5, 1].map((x, i) => <Beam key={i} a={[0, 1.9, 0]} b={[x * (0.4 + 1.2 * spreadK), -2.45, 0]} r={0.02} color={EBLUE} o={0.6 * spreadK} />)}</group>}
        <Block size={[3.4, 0.15, 3.4]} radius={0.03} material={mat("glossy", "#10141c")} position={[0, -2.6, 0]} />
        {Array.from({ length: 17 }, (_, i) => <group key={`dg${i}`}><mesh position={[-1.6 + i * 0.2, -2.5, 0]} material={glow("#2a5a7a", 0.7)}><boxGeometry args={[0.012, 0.005, 3.2]} /></mesh><mesh position={[0, -2.5, -1.6 + i * 0.2]} material={glow("#2a5a7a", 0.7)}><boxGeometry args={[3.2, 0.005, 0.012]} /></mesh></group>)}
        <mesh position={[0, -2.51, 0]} rotation-x={-Math.PI / 2} material={glow("#163042", q(0.5 + 0.3 * k("grow", 20)))}><planeGeometry args={[3.2, 3.2]} /></mesh>
        {has("flash") && f >= at("flash") && f < at("flash") + 12 && <mesh position={[0, -2.5, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.white, 0.5)}><planeGeometry args={[3.2, 3.2]} /></mesh>}
        <Counter fig={b.fig.mag} at={[0, -2.6, 1.75]} start={at("counter", 1e9)} h={0.4} />
      </group>
      <Dots pts={detPts} color={has("contrast") && f >= at("contrast") ? "#9fd8ff" : TECH.white} size={0.13} />
      {/* E: the old factory hall, the crate, the microscope */}
      {factory && (
        <group position={FA}>
          {[-3, 0, 3].map((x, i) => <group key={i}><mesh position={[x, 5.2, -1]} material={glow("#ffd9a0", q(0.4 + 0.5 * k("factory", 8 + i * 6)))}><sphereGeometry args={[0.2, 12, 8]} /></mesh><pointLight position={[x, 4.8, 0]} intensity={3 * k("factory", 8 + i * 6) * (has("flicker") && f >= at("flicker") ? 1.4 + 0.4 * Math.sin(f * 0.5) : 1)} distance={7} color="#ffcf8a" /></group>)}
          <mesh position={[0, 2, -2.5]} material={mat("clay", "#3a2c22")}><planeGeometry args={[14, 9]} /></mesh>
          <Block size={[3, 0.3, 2.4]} radius={0.03} material={mat("clay", "#8a6a44")} position={[0, -3.05, 0]} />
          {[-1, 1].map((s) => <Block key={s} size={[0.12, 3.6, 2.4]} radius={0.02} material={mat("clay", "#9a7a50")} position={[s * (1.5 + 1.2 * crate), -1.2 - 1.6 * crate, 0]} rotation-z={s * crate * 1.4} />)}
          <group position={[0, -2.9, 0]} scale={0.3 + 0.7 * Math.max(k("reveal", 20), crate > 0.9 ? 1 : 0)}>
            <mesh position={[0, 0.4, 0]} material={mat("white", "#e6dcc4")}><boxGeometry args={[1.6, 0.8, 1.2]} /></mesh>
            <mesh position={[0, 2.0, 0]} material={mat("white", "#e6dcc4", { emissive: "#ffd9a0", emissiveIntensity: q(0.2 * k("shine", 14)) })}><cylinderGeometry args={[0.3, 0.38, 2.4, 24]} /></mesh>
            <mesh position={[0, 3.4, 0]} material={mat("brushed", "#9aa3ad")}><cylinderGeometry args={[0.45, 0.3, 0.5, 24]} /></mesh>
          </group>
          <Block size={[1.3, 0.8, 0.06]} radius={0.02} material={mat("brushed", "#c9a24a", { emissive: "#ffcf7a", emissiveIntensity: q(0.4 * k("plaque", 14)) })} position={[-2.3, -1.6, 0.6]} />
          <Counter fig={b.fig.year} caption="first for sale" at={[-2.3, -1.6, 0.66]} start={at("plaque", 0)} h={0.36} />
          <Block size={[3.0, 0.9, 0.1]} radius={0.02} material={mat("clay", "#a8885a")} position={[0, -2.45, 1.25]} />
          <FigLabel3D fig="SIEMENS" at={[0, -2.45, 1.31]} start={0} count={0} face="front" height={0.5} color="#1a1008" plate={false} />
          {[-5.5, 5.5].map((x) => <Block key={x} size={[0.35, 9, 0.35]} radius={0.02} material={mat("brushed", "#5a4a3a")} position={[x, 1.3, -2]} />)}
          <Block size={[11.5, 0.35, 0.35]} radius={0.02} material={mat("brushed", "#5a4a3a")} position={[0, 5.6, -2]} />
          {[[-4.2, -1.2], [4.2, -0.9], [-3.4, -1.8]].map(([x, z], i) => <Block key={i} size={[1.4, 1.2, 1.2]} radius={0.03} material={mat("clay", i % 2 ? "#8a6a44" : "#9a7a50")} position={[x!, -2.6, z!]} />)}
          {has("tag") && f >= at("tag") && <group position={[1.3, 0.6 + 0.05 * Math.sin(f * 0.15), 0.6]} rotation-z={0.2 * Math.sin(f * 0.1)}><Block size={[0.5, 0.3, 0.02]} radius={0.02} material={mat("white", "#f0e6cc")} /></group>}
        </group>
      )}
      <Words b={b} pos={pos} signAt={() => [SL[0] - 0.4, 3.2, -0.6]} px={46} signH={0.42} />
    </Shot>
  );
};
export default Sample;
